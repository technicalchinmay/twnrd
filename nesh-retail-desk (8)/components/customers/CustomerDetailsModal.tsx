
import React from 'react';
import Modal from '../common/Modal';
import { Customer } from '../../types';
import { useAppContext } from '../../context/AppContext';

interface CustomerDetailsModalProps {
    customer: Customer;
    onClose: () => void;
}

const CustomerDetailsModal: React.FC<CustomerDetailsModalProps> = ({ customer, onClose }) => {
    const { state } = useAppContext();
    const customerInvoices = state.invoices.filter(inv => inv.customerId === customer.id);
    const customerRepairs = state.repairs.filter(rep => rep.customerId === customer.id);

    return (
        <Modal title={`Customer Details: ${customer.name}`} onClose={onClose}>
            <div className="space-y-6">
                <div>
                    <h3 className="text-lg font-semibold border-b pb-2 mb-2">Contact Information</h3>
                    <p><strong>Phone:</strong> {customer.phone}</p>
                    {customer.email && <p><strong>Email:</strong> {customer.email}</p>}
                    {customer.address && <p><strong>Address:</strong> {customer.address}</p>}
                </div>

                <div>
                    <h3 className="text-lg font-semibold border-b pb-2 mb-2">Sales History</h3>
                    {customerInvoices.length > 0 ? (
                        <ul className="space-y-2 max-h-40 overflow-y-auto">
                            {customerInvoices.map(invoice => (
                                <li key={invoice.id} className="p-2 border rounded-md">
                                    <div className="flex justify-between">
                                        <span>{invoice.id} - {new Date(invoice.createdAt).toLocaleDateString()}</span>
                                        <span className="font-bold">£{invoice.total.toFixed(2)}</span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-500">No sales history found.</p>
                    )}
                </div>

                <div>
                    <h3 className="text-lg font-semibold border-b pb-2 mb-2">Repair History</h3>
                    {customerRepairs.length > 0 ? (
                         <ul className="space-y-2 max-h-40 overflow-y-auto">
                            {customerRepairs.map(repair => (
                                <li key={repair.id} className="p-2 border rounded-md">
                                    <div className="flex justify-between">
                                        <span>{repair.id} - {repair.phoneModel}</span>
                                        <span className="font-semibold">{repair.status}</span>
                                    </div>
                                     <p className="text-sm text-gray-600">{repair.issue}</p>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-500">No repair history found.</p>
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default CustomerDetailsModal;