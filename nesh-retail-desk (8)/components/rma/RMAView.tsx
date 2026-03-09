
import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import AddRMAModal from './AddRMAModal';
import toast from 'react-hot-toast';
import { RMAOrder, RMAStatus } from '../../types';

const getStatusColor = (status: RMAStatus) => {
    switch (status) {
        case RMAStatus.PENDING: return 'bg-yellow-200 text-yellow-800';
        case RMAStatus.SENT_TO_SUPPLIER: return 'bg-blue-200 text-blue-800';
        case RMAStatus.REPLACEMENT_RECEIVED: return 'bg-purple-200 text-purple-800';
        case RMAStatus.CLOSED: return 'bg-green-200 text-green-800';
        default: return 'bg-gray-200 text-gray-800';
    }
}

const RMAView: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleSaveRMA = (rma: Omit<RMAOrder, 'id' | 'createdAt'>) => {
        // Generate 4 digit ID
        const shortId = Math.floor(1000 + Math.random() * 9000).toString();
        dispatch({
            type: 'ADD_RMA',
            payload: {
                ...rma,
                id: `RMA-${shortId}`,
                createdAt: new Date().toISOString()
            }
        });
        toast.success('RMA created successfully!');
        setIsModalOpen(false);
    };
    
    const handleStatusChange = (id: string, status: RMAStatus) => {
        dispatch({ type: 'UPDATE_RMA_STATUS', payload: { id, status } });
        toast.success("RMA status updated.");
    };

    return (
        <div>
            {isModalOpen && <AddRMAModal onSave={handleSaveRMA} onClose={() => setIsModalOpen(false)} />}
            <div className="page-header">
                <h1 className="page-title">RMA Management</h1>
                <button onClick={() => setIsModalOpen(true)} className="btn btn-primary">
                    New RMA Request
                </button>
            </div>

            <div className="content-card">
                <div className="overflow-x-auto">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>RMA ID</th>
                                <th>Item</th>
                                <th>Reason</th>
                                <th>Supplier</th>
                                <th className="text-center">Status</th>
                                <th>Date Created</th>
                            </tr>
                        </thead>
                        <tbody>
                            {state.rmas.map((rma) => (
                                <tr key={rma.id}>
                                    <td>{rma.id}</td>
                                    <td>{rma.inventoryName}</td>
                                    <td>{rma.reason}</td>
                                    <td>{rma.supplier}</td>
                                    <td className="text-center">
                                         <select 
                                            value={rma.status} 
                                            onChange={(e) => handleStatusChange(rma.id, e.target.value as RMAStatus)}
                                            className={`px-2 py-1 text-xs font-semibold rounded-full border-none appearance-none ${getStatusColor(rma.status)}`}
                                        >
                                            {Object.values(RMAStatus).map(status => (
                                                <option key={status} value={status} className="bg-white text-black">{status}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td>{new Date(rma.createdAt).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {state.rmas.length === 0 && (
                    <p className="text-center py-8 text-gray-500">No RMA requests found.</p>
                )}
            </div>
        </div>
    );
};

export default RMAView;
