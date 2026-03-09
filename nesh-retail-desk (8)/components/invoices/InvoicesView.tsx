
import React, { useState, useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import { Invoice } from '../../types';
import InvoiceDetailsModal from './InvoiceDetailsModal';
import Receipt from '../common/Receipt';
import ReactDOMServer from 'react-dom/server';
import toast from 'react-hot-toast';

const InvoicesView: React.FC = () => {
    const { state } = useAppContext();
    const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredInvoices = useMemo(() => {
        return state.invoices.filter(invoice => 
            invoice.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (invoice.customerName && invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase()))
        ).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [state.invoices, searchTerm]);

    const handlePrint = (invoice: Invoice) => {
        const html = ReactDOMServer.renderToString(<Receipt invoice={invoice} />);
        
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            toast.error("Pop-up blocked. Please allow pop-ups to print.");
            return;
        }

        const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
            .map(s => s.outerHTML)
            .join('');

        printWindow.document.write(`
            <html>
                <head>
                    <title>Invoice - ${invoice.id}</title>
                    ${styles}
                    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Libre+Barcode+39&display=swap" rel="stylesheet">
                    <script src="https://cdn.tailwindcss.com"></script>
                    <style>
                        @page { size: 80mm auto; margin: 0; }
                        body { margin: 0; padding: 5mm; }
                        .print-container { width: 80mm; margin: 0 auto; }
                    </style>
                </head>
                <body>
                    <div class="print-container">${html}</div>
                    <script>
                        window.onload = () => {
                            setTimeout(() => {
                                window.print();
                                window.close();
                            }, 500);
                        };
                    </script>
                </body>
            </html>
        `);
        printWindow.document.close();
    };

    return (
        <div>
            {selectedInvoice && <InvoiceDetailsModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />}
            <div className="page-header">
                <h1 className="page-title">Sales Invoices</h1>
            </div>

            <div className="content-card">
                 <input
                    type="text"
                    placeholder="Search by Invoice ID or Customer Name..."
                    className="form-input w-1/3 mb-4"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <div className="overflow-x-auto">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Invoice ID</th>
                                <th>Date</th>
                                <th>Customer</th>
                                <th className="text-center">Items</th>
                                <th className="text-right">Total</th>
                                <th className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredInvoices.map((invoice) => (
                                <tr key={invoice.id}>
                                    <td>{invoice.id}</td>
                                    <td>{new Date(invoice.createdAt).toLocaleString()}</td>
                                    <td>{invoice.customerName}</td>
                                    <td className="text-center">{invoice.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
                                    <td className="text-right font-semibold">£{invoice.total.toFixed(2)}</td>
                                    <td className="text-center">
                                        <button onClick={() => setSelectedInvoice(invoice)} className="text-blue-500 hover:underline font-semibold">View</button>
                                        <button onClick={() => handlePrint(invoice)} className="text-green-500 hover:underline ml-4 font-semibold">Print</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                 {filteredInvoices.length === 0 && (
                    <p className="text-center py-8 text-gray-500">No invoices found.</p>
                )}
            </div>
        </div>
    );
};

export default InvoicesView;
