
import React, { useState } from 'react';
import Modal from './Modal';
import { useAppContext } from '../../context/AppContext';

interface ResetDataModalProps {
    onClose: () => void;
}

const STORAGE_KEY = 'nesh-retail-desk-live-v1';

const ResetDataModal: React.FC<ResetDataModalProps> = ({ onClose }) => {
    const { dispatch } = useAppContext();
    const [step, setStep] = useState<'password' | 'confirm' | 'final'>('password');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handlePasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Updated password as requested
        if (password === 'tvnrd@123') {
            setStep('confirm');
            setError('');
        } else {
            setError('Incorrect password');
        }
    };

    const handleReset = () => {
        try {
            localStorage.removeItem(STORAGE_KEY);
            dispatch({ type: 'RESET_STATE' });
            
            // Reload the app to clear memory state
            window.location.reload();
        } catch (e) {
            console.error("Reset failed", e);
            alert("Failed to clear data.");
        }
    };

    return (
        <Modal title="Reset System Data" onClose={onClose} size="md">
            {step === 'password' && (
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 mb-4">
                        <p className="text-sm text-slate-600">Enter administrator password to unlock reset utility.</p>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Admin Password</label>
                        <input 
                            type="password" 
                            value={password} 
                            onChange={(e) => setPassword(e.target.value)} 
                            className="form-input" 
                            placeholder="Type password..."
                            autoFocus
                        />
                        {error && <p className="text-red-500 text-xs mt-2 font-bold uppercase">⚠️ {error}</p>}
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
                        <button type="submit" className="btn btn-primary">Unlock</button>
                    </div>
                </form>
            )}

            {step === 'confirm' && (
                <div className="space-y-6">
                    <div className="p-5 bg-amber-50 text-amber-900 border border-amber-200 rounded-xl shadow-inner">
                        <h3 className="font-black flex items-center gap-2 text-lg uppercase tracking-tight">⚠️ System Wipe</h3>
                        <p className="text-sm mt-2 leading-relaxed font-medium">This will permanently delete all records, settings, and stock data from this device.</p>
                    </div>
                    <div className="flex justify-end gap-3">
                        <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
                        <button onClick={() => setStep('final')} className="btn btn-danger">Confirm Intent</button>
                    </div>
                </div>
            )}

            {step === 'final' && (
                <div className="space-y-6">
                    <div className="p-5 bg-red-50 text-red-900 border border-red-200 rounded-xl">
                        <h3 className="font-black text-red-700 text-lg flex items-center gap-2 uppercase tracking-tight">🛑 Critical Action</h3>
                        <p className="text-sm mt-2 font-bold">Wipe database now?</p>
                    </div>
                    <div className="flex flex-col gap-3">
                        <button onClick={handleReset} className="btn btn-danger w-full py-4 text-lg font-black uppercase">Yes, Delete Everything</button>
                        <button type="button" onClick={onClose} className="btn btn-secondary w-full">Nevermind, Stop</button>
                    </div>
                </div>
            )}
        </Modal>
    );
};

export default ResetDataModal;
