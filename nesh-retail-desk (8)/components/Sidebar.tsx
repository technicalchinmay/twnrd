import React, { useState, useEffect } from 'react';
import { View } from '../App';
import { useAppContext } from '../context/AppContext';
import ResetDataModal from './common/ResetDataModal';
import BackupRestoreModal from './common/BackupRestoreModal';
import toast from 'react-hot-toast';

interface SidebarProps {
    currentView: View;
    setView: (view: View) => void;
    onLogout: () => void;
}

interface NavItemProps {
    view: View;
    currentView: View;
    setView: (view: View) => void;
    icon: string;
    label: string;
}

const NavItem: React.FC<NavItemProps> = ({ view, currentView, setView, icon, label }) => {
    const isActive = view === currentView;
    const baseClasses = "flex items-center w-full px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-all duration-200 group";
    const activeClasses = "bg-indigo-50 text-indigo-700 shadow-sm border border-indigo-100";
    const inactiveClasses = "text-slate-600 hover:bg-slate-50 hover:text-slate-900";

    return (
        <button
            onClick={() => setView(view)}
            className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}
        >
            <span className={`text-lg mr-3 transition-transform group-hover:scale-110 ${isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'}`}>{icon}</span>
            <span>{label}</span>
            {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-600"></div>}
        </button>
    );
};


const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, onLogout }) => {
    const { state, dispatch } = useAppContext();
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isResetModalOpen, setIsResetModalOpen] = useState(false);
    const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);

    // AUTOMATED WEEKLY BACKUP LOGIC
    useEffect(() => {
        const checkBackup = () => {
            const now = new Date().getTime();
            const weekInMs = 7 * 24 * 60 * 60 * 1000;
            const lastBackup = state.lastBackupDate ? new Date(state.lastBackupDate).getTime() : 0;

            if (now - lastBackup > weekInMs) {
                console.log("Triggering scheduled weekly backup...");
                
                try {
                    const dataStr = JSON.stringify(state, null, 2);
                    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
                    const exportName = `auto_weekly_backup_${new Date().toISOString().split('T')[0]}.json`;
                    
                    const link = document.createElement('a');
                    link.setAttribute('href', dataUri);
                    link.setAttribute('download', exportName);
                    link.click();

                    dispatch({ type: 'UPDATE_BACKUP_DATE', payload: new Date().toISOString() });
                    toast.success("Automated Weekly Backup successfully saved.", { duration: 6000, icon: '🛡️' });
                } catch (e) {
                    console.error("Auto backup failed", e);
                }
            }
        };

        checkBackup();
        const interval = setInterval(checkBackup, 3600000); // Check every hour
        return () => clearInterval(interval);
    }, [state.lastBackupDate, dispatch]);

    const handleRefresh = () => {
        window.location.reload();
    };

    return (
        <>
            {isResetModalOpen && <ResetDataModal onClose={() => setIsResetModalOpen(false)} />}
            {isBackupModalOpen && <BackupRestoreModal onClose={() => setIsBackupModalOpen(false)} />}
            <aside className="w-72 bg-white flex-shrink-0 border-r border-slate-200 flex flex-col h-full z-20 relative">
                {/* Brand Header */}
                <div className="p-6 flex items-center flex-shrink-0 border-b border-slate-100">
                    <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-xl shadow-lg shadow-indigo-200 mr-3">
                        🏬
                    </div>
                    <div>
                        <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-tight">Techworld & Vapes</h1>
                        <p className="text-[10px] text-slate-400 lowercase tracking-tight mt-0.5 opacity-60">powered by nesh</p>
                    </div>
                </div>

                <div className="flex flex-col px-4 py-6 flex-grow overflow-y-auto scrollbar-thin">
                    <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Main Menu</p>
                    <nav className="space-y-1 mb-8">
                        <NavItem icon="🏠" label="Dashboard" view="main" currentView={currentView} setView={setView} />
                        <NavItem icon="📦" label="Inventory" view="inventory" currentView={currentView} setView={setView} />
                        <NavItem icon="📋" label="Stock Check" view="stock-check" currentView={currentView} setView={setView} />
                        <NavItem icon="🏷️" label="Products" view="products" currentView={currentView} setView={setView} />
                    </nav>

                    <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Sales & Service</p>
                    <nav className="space-y-1 mb-8">
                        <NavItem icon="💻" label="Point of Sale" view="pos" currentView={currentView} setView={setView} />
                        <NavItem icon="🔧" label="Repairs" view="repairs" currentView={currentView} setView={setView} />
                        <NavItem icon="🧾" label="Invoices" view="invoices" currentView={currentView} setView={setView} />
                        <NavItem icon="↩️" label="Returns" view="returns" currentView={currentView} setView={setView} />
                        <NavItem icon="🔄" label="RMA" view="rma" currentView={currentView} setView={setView} />
                    </nav>

                    <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Administration</p>
                    <nav className="space-y-1">
                        <NavItem icon="👥" label="Customers" view="customers" currentView={currentView} setView={setView} />
                        <NavItem icon="💸" label="Purchases" view="purchases" currentView={currentView} setView={setView} />
                        <NavItem icon="🚚" label="Suppliers" view="suppliers" currentView={currentView} setView={setView} />
                        <NavItem icon="📊" label="Reports" view="reports" currentView={currentView} setView={setView} />
                    </nav>
                </div>
                
                {/* Footer / Settings */}
                <div className="p-4 border-t border-slate-100 bg-slate-50/50">
                     <button 
                        onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                        className={`flex items-center w-full px-3 py-2 text-left text-sm font-medium rounded-lg transition-all ${isSettingsOpen ? 'bg-white shadow-sm text-slate-900 ring-1 ring-slate-200' : 'text-slate-600 hover:bg-white hover:shadow-sm'}`}
                    >
                        <span className="text-lg mr-3 text-slate-500">⚙️</span>
                        <div className="flex-1 flex justify-between items-center">
                            <span>Settings</span>
                            <span className="text-[10px] text-slate-400">{isSettingsOpen ? '▲' : '▼'}</span>
                        </div>
                    </button>
                    
                    {isSettingsOpen && (
                        <div className="mt-2 pl-1 space-y-1 animate-fade-in">
                            <button 
                                onClick={() => setIsBackupModalOpen(true)}
                                className="flex items-center w-full px-3 py-2 text-left text-xs font-medium text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"
                            >
                                <span className="text-sm mr-3">💾</span>
                                <span>Backup & Restore</span>
                            </button>
                            <button 
                                onClick={handleRefresh}
                                className="flex items-center w-full px-3 py-2 text-left text-xs font-medium text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
                            >
                                <span className="text-sm mr-3">🔄</span>
                                <span>Refresh App</span>
                            </button>
                            <button 
                                onClick={onLogout}
                                className="flex items-center w-full px-3 py-2 text-left text-xs font-medium text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
                            >
                                <span className="text-sm mr-3">🚪</span>
                                <span>Logout</span>
                            </button>
                            <button 
                                onClick={() => setIsResetModalOpen(true)}
                                className="flex items-center w-full px-3 py-2 text-left text-xs font-medium text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                            >
                                <span className="text-sm mr-3">⚠️</span>
                                <span>Reset Data</span>
                            </button>
                            <div className="pt-2 px-3 flex justify-between items-center text-[10px] text-slate-400">
                                <span>Version 1.4.0</span>
                                <span>Pro Desktop</span>
                            </div>
                        </div>
                    )}
                </div>
            </aside>
        </>
    );
};

export default Sidebar;