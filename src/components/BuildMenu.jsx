import { useState } from 'react';
import { buildingTypes } from '../data/buildings';
import BuildingCard from './BuildingCard';

function BuildMenu({ resources, deductResources, grid, setGrid }) {
    const [filter, setFilter] = useState('всі');
    const [message, setMessage] = useState('');

    const buildingsArray = Object.values(buildingTypes);

    const filteredBuildings =
        filter === 'всі' ? buildingsArray : buildingsArray.filter((b) => b.category === filter);

    const checkAffordability = (cost) => {
        return (
            resources.money >= cost.money &&
            resources.wood >= cost.wood &&
            resources.stone >= cost.stone
        );
    };

    const handleBuild = (bldId) => {
        const cost = buildingTypes[bldId].baseCost;

        if (!checkAffordability(cost)) {
            setMessage('🔴 Недостатньо ресурсів!');
            return;
        }

        const grassIndex = grid.findIndex((c) => c.type === 'grass');
        if (grassIndex === -1) {
            setMessage('🔴 Немає вільного місця (трави) для будівництва!');
            return;
        }

        deductResources(cost);
        const newGrid = [...grid];
        newGrid[grassIndex] = {
            id: newGrid[grassIndex].id,
            type: bldId,
            level: 1,
            isBuilding: true,
        };
        setGrid(newGrid);

        setMessage(`🟢 ${buildingTypes[bldId].name} успішно побудовано! Перейдіть в 'Моє місто' щоб побачити.`);
        setTimeout(() => setMessage(''), 3000);
    };

    return (
        <section>
            <h2>Каталог Будівництва</h2>

            <div className="filters">
                <button
                    className={`filter-btn ${filter === 'всі' ? 'active' : ''}`}
                    onClick={() => setFilter('всі')}
                >
                    Всі будівлі
                </button>
                <button
                    className={`filter-btn ${filter === 'житлові' ? 'active' : ''}`}
                    onClick={() => setFilter('житлові')}
                >
                    Житлові
                </button>
                <button
                    className={`filter-btn ${filter === 'комерційні' ? 'active' : ''}`}
                    onClick={() => setFilter('комерційні')}
                >
                    Комерційні
                </button>
                <button
                    className={`filter-btn ${filter === 'промислові' ? 'active' : ''}`}
                    onClick={() => setFilter('промислові')}
                >
                    Промислові
                </button>
            </div>

            {message && <div style={{ marginBottom: '15px', fontWeight: 'bold' }}>{message}</div>}

            <div className="build-options">
                {filteredBuildings.map((b) => (
                    <BuildingCard
                        key={b.id}
                        building={b}
                        onBuild={handleBuild}
                        canAfford={checkAffordability(b.baseCost)}
                    />
                ))}
            </div>
        </section>
    );
}

export default BuildMenu;
