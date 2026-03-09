import React, { useRef, useMemo } from 'react';
import toast from 'react-hot-toast';
import { ReportRow } from './ReportsView';

interface GeneratedReportProps {
    title: string;
    data: ReportRow[];
    stats: {
        revenue: number;
        expenses: number;
        net: number;
        count: number;
        cashTotal: number;
        cardTotal: number;
        bankTransferTotal: number;
    };
    showPurchasePrice?: boolean;
    groupBy?: string;
    timeGroup?: string;
}

const GeneratedReport: React.FC<GeneratedReportProps> = ({ title, data, stats, showPurchasePrice, groupBy = 'none', timeGroup = 'none' }) => {
    const printRef = useRef<HTMLDivElement>(null);
    
    const handlePrint = () => {
        const printContent = printRef.current?.innerHTML;
        if (printContent) {
            const printWindow = window.open('', '_blank', 'height=800,width=1000');
            if (printWindow) {
                printWindow.document.write(`
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <title>${title}</title>
                        <script src="https://cdn.tailwindcss.com"></script>
                        <style>
                            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap');
                            
                            @page { 
                                size: A4 portrait; 
                                margin: 10mm 15mm; 
                            }
                            
                            body { 
                                font-family: 'Inter', sans-serif; 
                                color: black !important; 
                                background: white !important;
                                -webkit-print-color-adjust: exact !important;
                                print-color-adjust: exact !important;
                            }

                            table { 
                                width: 100%;
                                border-collapse: collapse; 
                                page-break-inside: auto;
                            }

                            thead { display: table-header-group; }
                            tr { page-break-inside: avoid; page-break-after: auto; }
                            
                            th, td { 
                                border: 0.5pt solid #000; 
                                padding: 6pt 4pt;
                                vertical-align: top;
                            }

                            th { 
                                background-color: #f0f0f0 !important;
                                font-weight: 800;
                                text-transform: uppercase;
                                font-size: 8pt;
                            }

                            td { font-size: 9pt; }

                            .summary-grid {
                                display: grid;
                                grid-template-columns: repeat(3, 1fr);
                                gap: 10pt;
                                margin-bottom: 20pt;
                            }

                            .summary-box {
                                border: 1.5pt solid black;
                                padding: 8pt;
                                text-align: center;
                            }

                            .summary-label {
                                font-size: 7pt;
                                font-weight: 800;
                                text-transform: uppercase;
                                margin-bottom: 2pt;
                                color: #666;
                            }

                            .summary-value {
                                font-size: 14pt;
                                font-weight: 900;
                            }

                            @media print {
                                .no-print { display: none !important; }
                                a { text-decoration: none; color: black; }
                            }
                        </style>
                    </head>
                    <body>
                        <div class="p-4">
                            ${printContent}
                        </div>
                        <script>
                            window.onload = () => {
                                setTimeout(() => {
                                    window.print();
                                    window.close();
                                }, 1000);
                            };
                        </script>
                    </body>
                    </html>
                `);
                printWindow.document.close();
            }
        }
    };

    const handleExportCsv = () => {
        if (data.length === 0) {
            toast.error("No data to export.");
            return;
        }

        const headers = ['ID', 'Type', 'Date', 'Entity', 'Staff', 'Description', 'Quantity', 'Unit Price', 'Payment', 'Total', 'Status', 'Batch', 'VAT Rate %'];
        const rows = data.map(row => [
            `"${row.id}"`,
            row.type,
            new Date(row.date).toLocaleDateString(),
            `"${row.entityName}"`,
            `"${row.user}"`,
            `"${row.description.replace(/"/g, '""')}"`,
            row.quantity,
            row.unitPrice.toFixed(2),
            row.paymentMethod || 'Cash',
            row.total.toFixed(2),
            row.status || '',
            row.batchNo || '',
            (row.vatRate || 0).toFixed(2)
        ].join(','));

        const csvContent = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `${title.replace(/[\s\(\)]/g, '_')}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success("Report exported to CSV!");
    };

    // Logical grouping processing
    const groupedData = useMemo(() => {
        if (groupBy === 'none' && timeGroup === 'none') return null;

        const groups: Record<string, ReportRow[]> = {};
        
        data.forEach(row => {
            let key = 'Other';
            
            if (timeGroup !== 'none') {
                const d = new Date(row.date);
                if (timeGroup === 'daily') key = d.toLocaleDateString('en-GB');
                else if (timeGroup === 'weekly') {
                    const day = d.getDay() || 7;
                    const monday = new Date(d);
                    monday.setDate(d.getDate() - (day - 1));
                    key = `Week starting ${monday.toLocaleDateString('en-GB')}`;
                }
                else if (timeGroup === 'monthly') key = d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
            } else {
                if (groupBy === 'supplier') key = row.type === 'Purchase' || row.type === 'RMA' ? row.entityName : 'Customer Sales';
                else if (groupBy === 'customer') key = row.type === 'Sale' || row.type === 'Repair' ? row.entityName : 'Vendor Purchases';
                else if (groupBy === 'user') key = row.user;
                else if (groupBy === 'model') key = row.model || 'Unknown Model';
                else if (groupBy === 'vat') key = `VAT ${Math.round(row.vatRate || 0)}%`;
                else if (groupBy === 'batch') key = row.batchNo ? `Batch: ${row.batchNo}` : 'No Batch';
            }

            if (!groups[key]) groups[key] = [];
            groups[key].push(row);
        });

        return groups;
    }, [data, groupBy, timeGroup]);

    const renderTableRows = (rows: ReportRow[]) => (
        rows.map((row, idx) => (
            <tr key={idx} className="border-b hover:bg-slate-50">
                <td className="py-2 px-3 font-mono text-[9pt] font-bold">{row.id}</td>
                <td className="py-2 px-3 text-[8pt] font-black uppercase text-center">{row.type}</td>
                <td className="py-2 px-3 text-[9pt]">{new Date(row.date).toLocaleDateString()}</td>
                <td className="py-2 px-3 text-[9pt] uppercase font-bold">{row.entityName}</td>
                <td className="py-2 px-3 text-[9pt] italic">{row.description}</td>
                <td className="py-2 px-3 text-center text-[9pt] font-bold">{row.quantity}</td>
                <td className="py-2 px-3 text-right text-[10pt] font-black">
                    {row.total < 0 ? `(£${Math.abs(row.total).toFixed(2)})` : `£${row.total.toFixed(2)}`}
                </td>
            </tr>
        ))
    );

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6 no-print">
                <div>
                    <h2 className="text-xl font-black text-slate-800 uppercase tracking-tighter">Report View</h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Validated System Output</p>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={handlePrint} className="btn btn-secondary bg-white shadow-sm border-slate-200">
                        <span className="text-lg">🖨️</span> <span className="font-bold text-sm">Print PDF</span>
                    </button>
                    <button onClick={handleExportCsv} className="btn btn-secondary bg-white shadow-sm border-slate-200">
                        <span className="text-lg">📥</span> <span className="font-bold text-sm">CSV Data</span>
                    </button>
                </div>
            </div>
            
            <div className="overflow-auto max-h-[75vh] rounded-2xl border-4 border-slate-900 no-print">
                <div className="bg-white p-8 min-w-[900px] text-black font-sans">
                    {/* UI View remains visually rich */}
                    <div className="mb-10 text-center border-b-4 border-black pb-6 relative">
                        <div className="absolute top-0 left-0 text-[10px] font-black uppercase text-slate-400">Security Clearance Level 4</div>
                        <h1 className="text-4xl font-black text-black uppercase tracking-tight leading-none mb-2">{title}</h1>
                        <div className="flex justify-center gap-6 text-[11px] font-black uppercase tracking-widest text-slate-600">
                            <span>System Code: TVN-RD-RPT</span>
                            <span>•</span>
                            <span>Generated: {new Date().toLocaleString()}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-7 gap-4 mb-8">
                        {[
                            { label: 'Volume', value: stats.count },
                            { label: 'Revenue', value: `£${stats.revenue.toFixed(2)}` },
                            { label: 'Purchases', value: `£${stats.expenses.toFixed(2)}` },
                            { label: 'Net', value: `£${stats.net.toFixed(2)}` },
                            { label: 'Cash', value: `£${stats.cashTotal.toFixed(2)}` },
                            { label: 'Card', value: `£${stats.cardTotal.toFixed(2)}` },
                            { label: 'Bank Transfer', value: `£${stats.bankTransferTotal.toFixed(2)}` },
                        ].map((stat, i) => (
                            <div key={i} className="p-4 bg-white border-4 border-black rounded-xl text-center">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-1">{stat.label}</p>
                                <p className="text-xl font-black text-black leading-none">{stat.value}</p>
                            </div>
                        ))}
                    </div>

                    <table className="w-full text-sm text-left border-collapse">
                        <thead className="bg-black text-white">
                            <tr>
                                <th className="py-3 px-3">Reference</th>
                                <th className="py-3 px-3">Type</th>
                                <th className="py-3 px-3">Date</th>
                                <th className="py-3 px-3">Entity</th>
                                <th className="py-3 px-3">Description</th>
                                <th className="py-3 px-3 text-center">Qty</th>
                                <th className="py-3 px-3 text-right">Balance</th>
                            </tr>
                        </thead>
                        <tbody>
                            {groupedData ? (
                                Object.entries(groupedData).map(([groupName, rows]) => {
                                    const typedRows = rows as ReportRow[];
                                    const groupTotal = typedRows.reduce((sum, r) => sum + r.total, 0);
                                    return (
                                        <React.Fragment key={groupName}>
                                            <tr className="bg-slate-100 border-y-2 border-black">
                                                <td colSpan={6} className="py-2 px-4 font-black uppercase text-sm tracking-tight">{groupName}</td>
                                                <td className="py-2 px-4 text-right font-black text-sm">£{groupTotal.toFixed(2)}</td>
                                            </tr>
                                            {renderTableRows(typedRows)}
                                        </React.Fragment>
                                    );
                                })
                            ) : renderTableRows(data)}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Specialized Hidden Print Container */}
            <div ref={printRef} className="hidden">
                <div style={{ textAlign: 'center', marginBottom: '20pt', borderBottom: '2pt solid black', paddingBottom: '10pt' }}>
                    <h1 style={{ fontSize: '24pt', fontWeight: '900', margin: '0', textTransform: 'uppercase' }}>{title}</h1>
                    <p style={{ fontSize: '8pt', margin: '5pt 0 0' }}>Report ID: TVN-RD-${Math.floor(Date.now() / 1000)} | Generated: ${new Date().toLocaleString()}</p>
                </div>

                <div className="summary-grid">
                    <div className="summary-box">
                        <div className="summary-label">Total Records</div>
                        <div className="summary-value">${stats.count}</div>
                    </div>
                    <div className="summary-box">
                        <div className="summary-label">Total Revenue</div>
                        <div className="summary-value">£${stats.revenue.toFixed(2)}</div>
                    </div>
                    <div className="summary-box">
                        <div className="summary-label">Total Expenses</div>
                        <div className="summary-value">£${stats.expenses.toFixed(2)}</div>
                    </div>
                    <div className="summary-box">
                        <div className="summary-label">Net Projected</div>
                        <div className="summary-value">£${stats.net.toFixed(2)}</div>
                    </div>
                        <div className="summary-box">
                            <div className="summary-label">Total Cash</div>
                            <div className="summary-value">£${stats.cashTotal.toFixed(2)}</div>
                        </div>
                        <div className="summary-box">
                            <div className="summary-label">Total Card</div>
                            <div className="summary-value">£${stats.cardTotal.toFixed(2)}</div>
                        </div>
                        <div className="summary-box">
                            <div className="summary-label">Total Bank Transfer</div>
                            <div className="summary-value">£${stats.bankTransferTotal.toFixed(2)}</div>
                        </div>
                    </div>

                <table>
                    <thead>
                        <tr>
                            <th>REF</th>
                            <th>TYPE</th>
                            <th>DATE</th>
                            <th>ENTITY</th>
                            <th>DESCRIPTION</th>
                            <th style={{ textAlign: 'center' }}>QTY</th>
                            <th style={{ textAlign: 'right' }}>BALANCE</th>
                        </tr>
                    </thead>
                    <tbody>
                        {groupedData ? (
                            Object.entries(groupedData).map(([groupName, rows]) => {
                                const typedRows = rows as ReportRow[];
                                const groupTotal = typedRows.reduce((sum, r) => sum + r.total, 0);
                                return (
                                    <React.Fragment key={groupName}>
                                        <tr style={{ backgroundColor: '#f9f9f9', fontWeight: 'bold' }}>
                                            <td colSpan={6} style={{ paddingLeft: '10pt', fontSize: '10pt' }}>${groupName}</td>
                                            <td style={{ textAlign: 'right', fontSize: '10pt' }}>£${groupTotal.toFixed(2)}</td>
                                        </tr>
                                        {typedRows.map((row, idx) => (
                                            <tr key={idx}>
                                                <td style={{ fontFamily: 'monospace' }}>${row.id}</td>
                                                <td style={{ textAlign: 'center' }}>${row.type.toUpperCase()}</td>
                                                <td>${new Date(row.date).toLocaleDateString()}</td>
                                                <td style={{ textTransform: 'uppercase' }}>${row.entityName}</td>
                                                <td>${row.description}</td>
                                                <td style={{ textAlign: 'center' }}>${row.quantity}</td>
                                                <td style={{ textAlign: 'right', fontWeight: 'bold' }}>
                                                    ${row.total < 0 ? `(£${Math.abs(row.total).toFixed(2)})` : `£${row.total.toFixed(2)}`}
                                                </td>
                                            </tr>
                                        ))}
                                    </React.Fragment>
                                );
                            })
                        ) : (
                            data.map((row, idx) => (
                                <tr key={idx}>
                                    <td style={{ fontFamily: 'monospace' }}>${row.id}</td>
                                    <td style={{ textAlign: 'center' }}>${row.type.toUpperCase()}</td>
                                    <td>${new Date(row.date).toLocaleDateString()}</td>
                                    <td style={{ textTransform: 'uppercase' }}>${row.entityName}</td>
                                    <td>${row.description}</td>
                                    <td style={{ textAlign: 'center' }}>${row.quantity}</td>
                                    <td style={{ textAlign: 'right', fontWeight: 'bold' }}>
                                        ${row.total < 0 ? `(£${Math.abs(row.total).toFixed(2)})` : `£${row.total.toFixed(2)}`}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
                
                <div style={{ marginTop: '30pt', paddingTop: '10pt', borderTop: '1pt solid #eee', fontSize: '7pt', color: '#999', textAlign: 'center' }}>
                    End of Document - Techworld & Vapes Official Security Log. All rights reserved. 2025.
                </div>
            </div>
        </div>
    );
};

export default GeneratedReport;