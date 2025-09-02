import React, { useState, useMemo } from 'react';
import { useData } from '../contexts/DataContext';
import { useAppContext } from '../contexts/AppContext';
import { useToast } from '../contexts/ToastContext';
import type { Patient } from '../types';
import { translations as t_global } from '../utils/translations';

const PatientModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    patient: Patient | null;
    onSave: (patient: Patient) => void;
}> = ({ isOpen, onClose, patient, onSave }) => {
    const { language } = useAppContext();
    const [formData, setFormData] = useState<Patient | null>(patient);

    React.useEffect(() => {
        if (patient) {
            setFormData(patient);
        } else {
            // Default structure for a new patient
            setFormData({
                id: '', name: '', age: 0, address: '', phone: '', email: '', status: 'active', diagnosis: '',
                medicalHistory: '', currentMedications: '', previousTherapy: '',
                progressNotes: [],
                sessionPackage: { total: 0, used: 0, remaining: 0 },
                attachments: [],
                defaultDiscount: 0,
            });
        }
    }, [patient]);

    if (!isOpen || !formData) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const isNumeric = ['age', 'defaultDiscount'].includes(name);
        setFormData(prev => prev ? { ...prev, [name]: isNumeric ? parseInt(value) || 0 : value } : null);
    };

    const handleSessionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const total = name === 'total' ? parseInt(value) || 0 : formData.sessionPackage.total;
        const used = formData.sessionPackage.used;
        setFormData(prev => prev ? {
            ...prev,
            sessionPackage: { ...prev.sessionPackage, [name]: parseInt(value) || 0, remaining: total - used }
        } : null);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onload = (loadEvent) => {
                const newAttachment = {
                    name: file.name,
                    type: file.type,
                    dataUrl: loadEvent.target?.result as string
                };
                setFormData(prev => prev ? { ...prev, attachments: [...prev.attachments, newAttachment] } : null);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = () => {
        if (formData.name) {
            onSave({ ...formData, id: formData.id || crypto.randomUUID() });
        }
    };

    const t = {
        modalTitleAdd: language === 'ar' ? 'إضافة مريض جديد' : 'Add New Patient',
        modalTitleEdit: language === 'ar' ? 'تعديل بيانات المريض' : 'Edit Patient',
        name: language === 'ar' ? 'الاسم' : 'Name',
        age: language === 'ar' ? 'العمر' : 'Age',
        phone: language === 'ar' ? 'الهاتف' : 'Phone',
        email: language === 'ar' ? 'البريد الإلكتروني' : 'Email',
        diagnosis: language === 'ar' ? 'التشخيص' : 'Diagnosis',
        status: language === 'ar' ? 'الحالة' : 'Status',
        active: language === 'ar' ? 'نشط' : 'Active',
        inactive: language === 'ar' ? 'غير نشط' : 'Inactive',
        address: language === 'ar' ? 'العنوان' : 'Address',
        medicalHistory: language === 'ar' ? 'التاريخ الطبي' : 'Medical History',
        sessionPackage: language === 'ar' ? 'باقة الجلسات' : 'Session Package',
        totalSessions: language === 'ar' ? 'إجمالي الجلسات' : 'Total Sessions',
        used: language === 'ar' ? 'المستخدم' : 'Used',
        remaining: language === 'ar' ? 'المتبقي' : 'Remaining',
        attachments: language === 'ar' ? 'المرفقات' : 'Attachments',
        cancel: language === 'ar' ? 'إلغاء' : 'Cancel',
        save: language === 'ar' ? 'حفظ' : 'Save',
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b dark:border-gray-700">
                    <h2 className="text-xl font-bold">{patient ? t.modalTitleEdit : t.modalTitleAdd}</h2>
                </div>
                <div className="p-6 space-y-4">
                    {/* Basic Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input name="name" value={formData.name} onChange={handleChange} placeholder={t.name} className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                        <input name="age" type="number" value={formData.age} onChange={handleChange} placeholder={t.age} className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                        <input name="phone" value={formData.phone} onChange={handleChange} placeholder={t.phone} className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                        <input name="email" value={formData.email} onChange={handleChange} placeholder={t.email} className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                        <input name="diagnosis" value={formData.diagnosis} onChange={handleChange} placeholder={t.diagnosis} className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                        <select name="status" value={formData.status} onChange={handleChange} className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600">
                            <option value="active">{t.active}</option>
                            <option value="inactive">{t.inactive}</option>
                        </select>
                         <textarea name="address" value={formData.address} onChange={handleChange} placeholder={t.address} className="p-2 border rounded md:col-span-2 dark:bg-gray-700 dark:border-gray-600" />
                    </div>
                    <textarea name="medicalHistory" value={formData.medicalHistory} onChange={handleChange} placeholder={t.medicalHistory} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                    <div className="border p-4 rounded-md dark:border-gray-600">
                        <h3 className="font-semibold mb-2">{t.sessionPackage}</h3>
                        <div className="grid grid-cols-3 gap-4">
                            <input name="total" type="number" value={formData.sessionPackage.total} onChange={handleSessionChange} placeholder={t.totalSessions} className="p-2 border rounded w-full dark:bg-gray-700 dark:border-gray-600" />
                            <p className="flex items-center">{t.used}: {formData.sessionPackage.used}</p>
                            <p className="flex items-center">{t.remaining}: {formData.sessionPackage.remaining}</p>
                        </div>
                    </div>
                    <div>
                        <h3 className="font-semibold mb-2">{t.attachments}</h3>
                        <input type="file" onChange={handleFileChange} className="mb-2" />
                    </div>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-700/50 flex justify-end space-x-2">
                    <button onClick={onClose} className="px-4 py-2 rounded bg-gray-200 dark:bg-gray-600">{t.cancel}</button>
                    <button onClick={handleSave} className="px-4 py-2 rounded bg-blue-500 text-white hover:bg-blue-600">{t.save}</button>
                </div>
            </div>
        </div>
    );
};

const CircularProgressBar: React.FC<{ progress: number; remaining: number; total: number; language: 'en' | 'ar' }> = ({ progress, remaining, language }) => {
    const size = 140;
    const strokeWidth = 12;
    const center = size / 2;
    const radius = center - strokeWidth;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (progress / 100) * circumference;

    const t = {
        remaining: language === 'ar' ? 'متبقي' : 'Remaining'
    };

    return (
        <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
            <svg className="transform -rotate-90" width={size} height={size}>
                <circle cx={center} cy={center} r={radius} strokeWidth={strokeWidth} className="stroke-gray-200 dark:stroke-gray-700" fill="transparent" />
                <circle cx={center} cy={center} r={radius} strokeWidth={strokeWidth} className="stroke-blue-500" fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 0.5s ease-out' }}
                />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
                <span className="text-4xl font-bold text-blue-500 dark:text-blue-400">{remaining}</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">{t.remaining}</span>
            </div>
        </div>
    );
};

const ImagePreviewModal: React.FC<{ imageUrl: string; onClose: () => void; }> = ({ imageUrl, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="relative max-w-4xl max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
                <img src={imageUrl} alt="Attachment Preview" className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-lg" />
                <button onClick={onClose} className="absolute -top-3 -right-3 bg-white text-gray-800 rounded-full w-8 h-8 flex items-center justify-center text-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 shadow-lg">
                    &times;
                </button>
            </div>
        </div>
    );
};

const PatientProfile: React.FC<{ patient: Patient; onEdit: () => void; onClose: () => void }> = ({ patient, onEdit, onClose }) => {
    const { language } = useAppContext();
    const { appointments, invoices } = useData();
    const [activeTab, setActiveTab] = useState('overview');
    const [previewingImage, setPreviewingImage] = useState<string | null>(null);


    const patientAppointments = appointments.filter(a => a.patientId === patient.id).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const patientInvoices = invoices.filter(i => i.patientId === patient.id);
    const sessionProgress = patient.sessionPackage.total > 0 ? (patient.sessionPackage.used / patient.sessionPackage.total) * 100 : 0;

    const t = {
        edit: language === 'ar' ? 'تعديل' : 'Edit',
        backToList: language === 'ar' ? 'العودة للقائمة' : 'Back to List',
        personalInfo: language === 'ar' ? 'المعلومات الشخصية' : 'Personal Information',
        age: language === 'ar' ? 'العمر' : 'Age',
        address: language === 'ar' ? 'العنوان' : 'Address',
        status: language === 'ar' ? 'الحالة' : 'Status',
        sessionPackage: language === 'ar' ? 'باقة الجلسات' : 'Session Package',
        usedOfTotal: language === 'ar' ? `${patient.sessionPackage.used} مستخدم من ${patient.sessionPackage.total}` : `${patient.sessionPackage.used} of ${patient.sessionPackage.total} used`,
        medicalDetails: language === 'ar' ? 'التفاصيل الطبية' : 'Medical Details',
        diagnosis: language === 'ar' ? 'التشخيص' : 'Diagnosis',
        medicalHistory: language === 'ar' ? 'التاريخ الطبي' : 'Medical History',
        currentMedications: language === 'ar' ? 'الأدوية الحالية' : 'Current Medications',
        previousTherapy: language === 'ar' ? 'العلاج السابق' : 'Previous Therapy',
        attendedSessions: language === 'ar' ? 'الجلسات والفواتير' : 'Attended Sessions & Invoices',
        recentAppointments: language === 'ar' ? 'أحدث المواعيد' : 'Recent Appointments',
        invoices: language === 'ar' ? 'الفواتير' : 'Invoices',
        attachments: language === 'ar' ? 'المرفقات' : 'Attachments',
        noAttachments: language === 'ar' ? 'لا توجد مرفقات.' : 'No attachments found.',
    };

    const tabs = [
        { id: 'overview', label: { en: 'Overview', ar: 'نظرة عامة' }, icon: 'fa-user' },
        { id: 'medical', label: { en: 'Medical Notes', ar: 'ملاحظات طبية' }, icon: 'fa-notes-medical' },
        { id: 'sessions', label: { en: 'Sessions & Billing', ar: 'الجلسات والفواتير' }, icon: 'fa-file-invoice' },
        { id: 'attachments', label: { en: 'Attachments', ar: 'المرفقات' }, icon: 'fa-paperclip' }
    ];

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg">
            {previewingImage && <ImagePreviewModal imageUrl={previewingImage} onClose={() => setPreviewingImage(null)} />}
            {/* Header */}
            <div className="p-6 border-b dark:border-gray-700 flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{patient.name}</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{patient.email} &bull; {patient.phone}</p>
                </div>
                <div className="flex space-x-2 rtl:space-x-reverse">
                    <button onClick={onEdit} className="px-4 py-2 text-sm rounded-lg bg-blue-500 text-white hover:bg-blue-600"><i className="fas fa-edit mr-2"></i>{t.edit}</button>
                    <button onClick={onClose} className="px-4 py-2 text-sm rounded-lg bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500">{t.backToList}</button>
                </div>
            </div>
             {/* Tabs */}
            <div className="border-b dark:border-gray-700">
                <nav className="flex space-x-4 rtl:space-x-reverse px-6">
                    {tabs.map(tab => (
                        <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`py-4 px-1 inline-flex items-center gap-2 border-b-2 text-sm font-medium whitespace-nowrap ${activeTab === tab.id ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-gray-500 hover:text-blue-600'}`}>
                            <i className={`fas ${tab.icon}`}></i> {tab.label[language]}
                        </button>
                    ))}
                </nav>
            </div>
            {/* Content */}
            <div className="p-6">
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                       <div className="space-y-4">
                            <h3 className="font-semibold text-lg">{t.personalInfo}</h3>
                            <p><strong>{t.age}:</strong> {patient.age}</p>
                            <p><strong>{t.address}:</strong> {patient.address}</p>
                            <p><strong>{t.status}:</strong> <span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${patient.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}`}>{patient.status}</span></p>
                       </div>
                       <div className="space-y-4 flex flex-col items-center">
                           <h3 className="font-semibold text-lg mb-2">{t.sessionPackage}</h3>
                           <CircularProgressBar progress={sessionProgress} remaining={patient.sessionPackage.remaining} total={patient.sessionPackage.total} language={language}/>
                           <p className="text-center mt-2 text-sm text-gray-500">{t.usedOfTotal}</p>
                       </div>
                    </div>
                )}
                {activeTab === 'medical' && (
                    <div className="space-y-4">
                        <h3 className="font-semibold text-lg">{t.medicalDetails}</h3>
                        <p><strong>{t.diagnosis}:</strong> {patient.diagnosis || 'N/A'}</p>
                        <div><strong>{t.medicalHistory}:</strong><p className="whitespace-pre-wrap p-2 bg-gray-50 dark:bg-gray-700/50 rounded-md">{patient.medicalHistory}</p></div>
                        <p><strong>{t.currentMedications}:</strong> {patient.currentMedications}</p>
                        <p><strong>{t.previousTherapy}:</strong> {patient.previousTherapy}</p>
                    </div>
                )}
                 {activeTab === 'sessions' && (
                    <div>
                        <h3 className="font-semibold text-lg mb-4">{t.attendedSessions}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <h4 className="font-medium">{t.recentAppointments}</h4>
                                <ul className="list-disc list-inside">
                                    {patientAppointments.slice(0, 5).map(app => (
                                        <li key={app.id}>{new Date(app.date).toLocaleDateString(language, { year: 'numeric', month: 'long', day: 'numeric' })} - <span className="capitalize">{t_global[language].appointmentStatus[app.status]}</span></li>
                                    ))}
                                </ul>
                            </div>
                            <div className="space-y-2">
                                 <h4 className="font-medium">{t.invoices}</h4>
                                 <ul className="list-disc list-inside">
                                    {patientInvoices.map(inv => (
                                        <li key={inv.id}>{inv.invoiceNumber} - <span className="capitalize">{t_global[language].invoiceStatus[inv.status]}</span></li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                )}
                {activeTab === 'attachments' && (
                     <div>
                        <h3 className="font-semibold text-lg mb-4">{t.attachments}</h3>
                         {patient.attachments.length > 0 ? (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {patient.attachments.map((att, i) => {
                                    const isImage = att.type.startsWith('image/');
                                    if (isImage) {
                                        return (
                                            <div key={i} className="relative group cursor-pointer" onClick={() => setPreviewingImage(att.dataUrl)}>
                                                <img src={att.dataUrl} alt={att.name} className="w-full h-32 object-cover rounded-lg shadow-md border dark:border-gray-700" />
                                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300 flex items-center justify-center rounded-lg">
                                                    <i className="fas fa-search-plus text-white text-3xl opacity-0 group-hover:opacity-100 transition-opacity"></i>
                                                </div>
                                                <p className="text-xs truncate mt-1 text-center text-gray-600 dark:text-gray-400">{att.name}</p>
                                            </div>
                                        );
                                    } else {
                                        return (
                                             <a key={i} href={att.dataUrl} target="_blank" rel="noopener noreferrer" className="block p-4 border dark:border-gray-600 rounded-lg text-center hover:bg-gray-50 dark:hover:bg-gray-700">
                                                <i className="fas fa-file-alt text-4xl text-gray-400 mb-2"></i>
                                                <p className="text-xs truncate">{att.name}</p>
                                             </a>
                                        );
                                    }
                                })}
                            </div>
                         ) : <p className="text-gray-500">{t.noAttachments}</p>}
                    </div>
                )}
            </div>
        </div>
    );
};


const Patients: React.FC<{ searchQuery: string }> = ({ searchQuery }) => {
    const { patients, setPatients } = useData();
    const { language } = useAppContext();
    const addToast = useToast();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
    const [viewingPatient, setViewingPatient] = useState<Patient | null>(null);

    const handleAddNew = () => {
        setEditingPatient(null);
        setIsModalOpen(true);
    };

    const handleEdit = (patient: Patient) => {
        setViewingPatient(null); // Close profile view if open
        setEditingPatient(patient);
        setIsModalOpen(true);
    };
    
    const handleView = (patient: Patient) => {
        setViewingPatient(patient);
    };

    const handleSavePatient = (patientToSave: Patient) => {
        if (editingPatient) {
            setPatients(prev => prev.map(p => p.id === patientToSave.id ? patientToSave : p));
        } else {
            setPatients(prev => [...prev, patientToSave]);
        }
        setIsModalOpen(false);
        setEditingPatient(null);
        // If we were viewing this patient, update the view
        if(viewingPatient?.id === patientToSave.id) {
            setViewingPatient(patientToSave);
        }
        addToast(language === 'ar' ? 'تم حفظ بيانات المريض بنجاح.' : 'Patient data saved successfully.', 'success');
    };

    const filteredPatients = useMemo(() => {
        if (!searchQuery) return patients;
        return patients.filter(p =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.phone.includes(searchQuery)
        );
    }, [patients, searchQuery]);


    const translations = {
        title: language === 'ar' ? 'إدارة المرضى' : 'Patient Management',
        addPatient: language === 'ar' ? 'إضافة مريض جديد' : 'Add New Patient',
        allPatients: language === 'ar' ? 'جميع المرضى' : 'All Patients',
        noPatients: language === 'ar' ? 'لم يتم العثور على مرضى.' : 'No patients found.',
        name: language === 'ar' ? 'الاسم' : 'Name', status: language === 'ar' ? 'الحالة' : 'Status',
        contact: language === 'ar' ? 'التواصل' : 'Contact', actions: language === 'ar' ? 'إجراءات' : 'Actions',
        view: language === 'ar' ? 'عرض الملف' : 'View Profile',
        noResults: language === 'ar' ? 'لا يوجد مرضى يطابقون بحثك.' : 'No patients match your search.',
    };

    if (viewingPatient) {
        return <PatientProfile patient={viewingPatient} onClose={() => setViewingPatient(null)} onEdit={() => handleEdit(viewingPatient)} />;
    }

    return (
        <div className="space-y-6">
             <PatientModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                patient={editingPatient}
                onSave={handleSavePatient}
            />

            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">{translations.title}</h1>
                <button onClick={handleAddNew} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg flex items-center space-x-2 rtl:space-x-reverse transition-colors">
                    <i className="fas fa-plus"></i>
                    <span>{translations.addPatient}</span>
                </button>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">{translations.allPatients}</h2>
                {filteredPatients.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                <tr>
                                    <th scope="col" className="px-6 py-3">{translations.name}</th>
                                    <th scope="col" className="px-6 py-3">{translations.contact}</th>
                                    <th scope="col" className="px-6 py-3">{translations.status}</th>
                                    <th scope="col" className="px-6 py-3 text-center">{translations.actions}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPatients.map(patient => (
                                    <tr key={patient.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                        <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">{patient.name}</td>
                                        <td className="px-6 py-4">{patient.phone}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${patient.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}`}>{patient.status}</span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <button onClick={() => handleView(patient)} className="text-blue-500 hover:underline">{translations.view}</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-10">
                        <p className="text-gray-500 dark:text-gray-400">{searchQuery ? translations.noResults : translations.noPatients}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Patients;