
import React, { createContext, useContext, useState, useEffect, Dispatch, SetStateAction } from 'react';

// Fix: Export Theme and Language types so they can be imported and used elsewhere.
export type Theme = 'light' | 'dark' | 'system';
export type Language = 'en' | 'ar';

interface AppContextType {
    theme: Theme;
    // Fix: Update setter types to match React's `Dispatch<SetStateAction<...>>` for better type compatibility.
    setTheme: Dispatch<SetStateAction<Theme>>;
    language: Language;
    setLanguage: Dispatch<SetStateAction<Language>>;
    pin: string;
    setPin: (pin: string) => void;
    lockApp: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = AppContext.Provider;

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};

export function useLocalStorage<T,>(key: string, initialValue: T): [T, Dispatch<SetStateAction<T>>] {
    const [storedValue, setStoredValue] = useState<T>(() => {
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.error(error);
            return initialValue;
        }
    });

    useEffect(() => {
        try {
            const valueToStore = JSON.stringify(storedValue);
            window.localStorage.setItem(key, valueToStore);
        } catch (error) {
            console.error(error);
        }
    }, [key, storedValue]);

    return [storedValue, setStoredValue];
}