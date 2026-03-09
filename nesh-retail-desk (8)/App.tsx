
import React, { useState, useEffect } from 'react';
import DashboardView from './components/dashboard/DashboardView';
import InventoryView from './components/inventory/InventoryView';
import RepairsView from './components/repairs/RepairsView';
import POSView from './components/sales/POSView';
import CustomersView from './components/customers/CustomersView';
import InvoicesView from './components/invoices/InvoicesView';
import { AppProvider } from './context/AppContext';
import { Toaster } from 'react-hot-toast';
import ReturnsView from './components/inventory/ReturnsView';
import RMAView from './components/rma/RMAView';
import PurchasesView from './components/purchases/PurchasesView';
import ReportsView from './components/reports/ReportsView';
import Sidebar from './components/Sidebar';
import ProductsView from './components/products/ProductsView';
import SuppliersView from './components/suppliers/SuppliersView';
import StockCheckView from './components/stock-check/StockCheckView';
import LoginView from './components/auth/LoginView';

export type View = 'main' | 'inventory' | 'products' | 'repairs' | 'pos' | 'customers' | 'suppliers' | 'invoices' | 'returns' | 'rma' | 'purchases' | 'reports' | 'stock-check';

const App: React.FC = () => {
    const [currentView, setCurrentView] = useState<View>('main');
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const auth = localStorage.getItem('nesh_auth');
        if (auth === 'true') {
            setIsAuthenticated(true);
        }
        setIsLoading(false);
    }, []);

    const handleLogin = () => {
        localStorage.setItem('nesh_auth', 'true');
        setIsAuthenticated(true);
    };

    const handleLogout = () => {
        localStorage.removeItem('nesh_auth');
        setIsAuthenticated(false);
        setCurrentView('main');
    };

    const renderView = () => {
        switch (currentView) {
            case 'inventory':
                return <InventoryView />;
            case 'products':
                return <ProductsView />;
            case 'repairs':
                return <RepairsView />;
            case 'pos':
                return <POSView />;
            case 'customers':
                return <CustomersView />;
            case 'suppliers':
                return <SuppliersView />;
            case 'invoices':
                return <InvoicesView />;
            case 'returns':
                return <ReturnsView />;
            case 'rma':
                return <RMAView />;
            case 'purchases':
                return <PurchasesView />;
            case 'reports':
                return <ReportsView />;
            case 'stock-check':
                return <StockCheckView />;
            case 'main':
            default:
                return <DashboardView setView={setCurrentView} />;
        }
    };

    if (isLoading) {
        return <div className="h-screen flex items-center justify-center bg-slate-50 text-slate-400">Loading...</div>;
    }

    if (!isAuthenticated) {
        return <LoginView onLogin={handleLogin} />;
    }

    return (
        <AppProvider>
            <div className="h-screen flex bg-slate-50 text-slate-900 font-sans overflow-hidden">
                <Toaster 
                    position="top-center" 
                    reverseOrder={false}
                    toastOptions={{
                        style: {
                            background: '#334155',
                            color: '#fff',
                            borderRadius: '8px',
                        },
                        success: {
                            style: { background: '#064e3b' },
                            iconTheme: { primary: '#34d399', secondary: '#064e3b' }
                        },
                        error: {
                            style: { background: '#7f1d1d' },
                            iconTheme: { primary: '#f87171', secondary: '#7f1d1d' }
                        }
                    }}
                />
                <Sidebar currentView={currentView} setView={setCurrentView} onLogout={handleLogout} />
                <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 md:p-10 bg-slate-50/50">
                    <div className="max-w-7xl mx-auto animate-fade-in pb-10">
                        {/* App Top Branding */}
                        <div className="mb-8 flex justify-between items-center opacity-80 select-none">
                            <div className="flex flex-col">
                                <span className="text-xl font-black tracking-tighter text-slate-800">Techworld & Vapes</span>
                                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest leading-none">Powered by Nesh</span>
                            </div>
                            <div className="text-[10px] font-bold text-slate-300 uppercase">Retail Command Center v1.3.0</div>
                        </div>
                        {renderView()}
                    </div>
                </main>
            </div>
        </AppProvider>
    );
};

export default App;
