import React, { useState, useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import { LogType } from '../../types';

const LogsView: React.FC = () => {
    const { state } = useAppContext();
    const [filter, setFilter] = useState<LogType | 'ALL'>('ALL');
    const [search, setSearch] = useState('');

    const filteredLogs = useMemo(() => {
        return state.logs
            .filter(log => filter === 'ALL' || log.type === filter)
            .filter(log => 
                log.action.toLowerCase().includes(search.toLowerCase()) || 
                log.details.toLowerCase().includes(search.toLowerCase()) ||
                log.user.toLowerCase().includes(search.toLowerCase())
            );
    }, [state.logs, filter, search]);

    const getLogTypeColor = (type: LogType) => {
        switch (type) {
            case 'SALE': return 'bg-green-100 text-green-800';
            case 'PURCHASE': return 'bg-blue-100 text-blue-800';
            case 'DELETE': return 'bg-red-100 text-red-800 font-bold';
            case 'REPAIR': return 'bg-amber-100 text-amber-800';
            case 'STOCK': return 'bg-indigo-100 text-indigo-800';
            case 'SYSTEM': return 'bg-slate-100 text-slate-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200">
                <input 
                    type="text" 
                    placeholder="Search logs..." 
                    className="form-input md:w-64"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <div className="flex gap-2">
                    {(['ALL', 'SALE', 'PURCHASE', 'STOCK', 'REPAIR', 'DELETE', 'SYSTEM'] as const).map(t => (
                        <button
                            key={t}
                            onClick={() => setFilter(t)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${filter === t ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'}`}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            <div className="overflow-hidden border border-slate-200 rounded-xl bg-white shadow-sm">
                <div className="max-h-[60vh] overflow-y-auto scrollbar-thin">
                    <table className="w-full text-left border-collapse">
                        <thead className="sticky top-0 bg-slate-100 z-10">
                            <tr>
                                <th className="px-4 py-3 text-[10px] font-black uppercase text-slate-500">Timestamp</th>
                                <th className="px-4 py-3 text-[10px] font-black uppercase text-slate-500">Type</th>
                                <th className="px-4 py-3 text-[10px] font-black uppercase text-slate-500">User</th>
                                <th className="px-4 py-3 text-[10px] font-black uppercase text-slate-500">Action</th>
                                <th className="px-4 py-3 text-[10px] font-black uppercase text-slate-500">Details</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredLogs.map(log => (
                                <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-4 py-3 text-xs font-mono text-slate-400">
                                        {new Date(log.timestamp).toLocaleString()}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-black tracking-widest ${getLogTypeColor(log.type)}`}>
                                            {log.type}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-xs font-bold text-slate-700">{log.user}</td>
                                    <td className="px-4 py-3 text-xs font-black text-slate-900">{log.action}</td>
                                    <td className="px-4 py-3 text-xs text-slate-500 italic break-words max-w-xs">{log.details}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredLogs.length === 0 && (
                        <div className="p-12 text-center text-slate-400 italic">No system logs found for this filter.</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LogsView;