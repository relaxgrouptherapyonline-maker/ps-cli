import React from 'react';
import { useToasts } from '../contexts/ToastContext';
import { useAppContext } from '../contexts/AppContext';

const ToastMessage: React.FC<{ toast: import('../contexts/ToastContext').Toast; onDismiss: (id: number) => void }> = ({ toast, onDismiss }) => {
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-times-circle',
        info: 'fa-info-circle',
    };

    const colors = {
        success: 'bg-green-500',
        error: 'bg-red-500',
        info: 'bg-blue-500',
    };

    return (
        <div className={`flex items-center w-full max-w-xs p-4 mb-4 text-white ${colors[toast.type]} rounded-lg shadow-lg animate-fade-in-right`} role="alert">
            <div className={`inline-flex items-center justify-center flex-shrink-0 w-8 h-8 rounded-lg`}>
                <i className={`fas ${icons[toast.type]}`}></i>
            </div>
            <div className="ms-3 text-sm font-normal">{toast.message}</div>
            <button
                type="button"
                className="ms-auto -mx-1.5 -my-1.5 rounded-lg focus:ring-2 focus:ring-gray-300 p-1.5 hover:bg-white/20 inline-flex items-center justify-center h-8 w-8"
                onClick={() => onDismiss(toast.id)}
                aria-label="Close"
            >
                <span className="sr-only">Close</span>
                <i className="fas fa-times"></i>
            </button>
        </div>
    );
};


const ToastContainer: React.FC = () => {
    const { toasts, removeToast } = useToasts();
    const { language } = useAppContext();

    if (toasts.length === 0) {
        return null;
    }

    return (
        <div className={`fixed top-5 z-[100] ${language === 'ar' ? 'left-5' : 'right-5'}`}>
            {toasts.map(toast => (
                <ToastMessage key={toast.id} toast={toast} onDismiss={removeToast} />
            ))}
        </div>
    );
};

export default ToastContainer;
