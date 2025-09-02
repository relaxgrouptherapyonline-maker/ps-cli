import React, { createContext, useContext, ReactNode, useState, useCallback, useEffect } from 'react';
import type { Patient, Appointment, Invoice } from '../types';
import { AppointmentStatus } from '../types';

// --- DB Service (LocalStorage-based) ---
// Centralizes data access logic. In a real app, this could be swapped with IndexedDB or an API client.
const db = {
    get: <T,>(key: string, initialValue: T): T => {
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.error(error);
            return initialValue;
        }
    },
    set: <T,>(key: string, value: T): void => {
        try {
            window.localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error(error);
        }
    },
};

// --- Seed Data ---
const initialPatients: Patient[] = [
    {
        id: 'p1', name: 'Ahmed Mahmoud', age: 34, address: '123 Nasr St, Cairo, Egypt', phone: '010-1234-5678', email: 'ahmed.m@example.com', status: 'active',
        diagnosis: 'Generalized Anxiety Disorder (GAD)', medicalHistory: 'Previously diagnosed with GAD.', currentMedications: 'None', previousTherapy: 'CBT for 6 months in 2022.',
        progressNotes: [{ date: new Date().toISOString(), note: 'Initial assessment complete.', improvement: 0 }],
        sessionPackage: { total: 10, used: 2, remaining: 8 }, attachments: [], defaultDiscount: 10,
    },
     {
        id: 'p2', name: 'Fatima Al-Sayed', age: 28, address: '456 Heliopolis, Cairo, Egypt', phone: '012-9876-5432', email: 'fatima.s@example.com', status: 'active',
        diagnosis: 'Social Anxiety', medicalHistory: 'Struggling with social anxiety.', currentMedications: 'Sertraline 50mg', previousTherapy: 'None',
        progressNotes: [], sessionPackage: { total: 8, used: 0, remaining: 8 }, attachments: [], defaultDiscount: 0,
    },
];

const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1); tomorrow.setHours(14, 0, 0, 0);
const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1); yesterday.setHours(16, 0, 0, 0);

const initialAppointments: Appointment[] = [
    { id: 'a1', patientId: 'p1', patientName: 'Ahmed Mahmoud', date: new Date(new Date().setHours(11, 0, 0, 0)).toISOString(), status: AppointmentStatus.Scheduled },
    { id: 'a2', patientId: 'p2', patientName: 'Fatima Al-Sayed', date: tomorrow.toISOString(), status: AppointmentStatus.Scheduled },
    { id: 'a3', patientId: 'p1', patientName: 'Ahmed Mahmoud', date: yesterday.toISOString(), status: AppointmentStatus.Scheduled }
];

const initialInvoices: Invoice[] = [
    {
        id: 'inv1', patientId: 'p1', patientName: 'Ahmed Mahmoud', invoiceNumber: 'RGT-001', issueDate: new Date(new Date().setDate(new Date().getDate() - 10)).toISOString(), dueDate: new Date(new Date().setDate(new Date().getDate() + 20)).toISOString(),
        items: [{ id: 'i1', description: 'Therapy Session Package (10 sessions)', quantity: 1, unitPrice: 5000 }],
        discount: 10, tax: 14, currency: 'EGP', status: 'paid',
    },
    {
        id: 'inv2', patientId: 'p2', patientName: 'Fatima Al-Sayed', invoiceNumber: 'RGT-002', issueDate: new Date().toISOString(), dueDate: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString(),
        items: [{ id: 'i2', description: 'Initial Consultation', quantity: 1, unitPrice: 300 }],
        discount: 0, tax: 0, currency: 'USD', status: 'unpaid',
    },
];


