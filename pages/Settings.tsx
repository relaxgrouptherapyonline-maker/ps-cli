import React, { useState, useRef, useCallback } from 'react';
import { useAppContext } from '../contexts/AppContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';

const Settings: React.FC = () => {
    const { language, pin, setPin } = useAppContext();
    const { backupData, restoreData } = useData();
    const addToast = useToast();
    const [newPin, setNewPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [gdriveEmail, setGdriveEmail] = useState('');
    const [isConnected, setIsConnected] = useState(false);
    const [syncMessage, setSyncMessage] = useState('');


    const handleSetPin = () => {
        if (newPin.length !== 4) {
            addToast(language === 'ar' ? 'يجب أن يكون الرقم السري مكونًا من 4 أرقام.' : 'PIN must be 4 digits.', 'error');
            return;
        }
        if (newPin !== confirmPin) {
            addToast(language === 'ar' ? 'الرقمان السريان غير متطابقين.' : 'PINs do not match.', 'error');
            return;
        }
        setPin(newPin);
        addToast(language === 'ar' ? 'تم تحديث الرقم السري بنجاح.' : 'PIN updated successfully.', 'success');
        setNewPin('');
        setConfirmPin('');
    };

    const handleRemovePin = () => {
        setPin('');
        addToast(language === 'ar' ? 'تمت إزالة الرقم السري.' : 'PIN has been removed.', 'info');
    };

    const handleExportData = useCallback(() => {
        const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(backupData())}`;
        const link = document.createElement("a");
        link.href = jsonString;
        link.download = `relax-group-backup-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
    }, [backupData]);

    const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const text = e.target?.result;
                    if (typeof text === 'string') {
                        restoreData(text);
                        addToast(language === 'ar' ? 'تم استيراد البيانات بنجاح!' : 'Data imported successfully!', 'success');
                    }
                } catch (error) {
                    console.error("Failed to import data:", error);
                    addToast(language === 'ar' ? 'فشل استيراد البيانات. يرجى التحقق من الملف.' : 'Failed to import data. Please check the file.', 'error');
                }
            };
            reader.readAsText(file);
        }
        if(fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleConnectDrive = () => {
        if (gdriveEmail && gdriveEmail.includes('@')) {
            setIsConnected(true);
            setSyncMessage(language === 'ar' ? `تم الربط بنجاح مع ${gdriveEmail}` : `Successfully connected to ${gdriveEmail}`);
        }
    }

    const handleSync = (action: 'backup' | 'restore') => {
        const message = action === 'backup' 
            ? (language === 'ar' ? 'تم النسخ الاحتياطي للبيانات بنجاح إلى السحابة.' : 'Data successfully backed up to the cloud.')
            : (language === 'ar' ? 'تم استعادة البيانات بنجاح من السحابة.' : 'Data successfully restored from the cloud.');
        
        // This is a simulation. In a real app, you would make API calls here.
        addToast(`${message} (Simulation)`, 'info');
    }

    const translations = {
        title: language === 'ar' ? 'الإعدادات' : 'Settings',
        security: language === 'ar' ? 'الأمان' : 'Security',
        appPin: language === 'ar' ? 'الرقم السري للتطبيق' : 'Application PIN',
        newPin: language === 'ar' ? 'الرقم السري الجديد (4 أرقام)' : 'New PIN (4 digits)',
        confirmPin: language === 'ar' ? 'تأكيد الرقم السري الجديد' : 'Confirm New PIN',
        setPin: language === 'ar' ? 'تعيين الرقم السري' : 'Set PIN', removePin: language === 'ar' ? 'إزالة الرقم السري' : 'Remove PIN',
        dataManagement: language === 'ar' ? 'إدارة البيانات' : 'Data Management',
        backupRestore: language === 'ar' ? 'النسخ الاحتياطي المحلي' : 'Local Backup & Restore',
        exportData: language === 'ar' ? 'تصدير البيانات' : 'Export Data', importData: language === 'ar' ? 'استيراد البيانات' : 'Import Data',
        gdriveSync: language === 'ar' ? 'المزامنة مع Google Drive' : 'Google Drive Sync',
        gdriveEmail: language === 'ar' ? 'بريد Google الإلكتروني' : 'Google Email',
        connect: language === 'ar' ? 'ربط الحساب' : 'Connect', disconnect: language === 'ar' ? 'قطع الاتصال' : 'Disconnect',
        backupNow: language === 'ar' ? 'النسخ الاحتياطي الآن' : 'Backup Now', restore: language === 'ar' ? 'استعادة' : 'Restore',
    };

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">{translations.title}</h1>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">{translations.security}</h2>
                <div className="space-y-4">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <input type="password" value={newPin} onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder={translations.newPin} className="p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/>
                         <input type="password" value={confirmPin} onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder={translations.confirmPin} className="p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/>
                    </div>
                    <div className="flex items-center space-x-2 rtl:space-x-reverse">
                        <button onClick={handleSetPin} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg">{translations.setPin}</button>
                        {pin && <button onClick={handleRemovePin} className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg">{translations.removePin}</button>}
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">{translations.dataManagement}</h2>
                <div className="space-y-4">
                    <h3 className="font-medium text-gray-700 dark:text-gray-300">{translations.backupRestore}</h3>
                     <div className="flex items-center space-x-2 rtl:space-x-reverse">
                         <button onClick={handleExportData} className="bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-bold py-2 px-4 rounded-lg">{translations.exportData}</button>
                         <input type="file" ref={fileInputRef} onChange={handleImportData} accept=".json" className="hidden" id="import-file" />
                         <label htmlFor="import-file" className="cursor-pointer bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-bold py-2 px-4 rounded-lg">{translations.importData}</label>
                     </div>
                </div>
                 <div className="space-y-4 mt-6 border-t dark:border-gray-700 pt-6">
                    <h3 className="font-medium text-gray-700 dark:text-gray-300">{translations.gdriveSync}</h3>
                    {!isConnected ? (
                        <div className="flex items-center space-x-2 rtl:space-x-reverse">
                             <input type="email" value={gdriveEmail} onChange={(e) => setGdriveEmail(e.target.value)} placeholder={translations.gdriveEmail} className="p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600 flex-grow"/>
                             <button onClick={handleConnectDrive} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg">{translations.connect}</button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <p className="text-green-600 dark:text-green-400">{syncMessage || (language === 'ar' ? `متصل بـ ${gdriveEmail}` : `Connected as ${gdriveEmail}`)}</p>
                             <div className="flex items-center space-x-2 rtl:space-x-reverse">
                                 <button onClick={() => handleSync('backup')} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg">{translations.backupNow}</button>
                                 <button onClick={() => handleSync('restore')} className="bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-bold py-2 px-4 rounded-lg">{translations.restore}</button>
                                 <button onClick={() => setIsConnected(false)} className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg">{translations.disconnect}</button>
                             </div>
                        </div>
                    )}
                 </div>
            </div>
        </div>
    );
};

export default Settings;