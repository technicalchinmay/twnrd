
import React from 'react';

interface CardProps {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    change?: string;
    changeType?: 'positive' | 'negative';
}

const Card: React.FC<CardProps> = ({ title, value, icon, change, changeType }) => {
    const changeColor = changeType === 'positive' ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50';
    const changeIcon = changeType === 'positive' ? '↑' : '↓';

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between transition-all hover:shadow-md">
            <div>
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">{title}</p>
                <p className="text-3xl font-bold text-slate-900">{value}</p>
                {change && (
                    <div className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold mt-2 ${changeColor}`}>
                        <span className="mr-1">{changeIcon}</span>
                        {change} vs last month
                    </div>
                )}
            </div>
            <div className="text-3xl bg-slate-50 p-3 rounded-xl text-indigo-600 shadow-sm">
                {icon}
            </div>
        </div>
    );
};

export default Card;
