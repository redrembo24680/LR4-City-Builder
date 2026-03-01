import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';

/**
 * Зберегти дані міста користувача у Firestore
 * Колекція: cities, Документ: userId
 */
export async function saveCityData(userId, grid, resources) {
    const cityRef = doc(db, 'cities', userId);
    await setDoc(cityRef, {
        grid: JSON.stringify(grid),
        resources: JSON.stringify(resources),
        updatedAt: new Date().toISOString(),
    });
}

/**
 * Завантажити дані міста користувача з Firestore
 * Повертає { grid, resources } або null, якщо даних ще немає
 */
export async function loadCityData(userId) {
    const cityRef = doc(db, 'cities', userId);
    const snap = await getDoc(cityRef);

    if (!snap.exists()) return null;

    const data = snap.data();
    return {
        grid: JSON.parse(data.grid),
        resources: JSON.parse(data.resources),
    };
}