// --- Context Definition ---
interface DataContextType {
    patients: Patient[];
    setPatients: React.Dispatch<React.SetStateAction<Patient[]>>;
    appointments: Appointment[];
    invoices: Invoice[];
    setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>>;
    addAppointment: (appointment: Appointment) => void;
    updateAppointment: (appointment: Appointment) => void;
    deleteAppointment: (appointmentId: string) => void;
    handleAppointmentAttendance: (appointmentId: string, attended: boolean) => void;
    backupData: () => string;
    restoreData: (jsonData: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [patients, setPatients] = useState<Patient[]>(() => db.get('patients', initialPatients));
    const [appointments, setAppointments] = useState<Appointment[]>(() => db.get('appointments', initialAppointments));
    const [invoices, setInvoices] = useState<Invoice[]>(() => db.get('invoices', initialInvoices));

    useEffect(() => { db.set('patients', patients); }, [patients]);
    useEffect(() => { db.set('appointments', appointments); }, [appointments]);
    useEffect(() => { db.set('invoices', invoices); }, [invoices]);

    const adjustSessionPackage = useCallback((patientId: string, adjustment: 'increment' | 'decrement') => {
        setPatients(prevPatients => prevPatients.map(p => {
            if (p.id === patientId) {
                const newUsed = adjustment === 'increment' ? p.sessionPackage.used + 1 : p.sessionPackage.used - 1;
                const newRemaining = adjustment === 'increment' ? p.sessionPackage.remaining - 1 : p.sessionPackage.remaining + 1;
                
                // Safety checks to prevent negative used sessions or remaining sessions exceeding total
                if (newUsed < 0 || newRemaining > p.sessionPackage.total) return p;
                
                return {
                    ...p,
                    sessionPackage: {
                        ...p.sessionPackage,
                        used: newUsed,
                        remaining: newRemaining,
                    }
                };
            }
            return p;
        }));
    }, [setPatients]);

    const addAppointment = useCallback((newAppointment: Appointment) => {
        setAppointments(prev => [...prev, newAppointment]);
        if (newAppointment.status === AppointmentStatus.Attended) {
            adjustSessionPackage(newAppointment.patientId, 'increment');
        }
    }, [setAppointments, adjustSessionPackage]);

    const updateAppointment = useCallback((updatedAppointment: Appointment) => {
        const originalAppointment = appointments.find(a => a.id === updatedAppointment.id);
        if (!originalAppointment) return;

        const wasAttended = originalAppointment.status === AppointmentStatus.Attended;
        const isNowAttended = updatedAppointment.status === AppointmentStatus.Attended;

        if (wasAttended && !isNowAttended) { // Refund session
            adjustSessionPackage(updatedAppointment.patientId, 'decrement');
        } else if (!wasAttended && isNowAttended) { // Deduct session
            adjustSessionPackage(updatedAppointment.patientId, 'increment');
        }
        
        setAppointments(prev => prev.map(a => a.id === updatedAppointment.id ? updatedAppointment : a));
    }, [appointments, setAppointments, adjustSessionPackage]);
    
    const deleteAppointment = useCallback((appointmentId: string) => {
        const appointmentToDelete = appointments.find(a => a.id === appointmentId);
        if (appointmentToDelete && appointmentToDelete.status === AppointmentStatus.Attended) {
            adjustSessionPackage(appointmentToDelete.patientId, 'decrement');
        }
        setAppointments(prev => prev.filter(a => a.id !== appointmentId));
    }, [appointments, setAppointments, adjustSessionPackage]);

    const handleAppointmentAttendance = useCallback((appointmentId: string, attended: boolean) => {
        const appointment = appointments.find(a => a.id === appointmentId);
        if(appointment) {
            const updatedAppointment = {
                ...appointment,
                status: attended ? AppointmentStatus.Attended : AppointmentStatus.NoShow
            };
            updateAppointment(updatedAppointment);
        }
    }, [appointments, updateAppointment]);

    const backupData = useCallback(() => {
        const data = {
            patients: db.get('patients', []),
            appointments: db.get('appointments', []),
            invoices: db.get('invoices', []),
            timestamp: new Date().toISOString()
        };
        return JSON.stringify(data, null, 2);
    }, []);

    const restoreData = useCallback((jsonString: string) => {
        try {
            const data = JSON.parse(jsonString);
            if (data.patients && data.appointments && data.invoices) {
                setPatients(data.patients);
                setAppointments(data.appointments);
                setInvoices(data.invoices);
            } else {
                throw new Error("Invalid backup file format.");
            }
        } catch (error) {
            console.error(error);
            alert("Failed to parse backup file.");
        }
    }, [setPatients, setAppointments, setInvoices]);
    
    const value = {
        patients, setPatients,
        appointments,
        invoices, setInvoices,
        addAppointment,
        updateAppointment,
        deleteAppointment,
        handleAppointmentAttendance,
        backupData, restoreData
    };

    return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = () => {
    const context = useContext(DataContext);
    if (!context) {
        throw new Error('useData must be used within a DataProvider');
    }
    return context;
};