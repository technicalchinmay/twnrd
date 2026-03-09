
import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { InventoryItem } from '../../types';
import { useAppContext } from '../../context/AppContext';

interface AddStockModalProps {
    onSave: (item: Omit<InventoryItem, 'createdAt'>) => void;
    onClose: () => void;
    initialData?: Partial<Omit<InventoryItem, 'createdAt'>>;
}

const AddStockModal: React.FC<AddStockModalProps> = ({ onSave, onClose, initialData }) => {
    const { state } = useAppContext();
    const [item, setItem] = useState<Partial<Omit<InventoryItem, 'createdAt'>>>({
        type: 'mobile',
        quantity: 1,
        cost: 0,
        price: 0,
        ...initialData,
    });
    const [id, setId] = useState(initialData?.id || '');
    const isEditMode = !!initialData?.id;

    useEffect(() => {
        if (initialData) {
            setItem(prev => ({...prev, ...initialData}));
            setId(initialData.id || '');
        }
    }, [initialData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        if (name === 'supplierId') {
            const supplier = state.suppliers.find(s => s.id === value);
            setItem(prev => ({ ...prev, supplierId: value, supplier: supplier?.name || '' }));
        } else {
            setItem(prev => ({ ...prev, [name]: name === 'quantity' || name === 'cost' || name === 'price' ? parseFloat(value) : value }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!id) {
            alert('ID/IMEI is required.');
            return;
        }
        onSave({ id, ...item } as Omit<InventoryItem, 'createdAt'>);
    };

    return (
        <Modal title={isEditMode ? "Edit Stock Item" : "Add New Stock"} onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select name="type" value={item.type} onChange={handleChange} className="form-input">
                        <option value="mobile">Mobile</option>
                        <option value="accessory">Accessory</option>
                    </select>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{item.type === 'mobile' ? 'IMEI' : 'Item ID'}</label>
                    <input 
                        type="text" 
                        value={id} 
                        onChange={(e) => setId(e.target.value)} 
                        required 
                        className={`form-input ${isEditMode ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''}`}
                        readOnly={isEditMode}
                    />
                </div>
                {item.type === 'accessory' && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Accessory Name</label>
                        <input type="text" name="name" value={item.name || ''} onChange={handleChange} required className="form-input" />
                    </div>
                )}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
                    <input type="text" name="brand" value={item.brand || ''} onChange={handleChange} required className="form-input" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
                    <input type="text" name="model" value={item.model || ''} onChange={handleChange} required className="form-input" />
                </div>
                 <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                        <input type="number" name="quantity" value={item.quantity} onChange={handleChange} required className="form-input" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Cost Price</label>
                        <input type="number" step="0.01" name="cost" value={item.cost} onChange={handleChange} required className="form-input" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Sale Price</label>
                        <input type="number" step="0.01" name="price" value={item.price} onChange={handleChange} required className="form-input" />
                    </div>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                     <select name="supplierId" value={item.supplierId || ''} onChange={handleChange} className="form-input">
                        <option value="">Select a supplier</option>
                        {state.suppliers.map(supplier => (
                            <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
                        ))}
                    </select>
                </div>

                <div className="flex justify-end pt-4 space-x-2">
                    <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
                    <button type="submit" className="btn btn-primary">{isEditMode ? "Update Item" : "Save Item"}</button>
                </div>
            </form>
        </Modal>
    );
};

export default AddStockModal;
