import { createContext, useContext, useState, useEffect } from 'react';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
} from 'firebase/auth';
import { auth } from '../firebase';

// Контекст автентифікації
const AuthContext = createContext(null);

// Хук для зручного доступу до контексту
export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}

// Провайдер автентифікації
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Відстеження стану автентифікації
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    // Реєстрація нового користувача
    const register = (email, password) => {
        return createUserWithEmailAndPassword(auth, email, password);
    };

    // Вхід існуючого користувача
    const login = (email, password) => {
        return signInWithEmailAndPassword(auth, email, password);
    };

    // Вихід із системи
    const logout = () => {
        return signOut(auth);
    };

    const value = { user, loading, register, login, logout };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
