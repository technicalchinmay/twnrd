import React, { useState, useMemo, useRef } from 'react';
import { RepairOrder, RepairStatus } from '../../types';
import { useAppContext } from '../../context/AppContext';
import AddRepairModal from './AddRepairModal';
import toast from 'react-hot-toast';
import RepairTicket from './RepairTicket';
import ReactDOMServer from 'react-dom/server';

const getStatusColor = (status: RepairStatus) => {
    switch (status) {
        case RepairStatus.PENDING:
            return 'bg-yellow-200 text-yellow-800';
        case RepairStatus.IN_PROGRESS:
            return 'bg-blue-200 text-blue-800';
        case RepairStatus.COMPLETED:
            return 'bg-green-200 text-green-800';
        case RepairStatus.CANCELLED:
            return 'bg-red-200 text-red-800';
        default:
            return 'bg-gray-200 text-gray-800';
    }
}

const RepairsView: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [repairToEdit, setRepairToEdit] = useState<RepairOrder | null>(null);

    const filteredRepairs = useMemo(() => {
        return state.repairs.filter(repair =>
            repair.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            repair.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            repair.imei.toLowerCase().includes(searchTerm.toLowerCase())
        ).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [state.repairs, searchTerm]);

    const handlePrint = (repair: RepairOrder, type: 'receipt' | 'label' = 'receipt') => {
        const customerPhone = state.customers.find(c => c.id === repair.customerId)?.phone;
        const html = ReactDOMServer.renderToString(
            <RepairTicket repair={repair} customerPhone={customerPhone} view={type} />
        );
        
        // PHYSICAL DIMENSIONS - LOCK TO 62mm x 55mm
        const pageW = type === 'receipt' ? '80mm' : '62mm';
        const pageH = type === 'receipt' ? 'auto' : '55mm';
        const pageSize = `${pageW} ${pageH}`;

        const printWindow = window.open('', '_blank', 'width=600,height=800');
        if (!printWindow) {
            toast.error("Pop-up blocked. Please allow pop-ups to print.");
            return;
        }

        printWindow.document.write(`
            <!DOCTYPE html>
            <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <title>Print ${type}</title>
                    <script src="https://cdn.tailwindcss.com"></script>
                    <style>
                        /* THE FIX: Hardcoded 62mm x 55mm to force Brother driver mapping */
                        @page { 
                            size: ${pageSize} !important; 
                            margin: 0 !important;
                        }
                        
                        * { margin: 0; padding: 0; box-sizing: border-box !important; }

                        html, body { 
                            width: ${pageW} !important;
                            min-width: ${pageW} !important;
                            max-width: ${pageW} !important;
                            height: ${pageH} !important;
                            min-height: ${pageH} !important;
                            background: white !important;
                            color: black !important;
                            overflow: hidden !important;
                            -webkit-print-color-adjust: exact !important;
                            print-color-adjust: exact !important;
                        }

                        .print-container { 
                            width: ${pageW} !important; 
                            height: ${pageH} !important;
                            margin: 0 !important;
                            padding: 0 !important;
                        }

                        @media print {
                            body { width: ${pageW}; height: ${pageH}; }
                            .no-print { display: none !important; }
                        }
                    </style>
                </head>
                <body>
                    <div class="print-container">${html}</div>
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
    };

    const handleSaveRepair = (formData: Omit<RepairOrder, 'createdAt' | 'id'> | RepairOrder) => {
        if (repairToEdit) {
            const updatedRepair = { ...repairToEdit, ...formData } as RepairOrder;
            dispatch({ type: 'UPDATE_REPAIR', payload: updatedRepair });
            toast.success("Repair order updated!");
        } else {
            const customer = state.customers.find(c => c.id === formData.customerId);
            const shortId = Math.floor(1000 + Math.random() * 9000).toString();
            const repairWithId = { 
                ...formData, 
                customerName: customer?.name || formData.customerName,
                id: `REP-${shortId}`,
                createdAt: new Date().toISOString() 
            } as RepairOrder;
            dispatch({ type: 'ADD_REPAIR', payload: repairWithId });
            toast.success("New repair order created!");
            handlePrint(repairWithId, 'receipt');
        }
        setIsModalOpen(false);
        setRepairToEdit(null);
    }

    const handleEditRepair = (repair: RepairOrder) => {
        setRepairToEdit(repair);
        setIsModalOpen(true);
    };

    const handleStatusChange = (id: string, status: RepairStatus) => {
        dispatch({ type: 'UPDATE_REPAIR_STATUS', payload: { id, status } });
        toast.success("Repair status updated.");
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setRepairToEdit(null);
    };

    return (
        <div>
            {isModalOpen && (
                <AddRepairModal 
                    customers={state.customers} 
                    onSave={handleSaveRepair} 
                    onClose={handleCloseModal} 
                    initialData={repairToEdit}
                />
            )}
            <div className="page-header">
                <h1 className="page-title">Repair Orders</h1>
                <button onClick={() => { setRepairToEdit(null); setIsModalOpen(true); }} className="btn btn-primary">
                    New Repair Order
                </button>
            </div>

            <div className="content-card">
                <input
                    type="text"
                    placeholder="Search by Order #, Customer Name, or IMEI..."
                    className="form-input w-1/3 mb-4"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                <div className="overflow-x-auto">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Order #</th>
                                <th>Customer</th>
                                <th>Device</th>
                                <th>Issue</th>
                                <th className="text-center">Status</th>
                                <th className="text-right">Cost Est.</th>
                                <th>Technician</th>
                                <th className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRepairs.map((repair) => (
                                <tr 
                                    key={repair.id}
                                    onDoubleClick={() => handleEditRepair(repair)}
                                    className="cursor-pointer hover:bg-indigo-50/50 transition-colors"
                                >
                                    <td className="font-mono font-bold">{repair.id}</td>
                                    <td>{repair.customerName}</td>
                                    <td>{repair.phoneModel}</td>
                                    <td>{repair.issue}</td>
                                    <td className="text-center">
                                        <select 
                                            value={repair.status} 
                                            onChange={(e) => {
                                                e.stopPropagation();
                                                handleStatusChange(repair.id, e.target.value as RepairStatus);
                                            }}
                                            className={`px-2 py-1 text-xs font-semibold rounded-full border-none appearance-none ${getStatusColor(repair.status)}`}
                                        >
                                            {Object.values(RepairStatus).map(status => (
                                                <option key={status} value={status} className="bg-white text-black">{status}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="text-right">£{repair.estimatedCost.toFixed(2)}</td>
                                    <td>{repair.technician}</td>
                                    <td className="text-center">
                                        <div className="flex items-center justify-center gap-3">
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); handlePrint(repair, 'receipt'); }} 
                                                className="text-blue-600 hover:text-blue-800 flex items-center gap-1" 
                                                title="Print Receipt (80mm)"
                                            >
                                                <span className="text-lg">🖨️</span>
                                                <span className="text-[10px] font-bold uppercase">Receipt</span>
                                            </button>
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); handlePrint(repair, 'label'); }} 
                                                className="text-amber-600 hover:text-amber-800 flex items-center gap-1 border-l border-slate-200 pl-3" 
                                                title="Print Label (62mm x 55mm)"
                                            >
                                                <span className="text-lg">🏷️</span>
                                                <span className="text-[10px] font-bold uppercase">Label</span>
                                            </button>
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); handleEditRepair(repair); }} 
                                                className="text-indigo-600 hover:text-indigo-800 border-l border-slate-200 pl-3" 
                                                title="Edit Order"
                                            >
                                                ✏️
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredRepairs.length === 0 && (
                    <p className="text-center py-8 text-gray-500">No repair orders match your search.</p>
                )}
            </div>
        </div>
    );
};

export default RepairsView;