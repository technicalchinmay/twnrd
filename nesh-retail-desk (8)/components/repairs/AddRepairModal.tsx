
import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { Customer, RepairOrder, RepairStatus } from '../../types';

interface AddRepairModalProps {
    onSave: (repair: Omit<RepairOrder, 'id' | 'createdAt'> | RepairOrder) => void;
    onClose: () => void;
    customers: Customer[];
    initialData?: RepairOrder | null;
}

const AddRepairModal: React.FC<AddRepairModalProps> = ({ onSave, onClose, customers, initialData }) => {
    const [repair, setRepair] = useState<Partial<RepairOrder>>({
        status: RepairStatus.PENDING,
        estimatedCost: 0,
        customerName: '',
        phoneModel: '',
        issue: '',
        imei: '',
        technician: '',
    });

    const isEditMode = !!initialData;

    useEffect(() => {
        if (initialData) {
            setRepair({ ...initialData });
        }
    }, [initialData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        // Cost is no longer compulsory, handle empty string as 0
        const parsedValue = name === 'estimatedCost' 
            ? (value === '' ? 0 : parseFloat(value)) 
            : value;
            
        setRepair(prev => ({ ...prev, [name]: parsedValue }));
    };
    
    const handleCustomerChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const customerId = e.target.value;
        const customer = customers.find(c => c.id === customerId);
        setRepair(prev => ({
            ...prev,
            customerId: customerId,
            customerName: customer ? customer.name : ''
        }));
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(repair as RepairOrder);
    };

    return (
        <Modal title={isEditMode ? `Edit Repair Order: ${initialData.id}` : "New Repair Order"} onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
                    <select name="customerId" value={repair.customerId || ''} onChange={handleCustomerChange} className="form-input">
                        <option value="">Select Existing Customer</option>
                        {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Or Enter Customer Name</label>
                    <input type="text" name="customerName" value={repair.customerName} onChange={handleChange} required className="form-input" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Device Model</label>
                    <input type="text" name="phoneModel" value={repair.phoneModel} onChange={handleChange} required className="form-input" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Device IMEI</label>
                    <input type="text" name="imei" value={repair.imei} onChange={handleChange} required className="form-input" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Issue Description</label>
                    <textarea name="issue" value={repair.issue} onChange={handleChange} required rows={3} className="form-input" />
                </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Cost (Optional)</label>
                        <input type="number" step="0.01" name="estimatedCost" value={repair.estimatedCost === 0 ? '' : repair.estimatedCost} onChange={handleChange} className="form-input" placeholder="e.g. 45.00" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                        <input type="date" name="dueDate" value={repair.dueDate || ''} onChange={handleChange} className="form-input" />
                    </div>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Assigned Technician</label>
                    <input type="text" name="technician" value={repair.technician} onChange={handleChange} required className="form-input" />
                </div>
                <div className="flex justify-end pt-4 space-x-2">
                    <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
                    <button type="submit" className="btn btn-primary">{isEditMode ? "Update Order" : "Create Order"}</button>
                </div>
            </form>
        </Modal>
    );
};

export default AddRepairModal;
