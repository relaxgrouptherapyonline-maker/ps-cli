import { AppointmentStatus, InvoiceStatus } from '../types';

export const translations = {
  en: {
    appointmentStatus: {
      [AppointmentStatus.Scheduled]: 'Scheduled',
      [AppointmentStatus.Attended]: 'Attended',
      [AppointmentStatus.NoShow]: 'No-Show',
      [AppointmentStatus.Cancelled]: 'Cancelled',
    },
    invoiceStatus: {
      'paid': 'Paid',
      'unpaid': 'Unpaid',
      'overdue': 'Overdue',
    } as Record<InvoiceStatus, string>,
  },
  ar: {
    appointmentStatus: {
      [AppointmentStatus.Scheduled]: 'مجدول',
      [AppointmentStatus.Attended]: 'حضر',
      [AppointmentStatus.NoShow]: 'لم يحضر',
      [AppointmentStatus.Cancelled]: 'ملغي',
    },
    invoiceStatus: {
      'paid': 'مدفوعة',
      'unpaid': 'غير مدفوعة',
      'overdue': 'متأخرة',
    } as Record<InvoiceStatus, string>,
  }
};
