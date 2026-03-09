import React, { useState, useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import GeneratedReport from './GeneratedReport';
import LogsView from './LogsView';
import toast from 'react-hot-toast';

type ReportType = 'Sale' | 'Purchase' | 'Repair' | 'RMA' | 'Return';

export interface ReportRow {
    id: string;
    type: ReportType;
    date: string;
    entityName: string; 
    user: string; 
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
    status?: string;
    category?: string;
    model?: string;
    batchNo?: string;
    vatRate?: number;
    paymentMethod?: string;
}

const ReportsView: React.FC = () => {
    const { state } = useAppContext();
    const todayStr = new Date().toISOString().split('T')[0];
    const [activeTab, setActiveTab] = useState<'standard' | 'logs'>('standard');

    // --- State for UI Inputs ---
    const [dateRange, setDateRange] = useState({ start: todayStr, end: todayStr });
    const [timeGroup, setTimeGroup] = useState<'none' | 'daily' | 'weekly' | 'monthly'>('none');
    
    // Grouping
    const [groupBy, setGroupBy] = useState<'none' | 'supplier' | 'customer' | 'user' | 'model' | 'vat' | 'batch'>('none');

    // Filters
    const [showReturnsOnly, setShowReturnsOnly] = useState(false);
    const [showRmaOnly, setShowRmaOnly] = useState(false);
    const [showBuyOnly, setShowBuyOnly] = useState(false);
    const [includeSales, setIncludeSales] = useState(true);
    const [includePurchases, setIncludePurchases] = useState(true);
    const [includeRepairs, setIncludeRepairs] = useState(true);
    const [includeRMA, setIncludeRMA] = useState(true);

    const [saleCategoryFilter, setSaleCategoryFilter] = useState<'all' | 'mobile' | 'accessory'>('all');
    const [showPurchasePrice, setShowPurchasePrice] = useState(false);

    // Report Result State
    const [reportData, setReportData] = useState<ReportRow[] | null>(null);
    const [reportTitle, setReportTitle] = useState('');

    const handleGenerateReport = () => {
        let rows: ReportRow[] = [];
        const start = new Date(dateRange.start);
        start.setHours(0, 0, 0, 0);
        const end = new Date(dateRange.end);
        end.setHours(23, 59, 59, 999);
        
        const isInRange = (dateStr: string) => {
            const d = new Date(dateStr).getTime();
            return d >= start.getTime() && d <= end.getTime();
        };

        // 1. Process Sales (Invoices)
        if (!showRmaOnly && !showBuyOnly && !showReturnsOnly && includeSales) {
            state.invoices.forEach(inv => {
                if (!isInRange(inv.createdAt)) return;
                inv.items.forEach(item => {
                    const invItem = state.inventory.find(i => i.id === item.itemId);
                    const itemType = invItem?.type || 'unknown';

                    if (saleCategoryFilter === 'mobile' && itemType !== 'mobile') return;
                    if (saleCategoryFilter === 'accessory' && itemType !== 'accessory') return;

                    rows.push({
                        id: inv.id,
                        type: 'Sale',
                        date: inv.createdAt,
                        entityName: inv.customerName || 'Walk-in',
                        user: inv.servedBy || 'Admin',
                        description: item.name,
                        quantity: item.quantity,
                        unitPrice: item.price,
                        total: item.price * item.quantity,
                        status: 'Completed',
                        category: itemType,
                        model: invItem?.model || item.name,
                        batchNo: invItem?.batchNo,
                        vatRate: inv.tax > 0 ? (inv.tax / inv.subtotal) * 100 : 0,
                        paymentMethod: inv.paymentMethod || 'Cash'
                    });
                });
            });
        }

        // 2. Process Purchases (Buy Device)
        if (!showRmaOnly && !showReturnsOnly && (showBuyOnly || includePurchases)) {
            state.purchases.forEach(pur => {
                if (!isInRange(pur.createdAt)) return;
                const invMatch = state.inventory.find(i => i.id === pur.imei);
                
                rows.push({
                    id: pur.id,
                    type: 'Purchase',
                    date: pur.createdAt,
                    entityName: pur.customerName,
                    user: pur.purchasedBy || 'Admin',
                    description: pur.itemDescription,
                    quantity: 1,
                    unitPrice: pur.purchasePrice,
                    total: -pur.purchasePrice,
                    status: 'Completed',
                    category: 'mobile',
                    model: invMatch?.model || pur.itemDescription,
                    batchNo: invMatch?.batchNo,
                    vatRate: (pur.vat || 0) > 0 ? (pur.vat! / pur.purchasePrice) * 100 : 0,
                    paymentMethod: pur.paymentType || 'Cash'
                });
            });
        }

        // 3. Process Returns (from Audit Logs as they aren't a separate entity)
        if (showReturnsOnly || (!showRmaOnly && !showBuyOnly && includeSales)) {
            state.logs.filter(l => l.action === 'Processed Return' && isInRange(l.timestamp)).forEach(log => {
                // Extract details from log string: "Inv: INV-1234, Items: 1"
                const invId = log.details.split(',')[0].replace('Inv: ', '').trim();
                const inv = state.invoices.find(i => i.id === invId);
                
                rows.push({
                    id: `RET-${log.id.substring(4, 8)}`,
                    type: 'Return',
                    date: log.timestamp,
                    entityName: inv?.customerName || 'Customer',
                    user: log.user,
                    description: `Return for ${invId}`,
                    quantity: -1,
                    unitPrice: 0,
                    total: 0, // Logic: actual return amounts usually handled in accounting, but we mark the event
                    status: 'Restocked'
                });
            });
        }

        // 4. Process RMA
        if (showRmaOnly || (!showBuyOnly && !showReturnsOnly && includeRMA)) {
            state.rmas.forEach(rma => {
                if (!isInRange(rma.createdAt)) return;
                rows.push({
                    id: rma.id,
                    type: 'RMA',
                    date: rma.createdAt,
                    entityName: rma.supplier,
                    user: 'Admin',
                    description: rma.inventoryName,
                    quantity: 1,
                    unitPrice: 0,
                    total: 0,
                    status: rma.status,
                    model: rma.inventoryName
                });
            });
        }

        // 5. Process Repairs
        if (!showRmaOnly && !showBuyOnly && !showReturnsOnly && includeRepairs) {
            state.repairs.forEach(rep => {
                if (!isInRange(rep.createdAt)) return;
                rows.push({
                    id: rep.id,
                    type: 'Repair',
                    date: rep.createdAt,
                    entityName: rep.customerName,
                    user: rep.technician,
                    description: `${rep.phoneModel} - ${rep.issue}`,
                    quantity: 1,
                    unitPrice: rep.estimatedCost,
                    total: rep.estimatedCost,
                    status: rep.status,
                    model: rep.phoneModel,
                    paymentMethod: 'Other'
                });
            });
        }

        // Sorting
        rows.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        
        setReportData(rows);
        setReportTitle(`${showReturnsOnly ? 'Returns' : showRmaOnly ? 'RMA' : showBuyOnly ? 'Purchase' : 'Management'} Report`);
        toast.success(`Generated ${rows.length} records`);
    };

    const stats = useMemo(() => {
        if (!reportData) return { revenue: 0, expenses: 0, net: 0, count: 0, cashTotal: 0, cardTotal: 0, bankTransferTotal: 0 };
        const sales = reportData.filter(r => r.type === 'Sale' || r.type === 'Repair');
        const revenue = sales.reduce((sum, r) => sum + r.total, 0);
        const expenses = reportData.filter(r => r.type === 'Purchase').reduce((sum, r) => sum + Math.abs(r.total), 0);
        const cashTotal = reportData.filter(r => r.paymentMethod === 'Cash').reduce((sum, r) => sum + r.total, 0);
        const cardTotal = reportData.filter(r => r.paymentMethod === 'Card').reduce((sum, r) => sum + r.total, 0);
        const bankTransferTotal = reportData.filter(r => r.paymentMethod === 'Bank Transfer').reduce((sum, r) => sum + r.total, 0);
        return { revenue, expenses, net: revenue - expenses, count: reportData.length, cashTotal, cardTotal, bankTransferTotal };
    }, [reportData]);

    return (
        <div className="space-y-6 pb-10">
            <div className="flex border-b border-slate-200">
                <button 
                    onClick={() => setActiveTab('standard')}
                    className={`px-6 py-3 font-bold text-sm transition-all border-b-2 ${activeTab === 'standard' ? 'border-indigo-600 text-indigo-600 bg-indigo-50/30' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                >
                    Standard Reports
                </button>
                <button 
                    onClick={() => setActiveTab('logs')}
                    className={`px-6 py-3 font-bold text-sm transition-all border-b-2 ${activeTab === 'logs' ? 'border-indigo-600 text-indigo-600 bg-indigo-50/30' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                >
                    System Activity Logs
                </button>
            </div>

            {activeTab === 'standard' ? (
                <>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                        <div className="flex flex-col md:flex-row items-end justify-between gap-6">
                            <div className="flex-1 space-y-4 w-full">
                                <div>
                                    <h2 className="text-xs font-black text-slate-400 mb-2 uppercase tracking-widest">1. SELECT DATE RANGE</h2>
                                    <div className="flex items-center gap-3">
                                        <div className="flex-1">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase">From</label>
                                            <input type="date" value={dateRange.start} onChange={(e) => setDateRange({...dateRange, start: e.target.value})} className="form-input w-full" />
                                        </div>
                                        <div className="flex-1">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase">To</label>
                                            <input type="date" value={dateRange.end} onChange={(e) => setDateRange({...dateRange, end: e.target.value})} className="form-input w-full" />
                                        </div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div>
                                        <h3 className="text-xs font-black text-slate-400 mb-2 uppercase tracking-widest">2. GROUPING</h3>
                                        <select value={groupBy} onChange={e => setGroupBy(e.target.value as any)} className="form-input text-xs font-bold">
                                            <option value="none">No Grouping</option>
                                            <option value="supplier">By Supplier</option>
                                            <option value="customer">By Customer</option>
                                            <option value="user">By Staff Member</option>
                                            <option value="model">By Item Model</option>
                                            <option value="vat">By VAT Rate</option>
                                            <option value="batch">By Batch No.</option>
                                        </select>
                                    </div>
                                    <div>
                                        <h3 className="text-xs font-black text-slate-400 mb-2 uppercase tracking-widest">3. TIME VIEW</h3>
                                        <select value={timeGroup} onChange={e => setTimeGroup(e.target.value as any)} className="form-input text-xs font-bold">
                                            <option value="none">Standard List</option>
                                            <option value="daily">Daily Breakdown</option>
                                            <option value="weekly">Weekly Breakdown</option>
                                            <option value="monthly">Monthly Breakdown</option>
                                        </select>
                                    </div>
                                    <div className="col-span-2">
                                        <h3 className="text-xs font-black text-slate-400 mb-2 uppercase tracking-widest">4. CATEGORY</h3>
                                        <div className="flex gap-2">
                                            {['all', 'mobile', 'accessory'].map(cat => (
                                                <button 
                                                    key={cat}
                                                    onClick={() => setSaleCategoryFilter(cat as any)}
                                                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border-2 transition-all ${saleCategoryFilter === cat ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-400 border-slate-100 hover:border-slate-200'}`}
                                                >
                                                    {cat}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col gap-2 w-full md:w-auto">
                                 <button onClick={handleGenerateReport} className="btn btn-primary px-8 py-4 shadow-xl flex items-center justify-center gap-3 text-lg">
                                    <span className="text-2xl">📊</span> 
                                    <span>Generate Report</span>
                                 </button>
                                 <button onClick={() => setReportData(null)} className="text-xs font-black text-slate-400 uppercase tracking-widest hover:text-slate-600">Clear Current Report</button>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Modules Visibility */}
                        <div className="bg-white p-4 rounded-xl border border-slate-100 space-y-2 shadow-sm">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase mb-3">Include Modules</h3>
                            <label className="flex items-center gap-3 cursor-pointer text-xs font-bold text-slate-600"><input type="checkbox" checked={includeSales} onChange={e => setIncludeSales(e.target.checked)} className="h-4 w-4 rounded" />Sales Invoices</label>
                            <label className="flex items-center gap-3 cursor-pointer text-xs font-bold text-slate-600"><input type="checkbox" checked={includePurchases} onChange={e => setIncludePurchases(e.target.checked)} className="h-4 w-4 rounded" />Purchase (Buy-ins)</label>
                            <label className="flex items-center gap-3 cursor-pointer text-xs font-bold text-slate-600"><input type="checkbox" checked={includeRepairs} onChange={e => setIncludeRepairs(e.target.checked)} className="h-4 w-4 rounded" />Repair Tickets</label>
                            <label className="flex items-center gap-3 cursor-pointer text-xs font-bold text-slate-600"><input type="checkbox" checked={includeRMA} onChange={e => setIncludeRMA(e.target.checked)} className="h-4 w-4 rounded" />RMA Requests</label>
                        </div>
                        
                        {/* Quick Presets */}
                        <div className="bg-white p-4 rounded-xl border border-slate-100 space-y-2 shadow-sm">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase mb-3">Quick Presets</h3>
                            <button onClick={() => {setShowReturnsOnly(true); setShowRmaOnly(false); setShowBuyOnly(false); handleGenerateReport();}} className="w-full text-left py-1 text-xs font-bold text-indigo-600 hover:underline">Show Returns Only</button>
                            <button onClick={() => {setShowRmaOnly(true); setShowReturnsOnly(false); setShowBuyOnly(false); handleGenerateReport();}} className="w-full text-left py-1 text-xs font-bold text-indigo-600 hover:underline">Show RMA Only</button>
                            <button onClick={() => {setShowBuyOnly(true); setShowRmaOnly(false); setShowReturnsOnly(false); handleGenerateReport();}} className="w-full text-left py-1 text-xs font-bold text-indigo-600 hover:underline">Show BUY Only</button>
                            <button onClick={() => {setShowBuyOnly(false); setShowRmaOnly(false); setShowReturnsOnly(false);}} className="w-full text-left py-1 text-xs font-bold text-slate-400 hover:underline">Reset All Filters</button>
                        </div>

                        {/* Options */}
                        <div className="bg-white p-4 rounded-xl border border-slate-100 space-y-2 shadow-sm">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase mb-3">Report Options</h3>
                            <label className="flex items-center gap-3 cursor-pointer text-xs font-bold text-slate-600"><input type="checkbox" checked={showPurchasePrice} onChange={e => setShowPurchasePrice(e.target.checked)} className="h-4 w-4 rounded" />Show Cost Values</label>
                        </div>
                        
                        {/* Summary of Selection */}
                        <div className="bg-indigo-900 p-4 rounded-xl text-white shadow-lg flex flex-col justify-between">
                            <h3 className="text-[9px] font-black text-indigo-300 uppercase tracking-widest">Active Scope</h3>
                            <p className="text-sm font-black leading-tight mt-1">
                                {dateRange.start === dateRange.end ? 'Today' : 'Custom Period'}
                            </p>
                            <div className="mt-4 pt-4 border-t border-indigo-800 flex justify-between items-baseline">
                                <span className="text-[10px] font-bold text-indigo-300">TOTAL RECORDS</span>
                                <span className="text-xl font-black">{reportData?.length || 0}</span>
                            </div>
                        </div>
                    </div>

                    {reportData && (
                        <div className="animate-fade-in mt-8">
                            <GeneratedReport 
                                title={reportTitle} 
                                data={reportData} 
                                stats={stats} 
                                showPurchasePrice={showPurchasePrice}
                                groupBy={groupBy}
                                timeGroup={timeGroup}
                            />
                        </div>
                    )}
                </>
            ) : (
                <div className="animate-fade-in">
                    <div className="flex items-center gap-3 mb-4">
                        <span className="text-3xl">🛡️</span>
                        <div>
                            <h2 className="text-xl font-black text-slate-800">Security Audit Logs</h2>
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Tracking all system state changes</p>
                        </div>
                    </div>
                    <LogsView />
                </div>
            )}
        </div>
    );
};

export default ReportsView;