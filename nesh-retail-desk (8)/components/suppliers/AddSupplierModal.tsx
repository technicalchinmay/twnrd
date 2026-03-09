import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { Supplier } from '../../types';

interface AddSupplierModalProps {
    onSave: (supplier: Omit<Supplier, 'id' | 'createdAt'>, id?: string) => void;
    onClose: () => void;
    supplierToEdit?: Supplier | null;
}

const AddSupplierModal: React.FC<AddSupplierModalProps> = ({ onSave, onClose, supplierToEdit }) => {
    const [supplier, setSupplier] = useState({ 
        name: '', 
        contactPerson: '', 
        phone: '', 
        email: '',
        address: ''
    });

    useEffect(() => {
        if (supplierToEdit) {
            setSupplier({
                name: supplierToEdit.name,
                contactPerson: supplierToEdit.contactPerson || '',
                phone: supplierToEdit.phone,
                email: supplierToEdit.email,
                address: supplierToEdit.address || '',
            });
        }
    }, [supplierToEdit]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setSupplier(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!supplier.name || !supplier.phone || !supplier.email) {
            alert('Please fill out Name, Phone, and Email fields.');
            return;
        }
        onSave(supplier, supplierToEdit?.id);
    };

    return (
        <Modal title={supplierToEdit ? "Edit Supplier" : "Add New Supplier"} onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                    <input type="text" name="name" value={supplier.name} onChange={handleChange} required className="form-input" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Contact Person</label>
                    <input type="text" name="contactPerson" value={supplier.contactPerson} onChange={handleChange} className="form-input" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                    <input type="tel" name="phone" value={supplier.phone} onChange={handleChange} required className="form-input" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                    <input type="email" name="email" value={supplier.email} onChange={handleChange} required className="form-input" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                    <textarea name="address" value={supplier.address} onChange={handleChange} rows={3} className="form-input" />
                </div>
                <div className="flex justify-end pt-4 space-x-2">
                    <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
                    <button type="submit" className="btn btn-primary">{supplierToEdit ? "Update" : "Save"} Supplier</button>
                </div>
            </form>
        </Modal>
    );
};

export default AddSupplierModal;
