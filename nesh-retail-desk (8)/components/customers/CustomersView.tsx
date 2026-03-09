
import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { Customer } from '../../types';
import AddCustomerModal from './AddCustomerModal';
import toast from 'react-hot-toast';
import CustomerDetailsModal from './CustomerDetailsModal';

const CustomersView: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [customerToEdit, setCustomerToEdit] = useState<Customer | null>(null);

    const handleSaveCustomer = (customerData: Omit<Customer, 'id' | 'createdAt'>, id?: string) => {
        if (id) {
             // Update
            const customerToUpdate = state.customers.find(c => c.id === id);
            if (customerToUpdate) {
                dispatch({
                    type: 'UPDATE_CUSTOMER',
                    payload: { ...customerToUpdate, ...customerData }
                });
                toast.success('Customer updated successfully!');
            }
        } else {
             // Add New
            const shortId = Math.floor(1000 + Math.random() * 9000).toString();
            dispatch({
                type: 'ADD_CUSTOMER',
                payload: {
                    ...customerData,
                    id: `CUST-${shortId}`,
                    createdAt: new Date().toISOString()
                }
            });
            toast.success('Customer added successfully!');
        }
        setIsAddModalOpen(false);
        setCustomerToEdit(null);
    };

    const handleEditCustomer = (customer: Customer) => {
        setCustomerToEdit(customer);
        setIsAddModalOpen(true);
    };

    const handleDeleteCustomer = (id: string) => {
        const password = window.prompt('Security Check: Enter Administrator Password to delete this customer record:');
        if (password === 'tvnrd@123') {
            dispatch({ type: 'DELETE_CUSTOMER', payload: id });
            toast.success('Customer deleted successfully.');
        } else if (password !== null) {
            toast.error("Access Denied: Incorrect Password.");
        }
    };

    const handleOpenAddModal = () => {
        setCustomerToEdit(null);
        setIsAddModalOpen(true);
    };

    return (
        <div>
            {isAddModalOpen && <AddCustomerModal onSave={handleSaveCustomer} onClose={() => setIsAddModalOpen(false)} customerToEdit={customerToEdit} />}
            {selectedCustomer && <CustomerDetailsModal customer={selectedCustomer} onClose={() => setSelectedCustomer(null)} />}
            <div className="page-header">
                <h1 className="page-title">Customer Database</h1>
                <button onClick={handleOpenAddModal} className="btn btn-primary">
                    Add New Customer
                </button>
            </div>

            <div className="content-card">
                <div className="overflow-x-auto">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Phone</th>
                                <th>Address</th>
                                <th>Date Added</th>
                                <th className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {state.customers.map((customer) => (
                                <tr key={customer.id}>
                                    <td>{customer.name}</td>
                                    <td>{customer.phone}</td>
                                    <td>{customer.address || customer.email || '-'}</td>
                                    <td>{new Date(customer.createdAt).toLocaleDateString()}</td>
                                    <td className="text-center space-x-4">
                                        <button onClick={() => setSelectedCustomer(customer)} className="text-blue-500 hover:underline font-semibold text-xs">View Details</button>
                                        <button onClick={() => handleEditCustomer(customer)} className="text-yellow-600 hover:underline font-semibold text-xs">Edit</button>
                                        <button onClick={() => handleDeleteCustomer(customer.id)} className="text-red-500 hover:underline font-semibold text-xs">Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {state.customers.length === 0 && (
                    <p className="text-center py-8 text-gray-500">No customers found.</p>
                )}
            </div>
        </div>
    );
};

export default CustomersView;
