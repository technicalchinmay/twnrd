import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { Invoice } from '../../types';
import toast from 'react-hot-toast';

const ReturnsView: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const [invoiceId, setInvoiceId] = useState('');
    const [foundInvoice, setFoundInvoice] = useState<Invoice | null>(null);
    const [itemsToReturn, setItemsToReturn] = useState<string[]>([]);

    const handleSearch = () => {
        const invoice = state.invoices.find(inv => inv.id.toLowerCase() === invoiceId.toLowerCase());
        if (invoice) {
            setFoundInvoice(invoice);
            setItemsToReturn([]);
        } else {
            toast.error('Invoice not found.');
            setFoundInvoice(null);
        }
    };

    const handleToggleReturnItem = (itemId: string) => {
        setItemsToReturn(prev => 
            prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId]
        );
    };

    const handleProcessReturn = () => {
        if (!foundInvoice || itemsToReturn.length === 0) {
            toast.error('No items selected for return.');
            return;
        }

        dispatch({
            type: 'PROCESS_RETURN',
            payload: {
                invoiceId: foundInvoice.id,
                itemIds: itemsToReturn,
            }
        });

        toast.success(`${itemsToReturn.length} item(s) returned and restocked.`);
        setFoundInvoice(null);
        setInvoiceId('');
        setItemsToReturn([]);
    };

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Process Return</h1>
            </div>

            <div className="content-card max-w-2xl mx-auto">
                <div className="flex gap-2 mb-6">
                    <input
                        type="text"
                        placeholder="Enter Invoice ID..."
                        className="form-input w-full"
                        value={invoiceId}
                        onChange={(e) => setInvoiceId(e.target.value)}
                    />
                    <button onClick={handleSearch} className="btn btn-primary">Search</button>
                </div>

                {foundInvoice && (
                    <div>
                        <h2 className="text-xl font-semibold mb-2">Invoice Found: {foundInvoice.id}</h2>
                        <p><strong>Customer:</strong> {foundInvoice.customerName}</p>
                        <p className="mb-4"><strong>Date:</strong> {new Date(foundInvoice.createdAt).toLocaleString()}</p>
                        
                        <h3 className="font-semibold mb-2">Select items to return:</h3>
                        <div className="space-y-2">
                            {foundInvoice.items.map(item => (
                                <label key={item.itemId} className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                                    <input
                                        type="checkbox"
                                        className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                        checked={itemsToReturn.includes(item.itemId)}
                                        onChange={() => handleToggleReturnItem(item.itemId)}
                                    />
                                    <span className="ml-3 text-gray-700">{item.quantity} x {item.name}</span>
                                </label>
                            ))}
                        </div>

                        <button 
                            onClick={handleProcessReturn} 
                            disabled={itemsToReturn.length === 0}
                            className="w-full btn btn-success mt-6 disabled:bg-gray-400 disabled:cursor-not-allowed"
                        >
                            Process Return
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReturnsView;