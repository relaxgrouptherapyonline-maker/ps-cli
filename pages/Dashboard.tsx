
import React, { useState, useEffect } from 'react';
import { useData } from '../contexts/DataContext';
import { useAppContext } from '../contexts/AppContext';
import { TIMEZONE_CITIES } from '../constants';
import type { Appointment } from '../types';
import { translations as t } from '../utils/translations';

const StatCard: React.FC<{ icon: string; title: string; value: string; color: string; }> = ({ icon, title, value, color }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg flex items-center space-x-4 rtl:space-x-reverse">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center ${color}`}>
            <i className={`fas ${icon} text-white text-2xl`}></i>
        </div>
        <div>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{title}</p>
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-200">{value}</p>
        </div>
    </div>
);

const WorldClock: React.FC = () => {
    const [times, setTimes] = useState<Record<string, string>>({});

    useEffect(() => {
        const interval = setInterval(() => {
            const newTimes: Record<string, string> = {};
            TIMEZONE_CITIES.forEach(city => {
                newTimes[city.name] = new Date().toLocaleTimeString('en-US', { timeZone: city.timezone, hour: '2-digit', minute: '2-digit', hour12: true });
            });
            setTimes(newTimes);
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
            <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">World Clock</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {TIMEZONE_CITIES.map(city => (
                    <div key={city.name} className="text-center">
                        <p className="font-medium text-gray-700 dark:text-gray-300">{city.name}</p>
                        <p className="text-lg font-mono text-blue-500 dark:text-blue-400">{times[city.name] || '...'}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ActionCenter: React.FC<{ appointmentsForAction: Appointment[]; appointmentsForCheck: Appointment[] }> = ({ appointmentsForAction, appointmentsForCheck }) => {
    const { language } = useAppContext();
    const { handleAppointmentAttendance } = useData();

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
            <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">{language === 'ar' ? 'مركز الإجراءات' : 'Action Center'}</h3>
            <div className="space-y-4">
                {appointmentsForAction.map(app => (
                    <div key={app.id} className="p-4 bg-blue-50 dark:bg-blue-900/50 border-l-4 border-blue-500 rounded-r-lg">
                        <p className="font-medium">{language === 'ar' ? 'تذكير بالموعد' : 'Appointment Reminder'}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                           {language === 'ar' ? `موعد ${app.patientName} غداً الساعة ${new Date(app.date).toLocaleTimeString(language, {hour: '2-digit', minute: '2-digit'})}.` : `${app.patientName}'s appointment is tomorrow at ${new Date(app.date).toLocaleTimeString(language, {hour: '2-digit', minute: '2-digit'})}.`}
                        </p>
                    </div>
                ))}
                 {appointmentsForCheck.map(app => (
                    <div key={app.id} className="p-4 bg-yellow-50 dark:bg-yellow-900/50 border-l-4 border-yellow-500 rounded-r-lg">
                        <p className="font-medium">{language === 'ar' ? `هل حضر ${app.patientName} جلسته؟` : `Did ${app.patientName} attend their session?`}</p>
                        <div className="mt-2 flex space-x-2 rtl:space-x-reverse">
                            <button onClick={() => handleAppointmentAttendance(app.id, true)} className="px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600">{language === 'ar' ? 'نعم' : 'Yes'}</button>
                            <button onClick={() => handleAppointmentAttendance(app.id, false)} className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600">{language === 'ar' ? 'لا' : 'No'}</button>
                        </div>
                    </div>
                ))}
                {appointmentsForAction.length === 0 && appointmentsForCheck.length === 0 && (
                     <p className="text-sm text-gray-500 dark:text-gray-400">{language === 'ar' ? 'لا توجد إجراءات حالية.' : 'No actions at the moment.'}</p>
                )}
            </div>
        </div>
    );
};

// Fix: Define DashboardProps interface to correctly type the component's props.
interface DashboardProps {
    appointmentsForAction: Appointment[];
    appointmentsForCheck: Appointment[];
}

const Dashboard: React.FC<DashboardProps> = ({ appointmentsForAction, appointmentsForCheck }) => {
    const { patients, appointments, invoices } = useData();
    const { language } = useAppContext();

    const activePatients = patients.filter(p => p.status === 'active').length;
    const upcomingAppointmentsCount = appointments.filter(app => new Date(app.date) > new Date()).length;
    const unpaidInvoices = invoices.filter(inv => inv.status === 'unpaid');

    const unpaidTotalEGP = unpaidInvoices.filter(i => i.currency === 'EGP').reduce((sum, i) => sum + i.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0) * (1 - i.discount / 100) * (1 + i.tax / 100), 0);
    const unpaidTotalUSD = unpaidInvoices.filter(i => i.currency === 'USD').reduce((sum, i) => sum + i.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0) * (1 - i.discount / 100) * (1 + i.tax / 100), 0);

    const today = new Date();
    const todaysAppointments = appointments.filter(app => new Date(app.date).toDateString() === today.toDateString()).sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const translations = {
        title: language === 'ar' ? 'لوحة التحكم' : 'Dashboard',
        activePatients: language === 'ar' ? 'المرضى النشطون' : 'Active Patients',
        upcomingAppointments: language === 'ar' ? 'المواعيد القادمة' : 'Upcoming Appointments',
        unpaidInvoices: language === 'ar' ? 'الفواتير غير المدفوعة' : 'Unpaid Invoices',
        todaysAgenda: language === 'ar' ? 'جدول أعمال اليوم' : "Today's Agenda",
        noAppointments: language === 'ar' ? 'لا توجد مواعيد اليوم.' : 'No appointments scheduled for today.',
    };

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">{translations.title}</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard icon="fa-user-friends" title={translations.activePatients} value={activePatients.toString()} color="bg-blue-500" />
                <StatCard icon="fa-calendar-check" title={translations.upcomingAppointments} value={upcomingAppointmentsCount.toString()} color="bg-green-500" />
                <StatCard icon="fa-file-invoice-dollar" title={translations.unpaidInvoices} value={`${unpaidInvoices.length} (${unpaidTotalEGP.toFixed(0)} EGP / ${unpaidTotalUSD.toFixed(0)} USD)`} color="bg-yellow-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <ActionCenter appointmentsForAction={appointmentsForAction} appointmentsForCheck={appointmentsForCheck} />
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
                        <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">{translations.todaysAgenda}</h3>
                        <div className="space-y-4">
                            {todaysAppointments.length > 0 ? todaysAppointments.map(app => (
                                <div key={app.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                    <div>
                                        <p className="font-semibold text-gray-800 dark:text-gray-200">{app.patientName}</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">{new Date(app.date).toLocaleTimeString(language, { hour: '2-digit', minute: '2-digit' })}</p>
                                    </div>
                                    <span className={`px-3 py-1 text-xs font-semibold rounded-full capitalize ${app.status === 'scheduled' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' : 'bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200'}`}>
                                        {t[language].appointmentStatus[app.status]}
                                    </span>
                                </div>
                            )) : <p className="text-sm text-gray-500 dark:text-gray-400">{translations.noAppointments}</p>}
                        </div>
                    </div>
                </div>
                <div className="lg:col-span-1">
                    <WorldClock />
                </div>
            </div>
        </div>
    );
};

export default Dashboard;