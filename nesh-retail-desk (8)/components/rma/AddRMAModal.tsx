import React, { useState } from 'react';
import Modal from '../common/Modal';
import { RMAOrder, RMAStatus } from '../../types';
import { useAppContext } from '../../context/AppContext';

interface AddRMAModalProps {
    onSave: (rma: Omit<RMAOrder, 'id' | 'createdAt'>) => void;
    onClose: () => void;
}

const AddRMAModal: React.FC<AddRMAModalProps> = ({ onSave, onClose }) => {
    const { state } = useAppContext();
    const [rma, setRma] = useState<Partial<Omit<RMAOrder, 'id' | 'createdAt'>>>({
        status: RMAStatus.PENDING,
        inventoryId: ''
    });

    const handleItemSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const itemId = e.target.value;
        const item = state.inventory.find(i => i.id === itemId);
        if (item) {
            setRma(prev => ({
                ...prev,
                inventoryId: item.id,
                inventoryName: item.name || `${item.brand} ${item.model}`,
                supplier: item.supplier
            }));
        }
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setRma(prev => ({...prev, [e.target.name]: e.target.value}));
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!rma.inventoryId || !rma.reason) {
            alert('Please select an item and provide a reason.');
            return;
        }
        onSave(rma as Omit<RMAOrder, 'id' | 'createdAt'>);
    };

    return (
        <Modal title="New RMA Request" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Select Item from Inventory</label>
                    <select onChange={handleItemSelect} required className="form-input">
                        <option value="">-- Select Item --</option>
                        {state.inventory.map(item => (
                            <option key={item.id} value={item.id}>
                                {item.name || `${item.brand} ${item.model}`} (ID: {item.id})
                            </option>
                        ))}
                    </select>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                    <input type="text" name="supplier" value={rma.supplier || ''} disabled className="form-input bg-gray-100" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Return</label>
                    <textarea name="reason" onChange={handleChange} required rows={3} className="form-input" />
                </div>
                <div className="flex justify-end pt-4 space-x-2">
                    <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
                    <button type="submit" className="btn btn-primary">Create RMA</button>
                </div>
            </form>
        </Modal>
    );
};

export default AddRMAModal;