
import React from 'react';

interface ActionButtonProps {
    icon: React.ReactNode;
    title: string;
    subtitle?: string;
    onClick: () => void;
    className?: string;
    color?: 'blue' | 'indigo' | 'violet' | 'emerald' | 'teal' | 'amber' | 'default';
}

const ActionButton: React.FC<ActionButtonProps> = ({ icon, title, subtitle, onClick, className = '', color = 'default' }) => {
    
    const getColorStyles = (c: string) => {
        switch(c) {
            case 'blue': return 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white';
            case 'indigo': return 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white';
            case 'violet': return 'bg-violet-50 text-violet-600 group-hover:bg-violet-600 group-hover:text-white';
            case 'emerald': return 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white';
            case 'teal': return 'bg-teal-50 text-teal-600 group-hover:bg-teal-600 group-hover:text-white';
            case 'amber': return 'bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white';
            default: return 'bg-slate-50 text-slate-600 group-hover:bg-slate-600 group-hover:text-white';
        }
    };

    return (
        <button
            onClick={onClick}
            className={`group flex flex-col items-center justify-center p-5 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md hover:border-transparent transition-all duration-200 hover:-translate-y-1 h-full ${className}`}
        >
            <div className={`flex-shrink-0 w-14 h-14 flex items-center justify-center text-3xl rounded-2xl transition-all duration-300 mb-4 shadow-inner ${getColorStyles(color)}`}>
                {icon}
            </div>
            <div className="text-center">
                <p className="font-bold text-slate-800 leading-tight text-sm mb-1">{title}</p>
                {subtitle && <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wide">{subtitle}</p>}
            </div>
        </button>
    );
};

export default ActionButton;
