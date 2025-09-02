// Fix: Corrected React import to destructure necessary hooks instead of using an invalid alias.
import React, { useState, useEffect, useCallback, useMemo } from 'react';
// Fix: Import Theme and Language types to be used with useLocalStorage.
import { ToastProvider } from './contexts/ToastContext';
import ToastContainer from './components/ToastContainer';
import { AppProvider, useLocalStorage, type Theme, type Language } from './contexts/AppContext';
import { DataProvider, useData } from './contexts/DataContext';
import PinLockScreen from './components/PinLockScreen';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import Calendar from './pages/Calendar';
import Invoices from './pages/Invoices';
import Settings from './pages/Settings';
import { AppointmentStatus, Appointment } from './types';

export type Page = 'dashboard' | 'patients' | 'calendar' | 'invoices' | 'settings';

const AppLayout: React.FC = () => {
    const { appointments } = useData();
    const [currentPage, setCurrentPage] = useState<Page>('dashboard');
    const [searchQuery, setSearchQuery] = useState('');
    const [appointmentToView, setAppointmentToView] = useState<string | null>(null);

    const handleViewAppointment = (appointmentId: string) => {
        setCurrentPage('calendar');
        setAppointmentToView(appointmentId);
    };

    const handleAppointmentViewed = () => {
        setAppointmentToView(null);
    };

    const { appointmentsForAction, appointmentsForCheck } = useMemo(() => {
        const today = new Date();
        const appointmentsForAction = appointments.filter(app => {
            const appDate = new Date(app.date);
            const tomorrow = new Date();
            tomorrow.setDate(today.getDate() + 1);
            return appDate.toDateString() === tomorrow.toDateString() && app.status === AppointmentStatus.Scheduled;
        });

        const appointmentsForCheck = appointments.filter(app => {
            const appDate = new Date(app.date);
            const now = new Date();
            return app.status === AppointmentStatus.Scheduled && appDate < now && (now.getTime() - appDate.getTime()) > (60 * 60 * 1000);
        });
        return { appointmentsForAction, appointmentsForCheck };
    }, [appointments]);

    const renderPage = () => {
        switch (currentPage) {
            case 'patients':
                return <Patients searchQuery={searchQuery} />;
            case 'calendar':
                return <Calendar appointmentToView={appointmentToView} onAppointmentViewed={handleAppointmentViewed} />;
            case 'invoices':
                return <Invoices searchQuery={searchQuery} />;
            case 'settings':
                return <Settings />;
            case 'dashboard':
            default:
                return <Dashboard appointmentsForAction={appointmentsForAction} appointmentsForCheck={appointmentsForCheck} />;
        }
    };

    return (
        <div className={`flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans`}>
            <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    appointmentsForAction={appointmentsForAction}
                    appointmentsForCheck={appointmentsForCheck}
                    onAppointmentClick={handleViewAppointment}
                />
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900 p-4 sm:p-6 lg:p-8">
                    {renderPage()}
                </main>
            </div>
        </div>
    );
};

const App: React.FC = () => {
    // Fix: Provide generic types to useLocalStorage to ensure `theme` and `language` have the correct union types instead of `string`.
    const [theme, setTheme] = useLocalStorage<Theme>('theme', 'system');
    const [language, setLanguage] = useLocalStorage<Language>('language', 'en');
    const [pin, setPin] = useLocalStorage('app-pin', '');
    // Fix: Replaced invalid 'aistudio.useState' with standard 'useState' hook.
    const [isLocked, setIsLocked] = useState(!!pin);
    
    // Fix: Replaced invalid 'aistudio.useEffect' with standard 'useEffect' hook.
    useEffect(() => {
        const root = window.document.documentElement;
        const isDark =
            theme === 'dark' ||
            (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
        
        root.classList.toggle('dark', isDark);
        root.lang = language;
        root.dir = language === 'ar' ? 'rtl' : 'ltr';
    }, [theme, language]);

    // Fix: Replaced invalid 'aistudio.useCallback' with standard 'useCallback' hook.
    const handleUnlock = useCallback(() => {
        setIsLocked(false);
    }, []);
    
    // Fix: Replaced invalid 'aistudio.useCallback' with standard 'useCallback' hook.
    const handleSetPin = useCallback((newPin: string) => {
        setPin(newPin);
        if(!newPin) {
            setIsLocked(false);
        } else {
            setIsLocked(true);
        }
    }, [setPin]);

    // Fix: Replaced invalid 'aistudio.useCallback' with standard 'useCallback' hook.
    const handleLock = useCallback(() => {
        if (pin) {
            setIsLocked(true);
        }
    }, [pin]);

    // Fix: Replaced invalid 'aistudio.useMemo' with standard 'useMemo' hook.
    const appContextValue = useMemo(() => ({
        theme,
        setTheme,
        language,
        setLanguage,
        pin,
        setPin: handleSetPin,
        lockApp: handleLock
    }), [theme, setTheme, language, setLanguage, pin, handleSetPin, handleLock]);
    
    if (isLocked) {
        return <PinLockScreen pin={pin} onUnlock={handleUnlock} />;
    }

    return (
        <AppProvider value={appContextValue}>
            <ToastProvider>
                <DataProvider>
                    <AppLayout />
                    <ToastContainer />
                </DataProvider>
            </ToastProvider>
        </AppProvider>
    );
};

export default App;