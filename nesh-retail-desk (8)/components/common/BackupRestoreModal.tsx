import React, { useState } from 'react';
import Modal from './Modal';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

interface BackupRestoreModalProps {
    onClose: () => void;
}

const BackupRestoreModal: React.FC<BackupRestoreModalProps> = ({ onClose }) => {
    const { state, dispatch } = useAppContext();
    const [isRestoring, setIsRestoring] = useState(false);
    const [password, setPassword] = useState('');

    const handleExport = () => {
        try {
            const dataStr = JSON.stringify(state, null, 2);
            const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
            
            const exportFileDefaultName = `techworld_backup_${new Date().toISOString().split('T')[0]}.json`;
            
            const linkElement = document.createElement('a');
            linkElement.setAttribute('href', dataUri);
            linkElement.setAttribute('download', exportFileDefaultName);
            linkElement.click();
            
            toast.success("Backup file generated and downloaded.");
        } catch (error) {
            toast.error("Failed to generate backup.");
            console.error(error);
        }
    };

    const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Security Check
        if (password !== 'tvnrd@123') {
            toast.error("Access Denied: Admin password required to restore.");
            event.target.value = '';
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const content = e.target?.result as string;
                const importedState = JSON.parse(content);

                // Basic validation of schema
                if (!importedState.inventory || !importedState.invoices || !importedState.catalogs) {
                    throw new Error("Invalid backup file format.");
                }

                if (window.confirm("CRITICAL: This will overwrite ALL current data with the backup. Are you absolutely sure?")) {
                    dispatch({ type: 'SET_STATE', payload: importedState });
                    toast.success("Database restored successfully!");
                    setTimeout(() => window.location.reload(), 1000);
                }
            } catch (error) {
                toast.error("Restore failed: Invalid or corrupted file.");
                console.error(error);
            }
        };
        reader.readAsText(file);
    };

    return (
        <Modal title="Database Backup & Restore" onClose={onClose} size="md">
            <div className="space-y-6">
                <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
                    <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-tight flex items-center gap-2">
                        <span>💾</span> Create Manual Backup
                    </h3>
                    <p className="text-xs text-indigo-700 mt-1 leading-relaxed">
                        Download a copy of your entire database including stock, sales, and customers. Keep this file safe on a USB drive or cloud storage.
                    </p>
                    <button 
                        onClick={handleExport}
                        className="btn btn-primary w-full mt-4 !bg-indigo-600"
                    >
                        Download Backup (.json)
                    </button>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight flex items-center gap-2">
                        <span>📤</span> Restore from File
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        To restore data, enter the admin password first. This will replace all current data.
                    </p>
                    
                    <div className="mt-4 space-y-3">
                        <input 
                            type="password" 
                            placeholder="Enter Admin Password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="form-input text-sm"
                        />
                        
                        <div className="relative">
                            <input 
                                type="file" 
                                accept=".json"
                                onChange={handleImport}
                                disabled={password !== 'tvnrd@123'}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                            />
                            <div className={`btn btn-secondary w-full border-dashed border-2 flex items-center justify-center gap-2 ${password !== 'tvnrd@123' ? 'opacity-50' : 'hover:bg-slate-100'}`}>
                                <span>📁</span> {password === 'tvnrd@123' ? 'Select Backup File' : 'Unlock to Restore'}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="text-center">
                    <button onClick={onClose} className="text-xs font-bold text-slate-400 hover:text-slate-600 uppercase tracking-widest">
                        Close Utility
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default BackupRestoreModal;