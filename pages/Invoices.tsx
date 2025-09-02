import React, { useState, useMemo } from 'react';
import { useData } from '../contexts/DataContext';
import { useAppContext } from '../contexts/AppContext';
import { useToast } from '../contexts/ToastContext';
import { generateInvoiceSummary } from '../services/geminiService';
import type { Invoice, InvoiceItem, InvoiceStatus } from '../types';
import { translations as t_global } from '../utils/translations';

const InvoiceModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    invoice: Invoice | null;
    onSave: (invoice: Invoice) => void;
    viewMode?: boolean;
}> = ({ isOpen, onClose, invoice, onSave, viewMode = false }) => {
    const { patients } = useData();
    const { language } = useAppContext();
    const [formData, setFormData] = useState<Invoice | null>(invoice);

    React.useEffect(() => {
        if (invoice) {
            setFormData(invoice);
        } else {
            setFormData({
                id: '', invoiceNumber: `RGT-${String(Math.floor(Math.random() * 900) + 100)}`, patientId: '', patientName: '', issueDate: new Date().toISOString().split('T')[0], dueDate: '', items: [{ id: crypto.randomUUID(), description: 'Therapy Session', quantity: 1, unitPrice: 0 }],
                discount: 0, tax: 0, currency: 'EGP', status: 'unpaid'
            });
        }
    }, [invoice]);
    
    if (!isOpen || !formData) return null;
    
    const handlePatientChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const patientId = e.target.value;
        const patient = patients.find(p => p.id === patientId);
        setFormData(prev => prev ? { ...prev, patientId, patientName: patient?.name || '', discount: patient?.defaultDiscount || 0 } : null);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        // Fix: Ensure discount and tax are parsed as numbers correctly
        const isNumeric = ['discount', 'tax'].includes(name);
        setFormData(prev => prev ? { ...prev, [name]: isNumeric ? parseFloat(value) || 0 : value } : null);
    };
    
    const handleItemChange = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const newItems = formData.items.map(item => {
            if (item.id === id) {
                 const itemField = item as any;
                 itemField[name] = name === 'description' ? value : parseFloat(value) || 0;
            }
            return item;
        });
        setFormData(prev => prev ? { ...prev, items: newItems } : null);
    };
    
    const addItem = () => {
        setFormData(prev => prev ? { ...prev, items: [...prev.items, { id: crypto.randomUUID(), description: '', quantity: 1, unitPrice: 0 }] } : null);
    };

    const removeItem = (id: string) => {
        setFormData(prev => prev ? { ...prev, items: prev.items.filter(item => item.id !== id)} : null)
    }

    const handleSave = () => {
        if (formData.patientId && formData.items.length > 0) {
            onSave({ ...formData, id: formData.id || crypto.randomUUID() });
        }
    };

    const subtotal = formData.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
    const discountAmount = subtotal * (formData.discount / 100);
    const taxAmount = (subtotal - discountAmount) * (formData.tax / 100);
    const finalTotal = subtotal - discountAmount + taxAmount;
    
    const t = {
        // View Mode
        invoiceTitle: language === 'ar' ? 'فاتورة' : 'INVOICE',
        billTo: language === 'ar' ? 'مستحقة لـ' : 'BILL TO',
        invoiceNo: language === 'ar' ? 'رقم الفاتورة:' : 'Invoice #:',
        issueDate: language === 'ar' ? 'تاريخ الإصدار:' : 'Issue Date:',
        dueDate: language === 'ar' ? 'تاريخ الاستحقاق:' : 'Due Date:',
        description: language === 'ar' ? 'الوصف' : 'Description',
        qty: language === 'ar' ? 'الكمية' : 'Qty',
        unitPrice: language === 'ar' ? 'سعر الوحدة' : 'Unit Price',
        total: language === 'ar' ? 'الإجمالي' : 'Total',
        subtotal: language === 'ar' ? 'المجموع الفرعي:' : 'Subtotal:',
        discount: language === 'ar' ? `الخصم (${formData.discount}%):` : `Discount (${formData.discount}%):`,
        tax: language === 'ar' ? `الضريبة (${formData.tax}%):` : `Tax (${formData.tax}%):`,
        grandTotal: language === 'ar' ? 'المجموع الكلي:' : 'Total:',
        print: language === 'ar' ? 'طباعة' : 'Print',
        close: language === 'ar' ? 'إغلاق' : 'Close',
        // Edit Mode
        modalTitleEdit: language === 'ar' ? `فاتورة رقم #${formData.invoiceNumber}` : `Invoice #${formData.invoiceNumber}`,
        modalTitleCreate: language === 'ar' ? 'إنشاء فاتورة جديدة' : 'Create New Invoice',
        selectPatient: language === 'ar' ? 'اختر المريض' : 'Select Patient',
        itemDescription: language === 'ar' ? 'الوصف' : 'Description',
        itemQty: language === 'ar' ? 'الكمية' : 'Qty',
        itemPrice: language === 'ar' ? 'السعر' : 'Price',
        addItem: language === 'ar' ? '+ إضافة بند' : '+ Add Item',
        discountPlaceholder: language === 'ar' ? 'الخصم %' : 'Discount %',
        taxPlaceholder: language === 'ar' ? 'الضريبة %' : 'Tax %',
        cancel: language === 'ar' ? 'إلغاء' : 'Cancel',
        save: language === 'ar' ? 'حفظ' : 'Save',
    };

    // VIEW MODE
    if(viewMode) {
         return (
             <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4 print:p-0 print:bg-white">
                 <div className="flex flex-col max-h-[90vh] w-full max-w-4xl">
                    <div id="invoice-printable" className="bg-white dark:bg-gray-800 rounded-lg shadow-xl overflow-y-auto print:max-h-full print:shadow-none print:rounded-none">
                        <div className="p-8">
                            {/* Header */}
                            <div className="flex justify-between items-start mb-8">
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Relax Group Therapy</h1>
                                    <p className="text-gray-500 dark:text-gray-400">123 Health St, Wellness City</p>
                                </div>
                                <h2 className="text-4xl font-light text-gray-500 dark:text-gray-400">{t.invoiceTitle}</h2>
                            </div>
                            {/* Bill To */}
                            <div className="flex justify-between mb-8">
                                <div>
                                    <h3 className="font-semibold text-gray-700 dark:text-gray-300">{t.billTo}</h3>
                                    <p>{formData.patientName}</p>
                                </div>
                                <div className="text-right rtl:text-left">
                                    <p><strong>{t.invoiceNo}</strong> {formData.invoiceNumber}</p>
                                    <p><strong>{t.issueDate}</strong> {new Date(formData.issueDate).toLocaleDateString(language)}</p>
                                    <p><strong>{t.dueDate}</strong> {formData.dueDate ? new Date(formData.dueDate).toLocaleDateString(language) : 'N/A'}</p>
                                </div>
                            </div>
                            {/* Items Table */}
                            <table className="w-full mb-8">
                                <thead>
                                    <tr className="bg-gray-100 dark:bg-gray-700">
                                        <th className="p-2 text-left rtl:text-right">{t.description}</th><th className="p-2 text-center">{t.qty}</th><th className="p-2 text-right rtl:text-left">{t.unitPrice}</th><th className="p-2 text-right rtl:text-left">{t.total}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {formData.items.map(item => (
                                        <tr key={item.id} className="border-b dark:border-gray-600">
                                            <td className="p-2">{item.description}</td><td className="p-2 text-center">{item.quantity}</td><td className="p-2 text-right rtl:text-left">{item.unitPrice.toFixed(2)}</td><td className="p-2 text-right rtl:text-left">{(item.quantity * item.unitPrice).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {/* Totals */}
                            <div className="flex justify-end">
                                <div className="w-full max-w-xs space-y-2">
                                    <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">{t.subtotal}</span><span>{subtotal.toFixed(2)}</span></div>
                                    <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">{t.discount}</span><span>-{discountAmount.toFixed(2)}</span></div>
                                    <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">{t.tax}</span><span>+{taxAmount.toFixed(2)}</span></div>
                                    <div className="flex justify-between text-xl font-bold border-t dark:border-gray-600 pt-2 mt-2"><span className="text-gray-800 dark:text-gray-100">{t.grandTotal}</span><span>{finalTotal.toFixed(2)} {formData.currency}</span></div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="p-4 bg-gray-50 dark:bg-gray-900/80 flex justify-end space-x-2 print:hidden rounded-b-lg">
                        <button onClick={() => window.print()} className="px-4 py-2 rounded bg-green-500 text-white hover:bg-green-600">{t.print}</button>
                        <button onClick={onClose} className="px-4 py-2 rounded bg-gray-200 dark:bg-gray-600">{t.close}</button>
                    </div>
                </div>
            </div>
        );
    }

    // EDIT/CREATE MODE
    return (
         <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b dark:border-gray-700">
                    <h2 className="text-xl font-bold">{invoice ? t.modalTitleEdit : t.modalTitleCreate}</h2>
                </div>
                <div className="p-6 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <select name="patientId" value={formData.patientId} onChange={handlePatientChange} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600">
                            <option value="">{t.selectPatient}</option>
                            {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                        <input type="date" name="issueDate" value={new Date(formData.issueDate).toISOString().split('T')[0]} onChange={handleChange} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                        <input type="date" name="dueDate" value={formData.dueDate ? new Date(formData.dueDate).toISOString().split('T')[0] : ''} onChange={handleChange} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                    </div>
                    <div className="space-y-2">
                        {formData.items.map((item) => (
                             <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
                                <input name="description" value={item.description} onChange={e => handleItemChange(item.id, e)} placeholder={t.itemDescription} className="col-span-6 p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                                <input name="quantity" type="number" value={item.quantity} onChange={e => handleItemChange(item.id, e)} placeholder={t.itemQty} className="col-span-2 p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                                <input name="unitPrice" type="number" value={item.unitPrice} onChange={e => handleItemChange(item.id, e)} placeholder={t.itemPrice} className="col-span-3 p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                                <button onClick={() => removeItem(item.id)} className="col-span-1 text-red-500 hover:text-red-700"><i className="fas fa-trash"></i></button>
                            </div>
                        ))}
                        <button onClick={addItem} className="text-sm text-blue-500">{t.addItem}</button>
                    </div>
                     <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-t pt-4 dark:border-gray-700">
                        <input name="discount" type="number" value={formData.discount} onChange={handleChange} placeholder={t.discountPlaceholder} className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                        <input name="tax" type="number" value={formData.tax} onChange={handleChange} placeholder={t.taxPlaceholder} className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                        <select name="currency" value={formData.currency} onChange={handleChange} className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600">
                            <option value="EGP">EGP</option>
                            <option value="USD">USD</option>
                        </select>
                         <select name="status" value={formData.status} onChange={handleChange} className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600">
                            {(Object.keys(t_global[language].invoiceStatus) as InvoiceStatus[]).map(s => (
                               <option key={s} value={s}>{t_global[language].invoiceStatus[s]}</option>
                            ))}
                        </select>
                    </div>
                    <div className="text-right font-bold text-2xl">{t.total}: {finalTotal.toFixed(2)} {formData.currency}</div>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-700/50 flex justify-end space-x-2">
                    <button onClick={onClose} className="px-4 py-2 rounded bg-gray-200 dark:bg-gray-600">{t.cancel}</button>
                    <button onClick={handleSave} className="px-4 py-2 rounded bg-blue-500 text-white hover:bg-blue-600">{t.save}</button>
                </div>
            </div>
        </div>
    );
};


const Invoices: React.FC<{ searchQuery: string }> = ({ searchQuery }) => {
    const { invoices, setInvoices } = useData();
    const { language } = useAppContext();
    const addToast = useToast();
    const [loadingAI, setLoadingAI] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
    const [isViewMode, setIsViewMode] = useState(false);

    const handleGenerateSummary = async (invoice: Invoice) => {
        setLoadingAI(invoice.id);
        const summary = await generateInvoiceSummary(invoice, language);
        setInvoices(prev => prev.map(inv => inv.id === invoice.id ? { ...inv, summaryAI: summary } : inv));
        setLoadingAI(null);
    };
    
    const handleAddNew = () => {
        setSelectedInvoice(null);
        setIsViewMode(false);
        setIsModalOpen(true);
    };
    
    const handleView = (invoice: Invoice) => {
        setSelectedInvoice(invoice);
        setIsViewMode(true);
        setIsModalOpen(true);
    };

    const handleSaveInvoice = (invoiceToSave: Invoice) => {
        if (selectedInvoice || invoices.some(i => i.id === invoiceToSave.id)) {
            setInvoices(prev => prev.map(i => i.id === invoiceToSave.id ? invoiceToSave : i));
        } else {
            setInvoices(prev => [...prev, invoiceToSave]);
        }
        setIsModalOpen(false);
        addToast(language === 'ar' ? 'تم حفظ الفاتورة بنجاح.' : 'Invoice saved successfully.', 'success');
    };

    const filteredInvoices = useMemo(() => {
        if (!searchQuery) return invoices;
        return invoices.filter(inv =>
            inv.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [invoices, searchQuery]);
    
    const translations = {
        title: language === 'ar' ? 'إدارة الفواتير' : 'Invoice Management',
        createInvoice: language === 'ar' ? 'إنشاء فاتورة جديدة' : 'Create New Invoice',
        allInvoices: language === 'ar' ? 'جميع الفواتير' : 'All Invoices',
        noInvoices: language === 'ar' ? 'لا توجد فواتير.' : 'No invoices found.',
        invoiceNo: language === 'ar' ? 'رقم الفاتورة' : 'Invoice #', patient: language === 'ar' ? 'المريض' : 'Patient',
        date: language === 'ar' ? 'التاريخ' : 'Date', total: language === 'ar' ? 'الإجمالي' : 'Total',
        status: language === 'ar' ? 'الحالة' : 'Status', actions: language === 'ar' ? 'إجراءات' : 'Actions',
        view: language === 'ar' ? 'عرض' : 'View',
        noResults: language === 'ar' ? 'لا توجد فواتير تطابق بحثك.' : 'No invoices match your search.',
    };
    
    const getStatusClass = (status: string) => {
        switch (status) {
            case 'paid': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
            case 'unpaid': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
            case 'overdue': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200';
        }
    };

    return (
        <div className="space-y-6">
            <style>{`
                @media print {
                    body * { visibility: hidden; }
                    #invoice-printable, #invoice-printable * { visibility: visible; }
                    #invoice-printable { position: absolute; left: 0; top: 0; width: 100%; }
                }
            `}</style>
            <InvoiceModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                invoice={selectedInvoice}
                onSave={handleSaveInvoice}
                viewMode={isViewMode}
            />
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">{translations.title}</h1>
                <button onClick={handleAddNew} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg flex items-center space-x-2 rtl:space-x-reverse transition-colors">
                    <i className="fas fa-plus"></i>
                    <span>{translations.createInvoice}</span>
                </button>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">{translations.allInvoices}</h2>
                {filteredInvoices.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                             <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                <tr>
                                    <th scope="col" className="px-6 py-3">{translations.invoiceNo}</th>
                                    <th scope="col" className="px-6 py-3">{translations.patient}</th>
                                    <th scope="col" className="px-6 py-3">{translations.date}</th>
                                    <th scope="col" className="px-6 py-3">{translations.total}</th>
                                    <th scope="col" className="px-6 py-3">{translations.status}</th>
                                    <th scope="col" className="px-6 py-3 text-center">{translations.actions}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredInvoices.map(invoice => {
                                    const subtotal = invoice.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
                                    const discountAmount = subtotal * (invoice.discount / 100);
                                    const taxAmount = (subtotal - discountAmount) * (invoice.tax / 100);
                                    const finalTotal = subtotal - discountAmount + taxAmount;
                                    return (
                                    <tr key={invoice.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                        <td className="px-6 py-4 font-medium text-gray-900 dark:text-white" >{invoice.invoiceNumber}</td>
                                        <td className="px-6 py-4">{invoice.patientName}</td>
                                        <td className="px-6 py-4">{new Date(invoice.issueDate).toLocaleDateString(language)}</td>
                                        <td className="px-6 py-4">{finalTotal.toFixed(2)} {invoice.currency}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${getStatusClass(invoice.status)}`}>{t_global[language].invoiceStatus[invoice.status]}</span>
                                        </td>
                                        <td className="px-6 py-4 text-center space-x-2 rtl:space-x-reverse">
                                            <button onClick={() => handleView(invoice)} className="text-blue-500 hover:underline">{translations.view}</button>
                                            <button 
                                                onClick={() => handleGenerateSummary(invoice)}
                                                disabled={!!loadingAI}
                                                className="text-purple-500 hover:underline disabled:text-gray-400 disabled:cursor-wait"
                                            >
                                                {loadingAI === invoice.id ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-brain"></i>}
                                            </button>
                                        </td>
                                    </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-10">
                         <p className="text-gray-500 dark:text-gray-400">{searchQuery ? translations.noResults : translations.noInvoices}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Invoices;