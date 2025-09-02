

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useAppContext } from '../contexts/AppContext';
import { useData } from '../contexts/DataContext';
import type { Appointment } from '../types';
import { AppointmentStatus } from '../types';

interface HeaderProps {
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    appointmentsForAction: Appointment[];
    appointmentsForCheck: Appointment[];
    onAppointmentClick: (appointmentId: string) => void;
}

const NotificationItem: React.FC<{ appointment: Appointment, type: 'reminder' | 'attendance', onClick: () => void }> = ({ appointment, type, onClick }) => {
    const { language, } = useAppContext();
    const { handleAppointmentAttendance } = useData();
    const isReminder = type === 'reminder';

    return (
        <div onClick={onClick} className={`p-3 border-b dark:border-gray-600 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700/50 ${isReminder ? 'bg-blue-50 dark:bg-blue-900/30' : 'bg-yellow-50 dark:bg-yellow-900/30'}`}>
            <p className="font-semibold text-sm text-gray-800 dark:text-gray-200">
                {isReminder ? (language === 'ar' ? `تذكير: ${appointment.patientName}` : `Reminder: ${appointment.patientName}`) : (language === 'ar' ? `هل حضر ${appointment.patientName}؟` : `Did ${appointment.patientName} attend?`)}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400">
                 {isReminder ? (language === 'ar' ? `موعد غداً الساعة ${new Date(appointment.date).toLocaleTimeString(language, {hour: '2-digit', minute: '2-digit'})}.` : `Appointment tomorrow at ${new Date(appointment.date).toLocaleTimeString(language, {hour: '2-digit', minute: '2-digit'})}.`) : new Date(appointment.date).toLocaleString(language, {dateStyle: 'short', timeStyle: 'short'})}
            </p>
            {!isReminder && (
                <div className="mt-2 flex space-x-2 rtl:space-x-reverse" onClick={(e) => e.stopPropagation()}>
                    <button onClick={() => handleAppointmentAttendance(appointment.id, true)} className="px-2 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600">{language === 'ar' ? 'نعم' : 'Yes'}</button>
                    <button onClick={() => handleAppointmentAttendance(appointment.id, false)} className="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600">{language === 'ar' ? 'لا' : 'No'}</button>
                </div>
            )}
        </div>
    );
};

const Header: React.FC<HeaderProps> = ({ searchQuery, setSearchQuery, appointmentsForAction, appointmentsForCheck, onAppointmentClick }) => {
    const { theme, setTheme, language, setLanguage, lockApp } = useAppContext();

    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    
    const notificationsRef = useRef<HTMLDivElement>(null);
    const profileRef = useRef<HTMLDivElement>(null);

    const isRTL = language === 'ar';

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
                setIsNotificationsOpen(false);
            }
            if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
                setIsProfileOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const notificationCount = appointmentsForAction.length + appointmentsForCheck.length;

    const handleThemeChange = () => {
        const themes = ['light', 'dark', 'system'];
        const currentIndex = themes.indexOf(theme);
        const nextTheme = themes[(currentIndex + 1) % themes.length];
        setTheme(nextTheme as 'light' | 'dark' | 'system');
    };

    const handleLanguageChange = () => {
        setLanguage(language === 'en' ? 'ar' : 'en');
    };

    const themeIcon = theme === 'dark' ? 'fa-moon' : theme === 'light' ? 'fa-sun' : 'fa-desktop';
    
    return (
        <header className="h-20 flex items-center justify-between px-6 bg-white dark:bg-gray-800 shadow-md rtl:border-r-2 ltr:border-l-2 dark:border-gray-700 flex-shrink-0">
            <div className="relative w-full max-w-md">
                <span className={`absolute inset-y-0 flex items-center ${isRTL ? 'right-0 pr-3' : 'left-0 pl-3'}`}>
                    <i className="fas fa-search text-gray-400"></i>
                </span>
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={language === 'ar' ? 'ابحث عن المرضى، الفواتير...' : 'Search for patients, invoices...'}
                    className={`w-full py-2 ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
            </div>
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
                <button
                    onClick={handleThemeChange}
                    className="p-2 w-10 h-10 flex items-center justify-center rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    title={`Theme: ${theme}`}
                >
                    <i className={`fas ${themeIcon}`}></i>
                </button>
                <button
                    onClick={handleLanguageChange}
                    className="p-2 w-10 h-10 flex items-center justify-center rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    title="Change Language"
                >
                    <i className="fas fa-language text-xl"></i>
                </button>
                
                {/* Notifications */}
                <div ref={notificationsRef} className="relative">
                    <button onClick={() => setIsNotificationsOpen(prev => !prev)} className="p-2 w-10 h-10 flex items-center justify-center rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                        <i className="fas fa-bell"></i>
                        {notificationCount > 0 && <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white">{notificationCount}</span>}
                    </button>
                    {isNotificationsOpen && (
                        <div className="absolute top-14 right-0 rtl:right-auto rtl:left-0 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border dark:border-gray-700 z-20 max-h-96 overflow-y-auto">
                            <div className="p-3 border-b dark:border-gray-700"><h3 className="font-semibold">{language === 'ar' ? 'الإشعارات' : 'Notifications'}</h3></div>
                            {notificationCount > 0 ? (
                                <>
                                    {appointmentsForAction.map(app => <NotificationItem key={app.id} appointment={app} type="reminder" onClick={() => { onAppointmentClick(app.id); setIsNotificationsOpen(false); }} />)}
                                    {appointmentsForCheck.map(app => <NotificationItem key={app.id} appointment={app} type="attendance" onClick={() => { onAppointmentClick(app.id); setIsNotificationsOpen(false); }} />)}
                                </>
                            ) : (
                                <p className="p-4 text-sm text-gray-500">{language === 'ar' ? 'لا توجد إشعارات جديدة.' : 'No new notifications.'}</p>
                            )}
                        </div>
                    )}
                </div>

                {/* Profile */}
                 <div ref={profileRef} className="relative">
                    <button onClick={() => setIsProfileOpen(prev => !prev)} className="w-10 h-10 rounded-full bg-cover bg-center focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500" style={{ backgroundImage: `url('https://picsum.photos/100')` }}></button>
                    {isProfileOpen && (
                         <div className="absolute top-14 right-0 rtl:right-auto rtl:left-0 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border dark:border-gray-700 z-20 py-1">
                            <button
                                onClick={() => { lockApp(); setIsProfileOpen(false); }}
                                className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center"
                            >
                                <i className={`fas fa-lock ${isRTL ? 'ml-2' : 'mr-2'}`}></i>
                                <span>{language === 'ar' ? 'قفل التطبيق' : 'Lock App'}</span>
                            </button>
                         </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;