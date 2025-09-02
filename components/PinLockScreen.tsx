import React, { useState, useEffect } from 'react';
import { useAppContext } from '../contexts/AppContext';

interface PinLockScreenProps {
    pin: string;
    onUnlock: () => void;
}

const PinLockScreen: React.FC<PinLockScreenProps> = ({ pin, onUnlock }) => {
    const { language } = useAppContext();
    const [inputPin, setInputPin] = useState('');
    const [error, setError] = useState(false);

    useEffect(() => {
        if (inputPin.length === pin.length) {
            if (inputPin === pin) {
                onUnlock();
            } else {
                setError(true);
                setTimeout(() => {
                    setInputPin('');
                    setError(false);
                }, 1000);
            }
        }
    }, [inputPin, pin, onUnlock]);

    const handleKeyClick = (key: string) => {
        if (inputPin.length < pin.length) {
            setInputPin(prev => prev + key);
        }
    };

    const handleBackspace = () => {
        setInputPin(prev => prev.slice(0, -1));
    };
    
    const translations = {
        title: language === 'ar' ? 'ريلاكس جروب ثيرابي' : 'Relax Group Therapy',
        prompt: language === 'ar' ? 'أدخل الرقم السري للفتح' : 'Enter PIN to unlock',
        error: language === 'ar' ? 'رقم سري غير صحيح' : 'Incorrect PIN',
    };

    const pinDots = Array.from({ length: pin.length }, (_, i) => (
        <div
            key={i}
            className={`w-4 h-4 rounded-full border-2 transition-colors duration-300 ${
                i < inputPin.length ? 'bg-blue-500 border-blue-500' : 'bg-transparent border-gray-400'
            }`}
        ></div>
    ));

    return (
        <div className="fixed inset-0 bg-gray-100 dark:bg-gray-900 flex items-center justify-center z-50">
            <div className={`bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-2xl w-full max-w-sm text-center transform transition-transform duration-300 ${error ? 'animate-shake' : ''}`}>
                <i className="fas fa-clinic-medical text-5xl text-blue-500 mb-4"></i>
                <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">{translations.title}</h1>
                <p className="text-gray-500 dark:text-gray-400 mb-6">{translations.prompt}</p>
                
                <div className="flex justify-center items-center space-x-4 mb-8">
                    {pinDots}
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                    {[ '1', '2', '3', '4', '5', '6', '7', '8', '9'].map(key => (
                        <button key={key} onClick={() => handleKeyClick(key)} className="p-4 bg-gray-200 dark:bg-gray-700 rounded-full text-2xl font-semibold text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500">
                            {key}
                        </button>
                    ))}
                    <div/>
                    <button onClick={() => handleKeyClick('0')} className="p-4 bg-gray-200 dark:bg-gray-700 rounded-full text-2xl font-semibold text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500">
                        0
                    </button>
                    <button onClick={handleBackspace} className="p-4 bg-gray-200 dark:bg-gray-700 rounded-full text-xl flex items-center justify-center text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <i className="fas fa-backspace"></i>
                    </button>
                </div>
                {error && <p className="text-red-500 mt-4 font-semibold">{translations.error}</p>}
            </div>
        </div>
    );
};

export default PinLockScreen;