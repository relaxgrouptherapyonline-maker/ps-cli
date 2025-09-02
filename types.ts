
export enum AppointmentStatus {
    Scheduled = 'scheduled',
    Attended = 'attended',
    NoShow = 'no-show',
    Cancelled = 'cancelled',
}

export interface Patient {
    id: string;
    name: string;
    age: number;
    address: string;
    phone: string;
    email: string;
    status: 'active' | 'inactive';
    diagnosis: string;
    medicalHistory: string;
    currentMedications: string;
    previousTherapy: string;
    progressNotes: { date: string; note: string; improvement: number }[];
    sessionPackage: {
        total: number;
        used: number;
        remaining: number;
    };
    attachments: { name: string; type: string; dataUrl: string }[];
    defaultDiscount: number;
}

export interface Appointment {
    id: string;
    patientId: string;
    patientName: string;
    date: string; // ISO string for date and time
    status: AppointmentStatus;
    notes?: string;
}

export interface InvoiceItem {
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
}

export type InvoiceStatus = 'paid' | 'unpaid' | 'overdue';

export interface Invoice {
    id: string;
    patientId: string;
    patientName: string;
    invoiceNumber: string;
    issueDate: string; // ISO string
    dueDate: string; // ISO string
    items: InvoiceItem[];
    discount: number; // Percentage
    tax: number; // Percentage
    currency: 'EGP' | 'USD';
    status: InvoiceStatus;
    notes?: string;
    summaryAI?: string;
}