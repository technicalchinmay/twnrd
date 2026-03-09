
import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { Supplier } from '../../types';
import AddSupplierModal from './AddSupplierModal';
import toast from 'react-hot-toast';
import SupplierDetailsModal from './SupplierDetailsModal';

const SuppliersView: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [supplierToEdit, setSupplierToEdit] = useState<Supplier | null>(null);
    const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);

    const handleOpenAddModal = () => {
        setSupplierToEdit(null);
        setIsModalOpen(true);
    };
    
    const handleOpenEditModal = (supplier: Supplier) => {
        setSupplierToEdit(supplier);
        setIsModalOpen(true);
    };
    
    const handleSaveSupplier = (supplierData: Omit<Supplier, 'id' | 'createdAt'>, id?: string) => {
        if (id) {
            // Update
            const supplierToUpdate = state.suppliers.find(s => s.id === id);
            if(supplierToUpdate) {
                dispatch({
                    type: 'UPDATE_SUPPLIER',
                    payload: { ...supplierToUpdate, ...supplierData }
                });
                toast.success('Supplier updated successfully!');
            }
        } else {
            // Add new
            const shortId = Math.floor(1000 + Math.random() * 9000).toString();
            dispatch({
                type: 'ADD_SUPPLIER',
                payload: {
                    ...supplierData,
                    id: `SUP-${shortId}`,
                    createdAt: new Date().toISOString()
                }
            });
            toast.success('Supplier added successfully!');
        }
        setIsModalOpen(false);
        setSupplierToEdit(null);
    };
    
    const handleDeleteSupplier = (id: string) => {
        const password = window.prompt('Security Check: Enter Administrator Password to delete this supplier:');
        if (password === 'tvnrd@123') {
            dispatch({ type: 'DELETE_SUPPLIER', payload: id });
            toast.success("Supplier deleted.");
        } else if (password !== null) {
            toast.error("Access Denied: Incorrect Password.");
        }
    };

    return (
        <div>
            {isModalOpen && <AddSupplierModal onSave={handleSaveSupplier} onClose={() => setIsModalOpen(false)} supplierToEdit={supplierToEdit} />}
            {selectedSupplier && <SupplierDetailsModal supplier={selectedSupplier} onClose={() => setSelectedSupplier(null)} />}
            
            <div className="page-header">
                <h1 className="page-title">Supplier Database</h1>
                <button onClick={handleOpenAddModal} className="btn btn-primary">
                    Add New Supplier
                </button>
            </div>

            <div className="content-card">
                <div className="overflow-x-auto">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Contact Person</th>
                                <th>Phone</th>
                                <th>Email</th>
                                <th className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {state.suppliers.map((supplier) => (
                                <tr key={supplier.id}>
                                    <td className="font-medium">{supplier.name}</td>
                                    <td>{supplier.contactPerson || 'N/A'}</td>
                                    <td>{supplier.phone}</td>
                                    <td>{supplier.email}</td>
                                    <td className="text-center space-x-4">
                                        <button onClick={() => setSelectedSupplier(supplier)} className="text-blue-500 hover:underline font-semibold text-xs">View Details</button>
                                        <button onClick={() => handleOpenEditModal(supplier)} className="text-yellow-600 hover:underline font-semibold text-xs">Edit</button>
                                        <button onClick={() => handleDeleteSupplier(supplier.id)} className="text-red-500 hover:underline font-semibold text-xs">Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {state.suppliers.length === 0 && (
                    <p className="text-center py-8 text-gray-500">No suppliers found.</p>
                )}
            </div>
        </div>
    );
};

export default SuppliersView;
