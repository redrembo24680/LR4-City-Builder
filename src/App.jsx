import { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider, useAuth } from './contexts/AuthContext';

import Header from './components/Header';
import Budget from './components/Budget';
import MyCity from './components/MyCity';
import BuildMenu from './components/BuildMenu';
import LoginPage from './components/LoginPage';

import { initialGrid, buildingTypes, defaultResources } from './data/buildings';
import { saveCityData, loadCityData } from './services/firestoreService';

// Захищений маршрут — тільки для автентифікованих
function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();
    if (loading) return <p style={{ textAlign: 'center', padding: '2rem' }}>Завантаження…</p>;
    if (!user) return <Navigate to="/login" replace />;
    return children;
}

function CityApp() {
    const { user } = useAuth();

    const [resources, setResources] = useState(defaultResources);
    const [grid, setGrid] = useState(initialGrid);
    const [dataLoaded, setDataLoaded] = useState(false);

    // Завантаження даних з Firestore при вході
    useEffect(() => {
        if (!user) {
            setGrid(initialGrid);
            setResources(defaultResources);
            setDataLoaded(false);
            return;
        }

        let cancelled = false;
        loadCityData(user.uid).then((data) => {
            if (cancelled) return;
            if (data) {
                setGrid(data.grid);
                setResources(data.resources);
            }
            setDataLoaded(true);
        });

        return () => { cancelled = true; };
    }, [user]);

    // Збереження даних у Firestore після кожної зміни
    const saveToFirestore = useCallback(
        (newGrid, newResources) => {
            if (user && dataLoaded) {
                saveCityData(user.uid, newGrid, newResources);
            }
        },
        [user, dataLoaded]
    );

    // Задоволеність — на основі будівель
    const satisfaction = grid.reduce((acc, cell) => {
        if (cell.isBuilding) {
            return acc + buildingTypes[cell.type].satisfaction * cell.level;
        }
        return acc;
    }, 50);

    // Апгрейд будівлі
    const upgradeBuilding = (cellId) => {
        const cellIndex = grid.findIndex((c) => c.id === cellId);
        if (cellIndex === -1) return;

        const cell = grid[cellIndex];
        const bld = buildingTypes[cell.type];
        const cost = {
            money: bld.baseCost.money * cell.level,
            wood: bld.baseCost.wood * cell.level,
            stone: bld.baseCost.stone * cell.level,
        };

        if (resources.money < cost.money || resources.wood < cost.wood || resources.stone < cost.stone) return;

        const newResources = {
            money: resources.money - cost.money,
            wood: resources.wood - cost.wood,
            stone: resources.stone - cost.stone,
        };
        const newGrid = [...grid];
        newGrid[cellIndex] = { ...cell, level: cell.level + 1 };

        setResources(newResources);
        setGrid(newGrid);
        saveToFirestore(newGrid, newResources);
    };

    // Вирахувати ресурси
    const deductResources = (cost) => {
        setResources((prev) => {
            const newRes = {
                money: prev.money - cost.money,
                wood: prev.wood - cost.wood,
                stone: prev.stone - cost.stone,
            };
            return newRes;
        });
    };

    // Обгортка setGrid яка також зберігає в Firestore
    const setGridAndSave = (newGrid) => {
        setGrid(newGrid);
        // resources вже оновлені через deductResources, зберігаємо з невеликою затримкою
        setTimeout(() => {
            setResources((currentResources) => {
                saveCityData(user?.uid, newGrid, currentResources);
                return currentResources;
            });
        }, 100);
    };

    return (
        <>
            <Header />
            <main>
                <Budget resources={resources} satisfaction={satisfaction} />

                <Routes>
                    <Route path="/" element={<MyCity grid={grid} onUpgrade={upgradeBuilding} resources={resources} />} />
                    <Route
                        path="/build"
                        element={
                            <ProtectedRoute>
                                <BuildMenu
                                    resources={resources}
                                    deductResources={deductResources}
                                    grid={grid}
                                    setGrid={setGridAndSave}
                                />
                            </ProtectedRoute>
                        }
                    />
                    <Route path="/login" element={<LoginPage />} />
                </Routes>
            </main>
            <footer>
                <p>&copy; 2026 City Builder Simulator. Лабораторна №4 (Firebase Auth + Firestore).</p>
            </footer>
        </>
    );
}

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <CityApp />
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
