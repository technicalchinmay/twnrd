
import React, { useState, useEffect } from 'react';
import ActionButton from '../common/ActionButton';
import { View } from '../../App';
import QuickSaleModal from '../sales/QuickSaleModal';

interface DashboardViewProps {
    setView: (view: View) => void;
}

const DashboardView: React.FC<DashboardViewProps> = ({ setView }) => {
    const [isQuickSaleOpen, setIsQuickSaleOpen] = useState(false);
    const [greeting, setGreeting] = useState('');

    useEffect(() => {
        const updateGreeting = () => {
            const hour = new Date().getHours();
            if (hour < 12) setGreeting('Good Morning');
            else if (hour < 18) setGreeting('Good Afternoon');
            else setGreeting('Good Evening');
        };

        updateGreeting();
        // Check every minute to ensure greeting stays accurate
        const interval = setInterval(updateGreeting, 60000);
        return () => clearInterval(interval);
    }, []);

    return (
        <>
            {isQuickSaleOpen && <QuickSaleModal onClose={() => setIsQuickSaleOpen(false)} />}
            <div className="space-y-8">
                {/* Hero Banner */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 shadow-xl text-white p-8 md:p-12">
                    <div className="relative z-10">
                        <div className="flex flex-col md:flex-row justify-between items-end md:items-center">
                            <div>
                                <h1 className="text-5xl md:text-7xl font-black mb-2 tracking-tight">HI</h1>
                                <p className="text-indigo-100 text-lg md:text-xl font-medium max-w-2xl">
                                    {greeting}! Welcome to your retail command center.
                                </p>
                            </div>
                            <div className="hidden md:block opacity-20 transform rotate-12 translate-y-4">
                                <span className="text-9xl">🛍️</span>
                            </div>
                        </div>
                    </div>
                    {/* Decorative Circles */}
                    <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-white opacity-10 blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-indigo-400 opacity-20 blur-3xl"></div>
                </div>

                {/* Mobile Inventory Section */}
                <section>
                    <div className="flex items-center mb-6">
                        <div className="w-2 h-8 bg-indigo-500 rounded-full mr-3"></div>
                        <h2 className="text-xl font-bold text-slate-800">Inventory Actions</h2>
                        <div className="ml-auto h-px bg-slate-200 flex-grow ml-6"></div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                        <ActionButton icon="📥" title="Stock In" subtitle="Add New Items" onClick={() => setView('inventory')} color="blue" />
                        <ActionButton icon="⚡️" title="Quick Sale" subtitle="Fast Checkout" onClick={() => setIsQuickSaleOpen(true)} color="indigo" />
                        <ActionButton icon="💻" title="POS" subtitle="Full Register" onClick={() => setView('pos')} color="violet" />
                        <ActionButton icon="🔍" title="Search" subtitle="Find Mobile" onClick={() => setView('inventory')} />
                        <ActionButton icon="📤" title="Stock Out" subtitle="Adjustments" onClick={() => setView('inventory')} />
                        <ActionButton icon="🔌" title="Accessories" subtitle="Manage Stock" onClick={() => setView('inventory')} />
                    </div>
                </section>

                {/* Sales & Finance Section */}
                <section>
                     <div className="flex items-center mb-6">
                        <div className="w-2 h-8 bg-emerald-500 rounded-full mr-3"></div>
                        <h2 className="text-xl font-bold text-slate-800">Sales & Finance</h2>
                        <div className="ml-auto h-px bg-slate-200 flex-grow ml-6"></div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                         <ActionButton icon="🧾" title="Invoices" subtitle="View History" onClick={() => setView('invoices')} color="emerald" />
                         <ActionButton icon="💸" title="Purchase" subtitle="Buy Device" onClick={() => setView('purchases')} color="teal" />
                         <ActionButton icon="↩️" title="Returns" subtitle="Process Refund" onClick={() => setView('returns')} />
                         <ActionButton icon="🔄" title="Exchange" subtitle="Bulk Part" onClick={() => setView('returns')} />
                    </div>
                </section>

                {/* Services & Admin Section */}
                <section>
                     <div className="flex items-center mb-6">
                        <div className="w-2 h-8 bg-amber-500 rounded-full mr-3"></div>
                        <h2 className="text-xl font-bold text-slate-800">Services & Admin</h2>
                        <div className="ml-auto h-px bg-slate-200 flex-grow ml-6"></div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                        <ActionButton icon="🔧" title="Repairs" subtitle="Manage Tickets" onClick={() => setView('repairs')} color="amber" />
                        <ActionButton icon="📦" title="RMA" subtitle="Supplier Returns" onClick={() => setView('rma')} />
                        <ActionButton icon="👥" title="Customers" subtitle="Database" onClick={() => setView('customers')} />
                        <ActionButton icon="🚚" title="Suppliers" subtitle="Manage Vendors" onClick={() => setView('suppliers')} />
                        <ActionButton icon="📊" title="Reports" subtitle="Analytics" onClick={() => setView('reports')} />
                    </div>
                </section>
            </div>
        </>
    );
};

export default DashboardView;
