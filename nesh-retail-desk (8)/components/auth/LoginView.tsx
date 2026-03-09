
import React, { useState } from 'react';

interface LoginViewProps {
    onLogin: () => void;
}

const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === 'admin') {
            onLogin();
        } else {
            setError('Incorrect password');
            setPassword('');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-100">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white text-3xl shadow-lg shadow-indigo-200 mx-auto mb-4">
                        🏬
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Techworld & Vapes</h1>
                    <p className="text-[10px] text-slate-300 mt-1 uppercase tracking-widest font-semibold">Powered by Nesh</p>
                    <p className="text-slate-500 mt-4 font-medium text-sm">Management System Login</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Password</label>
                        <div className="relative">
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                                className="form-input text-lg py-3 pl-4 pr-10"
                                placeholder="Enter admin password"
                                autoFocus
                            />
                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                <span className="text-xl opacity-50">🔒</span>
                            </div>
                        </div>
                        {error && (
                            <div className="text-red-500 text-sm mt-2 flex items-center animate-fade-in font-medium">
                                <span className="mr-1">⚠️</span> {error}
                            </div>
                        )}
                    </div>
                    <button
                        type="submit"
                        className="w-full btn btn-primary py-3.5 text-lg font-bold shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transform hover:-translate-y-0.5 transition-all"
                    >
                        Access Dashboard
                    </button>
                </form>
            </div>
        </div>
    );
};

export default LoginView;
