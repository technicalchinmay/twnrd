
import React from 'react';

interface ModalProps {
    title: string;
    onClose: () => void;
    children: React.ReactNode;
    size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl' | '7xl' | 'full';
}

const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '3xl': 'max-w-3xl',
    '4xl': 'max-w-4xl',
    '5xl': 'max-w-5xl',
    '6xl': 'max-w-6xl',
    '7xl': 'max-w-7xl',
    full: 'max-w-full mx-4',
};


const Modal: React.FC<ModalProps> = ({ title, onClose, children, size = 'lg' }) => {
    return (
        <div className="fixed inset-0 z-50 flex justify-center items-start p-4 sm:p-6" onClick={onClose}>
            {/* Backdrop with Blur */}
            <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" aria-hidden="true"></div>
            
            {/* Modal Content */}
            {/* Added my-auto to safely center vertically when space permits, but allow top alignment when overflowing */}
            {/* Adjusted max-h to be explicitly calculated based on padding to prevent cutoff */}
            <div 
                className={`bg-white rounded-2xl shadow-2xl w-full ${sizeClasses[size]} flex flex-col max-h-[calc(100vh-3rem)] h-auto relative z-10 animate-fade-in border border-slate-100 ring-1 ring-black/5 my-auto`} 
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-white rounded-t-2xl flex-shrink-0">
                    <h2 className="text-xl font-bold text-slate-800 tracking-tight">{title}</h2>
                    <button 
                        onClick={onClose} 
                        className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-2 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                
                {/* Body - Scroll container */}
                <div className="p-6 overflow-y-auto overscroll-contain custom-scrollbar bg-slate-50/30 rounded-b-2xl">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default Modal;
