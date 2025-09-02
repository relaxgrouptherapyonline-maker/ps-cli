import React from 'react';
import type { Page } from '../App';
import { useAppContext } from '../contexts/AppContext';

interface SidebarProps {
    currentPage: Page;
    setCurrentPage: (page: Page) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage }) => {
    const { language } = useAppContext();

    const isRTL = language === 'ar';

    const navItems: { page: Page; icon: string; label: { en: string; ar: string } }[] = [
        { page: 'dashboard', icon: 'fa-tachometer-alt', label: { en: 'Dashboard', ar: 'لوحة التحكم' } },
        { page: 'patients', icon: 'fa-user-friends', label: { en: 'Patients', ar: 'المرضى' } },
        { page: 'calendar', icon: 'fa-calendar-alt', label: { en: 'Calendar', ar: 'التقويم' } },
        { page: 'invoices', icon: 'fa-file-invoice-dollar', label: { en: 'Invoices', ar: 'الفواتير' } },
        { page: 'settings', icon: 'fa-cogs', label: { en: 'Settings', ar: 'الإعدادات' } },
    ];

    return (
        <div className="flex flex-col bg-white dark:bg-gray-800 shadow-lg w-64 rtl:border-l-2 ltr:border-r-2 dark:border-gray-700 flex-shrink-0">
            <div className="flex items-center justify-center h-20 shadow-md">
                <i className="fas fa-clinic-medical text-3xl text-blue-500"></i>
                <h1 className="text-xl font-bold text-gray-800 dark:text-white mx-2">Relax Group</h1>
            </div>
            <ul className="flex flex-col py-4 space-y-1">
                {navItems.map(item => (
                    <li key={item.page}>
                        <a
                            href="#"
                            onClick={(e) => { e.preventDefault(); setCurrentPage(item.page); }}
                            className={`relative flex flex-row items-center h-11 focus:outline-none hover:bg-blue-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 border-l-4 border-transparent hover:border-blue-500 dark:hover:border-blue-500 pr-6 ${currentPage === item.page ? 'bg-blue-50 dark:bg-gray-700 border-blue-500 text-gray-800 dark:text-gray-100' : ''}`}
                        >
                            <span className={`inline-flex justify-center items-center ${isRTL ? 'ml-4' : 'mr-4'} rtl:ml-4 ltr:mr-4`}>
                                <i className={`fas ${item.icon} w-5`}></i>
                            </span>
                            <span className="text-sm tracking-wide truncate">{item.label[language]}</span>
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default Sidebar;