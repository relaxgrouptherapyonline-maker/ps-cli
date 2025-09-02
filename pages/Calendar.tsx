import React, { useState, useEffect } from 'react';
import { useData } from '../contexts/DataContext';
import { useAppContext } from '../contexts/AppContext';
import { useToast } from '../contexts/ToastContext';
import { AppointmentStatus, Appointment } from '../types';
import { translations as t_global } from '../utils/translations';

const AppointmentModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    appointment: Partial<Appointment> | null;
    onSave: (app: Appointment) => void;
    onDelete: (id: string) => void;
}> = ({ isOpen, onClose, appointment, onSave, onDelete }) => {
    const { patients, appointments } = useData();
    const { language } = useAppContext();
    const [formData, setFormData] = useState<Partial<Appointment> | null>(null);
    const [error, setError] = useState('');

    React.useEffect(() => {
        if (appointment) {
            setFormData({
                ...appointment,
                date: appointment.date ? new Date(appointment.date).toISOString().substring(0, 16) : new Date().toISOString().substring(0, 16)
            });
        }
        setError('');
    }, [appointment]);

    if (!isOpen || !formData) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => prev ? { ...prev, [name]: value } : null);
    };

    const handlePatientChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const patientId = e.target.value;
        const patient = patients.find(p => p.id === patientId);
        setFormData(prev => prev ? { ...prev, patientId, patientName: patient?.name || '' } : null);
    };

    const handleSave = () => {
        const t_errors = {
            required: language === 'ar' ? 'اسم المريض والتاريخ مطلوبان.' : 'Patient and date are required.',
            conflict: language === 'ar' ? 'هذا المريض لديه موعد بالفعل في هذا اليوم.' : 'This patient already has an appointment on this day.',
            pastDate: language === 'ar' ? 'لا يمكن حجز موعد في الماضي.' : 'Cannot schedule an appointment in the past.',
        };

        if (!formData.patientId || !formData.date) {
            setError(t_errors.required);
            return;
        }

        const newDate = new Date(formData.date);
        const isEditing = !!formData.id;

        if (newDate < new Date() && !isEditing) {
             setError(t_errors.pastDate);
             return;
        }

        const hasConflict = appointments.some(app =>
            app.patientId === formData.patientId &&
            new Date(app.date).toDateString() === newDate.toDateString() &&
            (!isEditing || app.id !== formData.id)
        );

        if (hasConflict) {
            setError(t_errors.conflict);
            return;
        }
        
        const finalAppointment: Appointment = {
            id: formData.id || crypto.randomUUID(),
            patientId: formData.patientId,
            patientName: formData.patientName || '',
            date: newDate.toISOString(),
            status: formData.status || AppointmentStatus.Scheduled,
            notes: formData.notes || ''
        };
        onSave(finalAppointment);
    };

    const handleDeleteClick = () => {
        if (appointment?.id && window.confirm(language === 'ar' ? 'هل أنت متأكد من رغبتك في حذف هذا الموعد؟' : 'Are you sure you want to delete this appointment?')) {
            onDelete(appointment.id);
        }
    };

    const t = {
        titleEdit: language === 'ar' ? 'تعديل الموعد' : 'Edit Appointment',
        titleNew: language === 'ar' ? 'موعد جديد' : 'New Appointment',
        selectPatient: language === 'ar' ? 'اختر المريض' : 'Select Patient',
        notesPlaceholder: language === 'ar' ? 'ملاحظات (اختياري)' : 'Notes (optional)',
        delete: language === 'ar' ? 'حذف' : 'Delete',
        cancel: language === 'ar' ? 'إلغاء' : 'Cancel',
        save: language === 'ar' ? 'حفظ' : 'Save'
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg">
                <div className="p-6 border-b dark:border-gray-700">
                    <h2 className="text-xl font-bold">{appointment?.id ? t.titleEdit : t.titleNew}</h2>
                </div>
                <div className="p-6 space-y-4">
                    <select name="patientId" value={formData.patientId || ''} onChange={handlePatientChange} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600">
                        <option value="">{t.selectPatient}</option>
                        {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    <input type="datetime-local" name="date" value={formData.date || ''} onChange={handleChange} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                    <select name="status" value={formData.status || AppointmentStatus.Scheduled} onChange={handleChange} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600">
                         {Object.values(AppointmentStatus).map(s => <option key={s} value={s} className="capitalize">{t_global[language].appointmentStatus[s]}</option>)}
                    </select>
                    <textarea name="notes" value={formData.notes || ''} onChange={handleChange} placeholder={t.notesPlaceholder} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                </div>
                 <div className="p-4 bg-gray-50 dark:bg-gray-700/50 flex justify-between">
                    <div>
                        {appointment?.id && (
                        <button onClick={handleDeleteClick} className="px-4 py-2 rounded bg-red-500 text-white hover:bg-red-600">{t.delete}</button>
                        )}
                    </div>
                    <div className="flex space-x-2 rtl:space-x-reverse">
                         <button onClick={onClose} className="px-4 py-2 rounded bg-gray-200 dark:bg-gray-600">{t.cancel}</button>
                        <button onClick={handleSave} className="px-4 py-2 rounded bg-blue-500 text-white hover:bg-blue-600">{t.save}</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

interface CalendarProps {
    appointmentToView: string | null;
    onAppointmentViewed: () => void;
}

const Calendar: React.FC<CalendarProps> = ({ appointmentToView, onAppointmentViewed }) => {
    const { appointments, addAppointment, updateAppointment, deleteAppointment } = useData();
    const { language } = useAppContext();
    const addToast = useToast();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [view, setView] = useState<'month' | 'week' | 'day' | 'agenda'>('month');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState<Partial<Appointment> | null>(null);

    useEffect(() => {
        if (appointmentToView) {
            const appToOpen = appointments.find(a => a.id === appointmentToView);
            if (appToOpen) {
                setSelectedAppointment(appToOpen);
                setIsModalOpen(true);
            }
            onAppointmentViewed();
        }
    }, [appointmentToView, appointments, onAppointmentViewed]);

    const handleDayClick = (date: Date) => {
        setSelectedAppointment({ date: date.toISOString(), status: AppointmentStatus.Scheduled });
        setIsModalOpen(true);
    };

    const handleAppointmentClick = (app: Appointment) => {
        setSelectedAppointment(app);
        setIsModalOpen(true);
    };

    const handleSave = (appToSave: Appointment) => {
        if (appointments.some(a => a.id === appToSave.id)) {
            updateAppointment(appToSave);
        } else {
            addAppointment(appToSave);
        }
        setIsModalOpen(false);
        addToast(language === 'ar' ? 'تم حفظ الموعد بنجاح.' : 'Appointment saved successfully.', 'success');
    };
    
    const handleDelete = (id: string) => {
        deleteAppointment(id);
        setIsModalOpen(false);
        addToast(language === 'ar' ? 'تم حذف الموعد.' : 'Appointment deleted.', 'success');
    };

    const changeDate = (amount: number) => {
        const newDate = new Date(currentDate);
        if (view === 'month') newDate.setMonth(currentDate.getMonth() + amount);
        else if (view === 'week') newDate.setDate(currentDate.getDate() + (amount * 7));
        else if (view === 'agenda') newDate.setMonth(currentDate.getMonth() + amount);
        else newDate.setDate(currentDate.getDate() + amount);
        setCurrentDate(newDate);
    };

    const getAppStatusColor = (status: AppointmentStatus, type: 'bg' | 'border' = 'bg') => {
        const colors = {
            [AppointmentStatus.Scheduled]: { bg: 'bg-blue-500', border: 'border-blue-500' },
            [AppointmentStatus.Attended]: { bg: 'bg-green-500', border: 'border-green-500' },
            [AppointmentStatus.NoShow]: { bg: 'bg-yellow-500', border: 'border-yellow-500' },
            [AppointmentStatus.Cancelled]: { bg: 'bg-red-500', border: 'border-red-500' },
        };
        return colors[status][type] || 'bg-gray-500';
    }

    const renderMonthView = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const today = new Date();
        const calendarDays = Array(firstDayOfMonth).fill(null).map((_, i) => <div key={`empty-${i}`} className="border-r border-b dark:border-gray-700"></div>);

        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const isToday = date.toDateString() === today.toDateString();
            const dailyAppointments = appointments.filter(app => new Date(app.date).toDateString() === date.toDateString());
            calendarDays.push(
                <div key={day} onClick={() => handleDayClick(date)} className="border-r border-b dark:border-gray-700 p-2 min-h-[7rem] flex flex-col cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <span className={`font-semibold ${isToday ? 'bg-blue-500 text-white rounded-full w-7 h-7 flex items-center justify-center' : ''}`}>{day}</span>
                    <div className="flex-grow mt-2 space-y-1">
                        {dailyAppointments.slice(0, 2).map(app => (
                            <div key={app.id} onClick={(e) => { e.stopPropagation(); handleAppointmentClick(app); }} className="flex items-center space-x-2 rtl:space-x-reverse">
                                <span className={`w-2 h-2 rounded-full ${getAppStatusColor(app.status)}`}></span>
                                <p className="text-xs truncate">{app.patientName}</p>
                            </div>
                        ))}
                        {dailyAppointments.length > 2 && <p className="text-xs text-gray-500 mt-1">+{dailyAppointments.length - 2} more</p>}
                    </div>
                </div>
            );
        }
        return <div className="grid grid-cols-7 border-t border-l dark:border-gray-700">{calendarDays}</div>;
    };
    
    const renderWeekView = () => {
        const startOfWeek = new Date(currentDate);
        startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
        const today = new Date();

        const days = Array(7).fill(null).map((_, i) => {
            const day = new Date(startOfWeek);
            day.setDate(startOfWeek.getDate() + i);
            const isToday = day.toDateString() === today.toDateString();
            const dailyAppointments = appointments.filter(app => new Date(app.date).toDateString() === day.toDateString());
            return (
                <div key={i} onClick={() => handleDayClick(day)} className={`border-r dark:border-gray-700 p-2 min-h-[12rem] flex flex-col cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 ${isToday ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}>
                    <div className="flex-grow space-y-2 mt-1">
                        {dailyAppointments.map(app => (
                            <div key={app.id} onClick={(e) => { e.stopPropagation(); handleAppointmentClick(app); }} className={`p-2 rounded-lg border-l-4 ${getAppStatusColor(app.status, 'border')} bg-gray-50 dark:bg-gray-700`}>
                                <p className="font-semibold text-sm truncate">{app.patientName}</p>
                                <p className="text-xs">{new Date(app.date).toLocaleTimeString(language, {hour: '2-digit', minute: '2-digit'})}</p>
                            </div>
                        ))}
                    </div>
                </div>
            );
        });
        return <div className="grid grid-cols-7 border-t border-l border-b dark:border-gray-700">{days}</div>;
    };

    const renderDayView = () => {
        const dailyAppointments = appointments.filter(app => new Date(app.date).toDateString() === currentDate.toDateString()).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        return (
            <div className="border dark:border-gray-700 rounded-lg p-4 space-y-4">
                {dailyAppointments.length > 0 ? dailyAppointments.map(app => (
                    <div key={app.id} onClick={() => handleAppointmentClick(app)} className={`p-4 rounded-lg cursor-pointer border-l-4 ${getAppStatusColor(app.status, 'border')} bg-gray-50 dark:bg-gray-700`}>
                        <p className="font-bold text-lg">{app.patientName}</p>
                        <p>{new Date(app.date).toLocaleTimeString(language, {hour: '2-digit', minute: '2-digit'})}</p>
                        <p className="capitalize font-semibold">{t_global[language].appointmentStatus[app.status]}</p>
                        {app.notes && <p className="text-sm mt-2 pt-2 border-t border-gray-400/50">Notes: {app.notes}</p>}
                    </div>
                )) : <p className="text-center text-gray-500 py-8">{language === 'ar' ? 'لا توجد مواعيد لهذا اليوم.' : 'No appointments for this day.'}</p>}
            </div>
        );
    };

    const renderAgendaView = () => {
        const upcomingAppointments = appointments
            .filter(app => new Date(app.date) >= new Date())
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        return (
             <div className="border dark:border-gray-700 rounded-lg p-4 space-y-3">
                 {upcomingAppointments.length > 0 ? upcomingAppointments.map(app => (
                    <div key={app.id} onClick={() => handleAppointmentClick(app)} className={`p-4 rounded-lg cursor-pointer flex items-center space-x-4 rtl:space-x-reverse border-l-4 ${getAppStatusColor(app.status, 'border')} bg-gray-50 dark:bg-gray-700`}>
                       <div className="text-center w-20">
                           <p className="font-bold text-lg">{new Date(app.date).toLocaleDateString(language, {day: '2-digit'})}</p>
                           <p className="text-sm">{new Date(app.date).toLocaleDateString(language, {month: 'short'})}</p>
                       </div>
                       <div className="flex-grow">
                            <p className="font-bold">{app.patientName}</p>
                            <p className="text-sm">{new Date(app.date).toLocaleTimeString(language, {hour: '2-digit', minute: '2-digit'})} &bull; {t_global[language].appointmentStatus[app.status]}</p>
                       </div>
                    </div>
                 )) : <p className="text-center text-gray-500 py-8">{language === 'ar' ? 'لا توجد مواعيد قادمة.' : 'No upcoming appointments.'}</p>}
             </div>
        );
    };

    const translations = {
        title: language === 'ar' ? 'تقويم المواعيد' : 'Appointment Calendar',
        newAppointment: language === 'ar' ? 'موعد جديد' : 'New Appointment',
        weekdays: language === 'ar' ? ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        views: { month: language === 'ar' ? 'شهر' : 'Month', week: language === 'ar' ? 'أسبوع' : 'Week', day: language === 'ar' ? 'يوم' : 'Day', agenda: language === 'ar' ? 'أجندة' : 'Agenda' },
        today: language === 'ar' ? 'اليوم' : 'Today',
    };
    
    const getHeaderText = () => {
        const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long' };
        if (view === 'month' || view === 'agenda') return currentDate.toLocaleString(language, options);
        if (view === 'week') {
            const start = new Date(currentDate); start.setDate(currentDate.getDate() - currentDate.getDay());
            const end = new Date(start); end.setDate(start.getDate() + 6);
            return `${start.toLocaleDateString(language, {month: 'short', day: 'numeric'})} - ${end.toLocaleDateString(language, {month: 'short', day: 'numeric', year: 'numeric'})}`;
        }
        if (view === 'day') return currentDate.toLocaleDateString(language, { weekday: 'long', ...options, day: 'numeric' });
        return '';
    };

    const renderHeaderForView = () => {
        if (view === 'month') return <div className="grid grid-cols-7 text-center font-semibold text-gray-600 dark:text-gray-400">{translations.weekdays.map(day => <div key={day} className="p-2 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">{day}</div>)}</div>;
        if (view === 'week') {
            const startOfWeek = new Date(currentDate);
            startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
             return <div className="grid grid-cols-7 text-center font-semibold text-gray-600 dark:text-gray-400">{translations.weekdays.map((day, i) => {
                 const d = new Date(startOfWeek); d.setDate(startOfWeek.getDate() + i);
                 const isToday = d.toDateString() === new Date().toDateString();
                 return <div key={day} className={`p-2 border-b border-r dark:border-gray-700 ${isToday ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-gray-50 dark:bg-gray-700/50'}`}>
                     {day} <span className={`font-bold ${isToday ? 'text-blue-600 dark:text-blue-300' : 'text-gray-800 dark:text-gray-200'}`}>{d.getDate()}</span>
                 </div>
             })}</div>;
        }
        return null;
    }

    return (
        <div className="space-y-6">
            <AppointmentModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} appointment={selectedAppointment} onSave={handleSave} onDelete={handleDelete} />
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">{translations.title}</h1>
                <button onClick={() => { setSelectedAppointment({ date: new Date().toISOString() }); setIsModalOpen(true); }} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg flex items-center space-x-2 rtl:space-x-reverse transition-colors">
                    <i className="fas fa-plus"></i><span>{translations.newAppointment}</span>
                </button>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center space-x-1 rtl:space-x-reverse">
                        <button onClick={() => changeDate(-1)} className="p-2 w-10 h-10 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"><i className={`fas ${language === 'ar' ? 'fa-chevron-right' : 'fa-chevron-left'}`}></i></button>
                        <h2 className="text-xl font-semibold text-center w-64">{getHeaderText()}</h2>
                        <button onClick={() => changeDate(1)} className="p-2 w-10 h-10 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"><i className={`fas ${language === 'ar' ? 'fa-chevron-left' : 'fa-chevron-right'}`}></i></button>
                        <button onClick={() => setCurrentDate(new Date())} className="px-3 py-1.5 text-sm rounded-md border dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700">{translations.today}</button>
                    </div>
                    <div className="flex items-center rounded-lg border dark:border-gray-600 p-0.5">
                        {(['month', 'week', 'day', 'agenda'] as const).map(v => (
                            <button key={v} onClick={() => setView(v)} className={`px-3 py-1 text-sm rounded-md transition-colors ${view === v ? 'bg-blue-500 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}>{translations.views[v]}</button>
                        ))}
                    </div>
                </div>
                {renderHeaderForView()}
                {view === 'month' && renderMonthView()}
                {view === 'week' && renderWeekView()}
                {view === 'day' && renderDayView()}
                {view === 'agenda' && renderAgendaView()}
            </div>
        </div>
    );
};

export default Calendar;