
import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { Customer } from '../../types';

interface AddCustomerModalProps {
    onSave: (customer: Omit<Customer, 'id' | 'createdAt'>, id?: string) => void;
    onClose: () => void;
    customerToEdit?: Customer | null;
}

const AddCustomerModal: React.FC<AddCustomerModalProps> = ({ onSave, onClose, customerToEdit }) => {
    const [customer, setCustomer] = useState<{name: string, phone: string, address: string}>({ name: '', phone: '', address: '' });

    useEffect(() => {
        if (customerToEdit) {
            setCustomer({
                name: customerToEdit.name,
                phone: customerToEdit.phone,
                address: customerToEdit.address || '',
            });
        }
    }, [customerToEdit]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setCustomer(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(customer, customerToEdit?.id);
    };

    return (
        <Modal title={customerToEdit ? "Edit Customer" : "Add New Customer"} onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <input type="text" name="name" value={customer.name} onChange={handleChange} required className="form-input" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                    <input type="tel" name="phone" value={customer.phone} onChange={handleChange} required className="form-input" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                    <textarea name="address" value={customer.address} onChange={handleChange} rows={3} className="form-input" placeholder="Enter customer address..." />
                </div>
                <div className="flex justify-end pt-4 space-x-2">
                    <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
                    <button type="submit" className="btn btn-primary">{customerToEdit ? "Update" : "Save"} Customer</button>
                </div>
            </form>
        </Modal>
    );
};

export default AddCustomerModal;