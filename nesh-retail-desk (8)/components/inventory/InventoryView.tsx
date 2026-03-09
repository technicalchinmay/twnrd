
import React, { useState, useMemo } from 'react';
import { InventoryItem } from '../../types';
import { useAppContext } from '../../context/AppContext';
import AddStockModal from './AddStockModal';
import toast from 'react-hot-toast';
import Modal from '../common/Modal';
import ImportCSVModal from './ImportCSVModal';
import CameraScanner from '../common/CameraScanner';

// START: New Bulk Add Modal Component
interface AddBulkStockModalProps {
    onSave: (items: Omit<InventoryItem, 'createdAt'>[]) => void;
    onClose: () => void;
}

type BulkItem = Partial<Omit<InventoryItem, 'createdAt'>>;

const AddBulkStockModal: React.FC<AddBulkStockModalProps> = ({ onSave, onClose }) => {
    const { state } = useAppContext();
    const [items, setItems] = useState<BulkItem[]>([
        { type: 'mobile', quantity: 1, cost: 0, price: 0 }
    ]);

    const handleItemChange = (index: number, field: keyof BulkItem, value: any) => {
        const newItems = [...items];
        let currentItem = { ...newItems[index] };
        
        if (field === 'supplierId') {
            const supplier = state.suppliers.find(s => s.id === value);
            currentItem = { ...currentItem, supplierId: value, supplier: supplier?.name || '' };
        } else if (field === 'quantity' || field === 'cost' || field === 'price') {
            (currentItem as any)[field] = parseFloat(value) || 0;
        } else {
            (currentItem as any)[field] = value;
        }

        newItems[index] = currentItem;
        setItems(newItems);
    };

    const addItemRow = () => {
        setItems([...items, { type: 'mobile', quantity: 1, cost: 0, price: 0 }]);
    };

    const removeItemRow = (index: number) => {
        if (items.length > 1) {
            setItems(items.filter((_, i) => i !== index));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        for (const item of items) {
            if (!item.id || !item.brand || !item.model || (item.type === 'accessory' && !item.name)) {
                 alert('Please fill out all required fields for all items (ID, Brand, Model, and Name for accessories).');
                 return;
            }
        }

        onSave(items as Omit<InventoryItem, 'createdAt'>[]);
    };

    return (
        <Modal title="Add Bulk Stock" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="max-h-[60vh] overflow-y-auto pr-2 space-y-6">
                    {items.map((item, index) => (
                        <div key={index} className="p-4 border rounded-lg relative bg-gray-50">
                             {items.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => removeItemRow(index)}
                                    className="absolute top-2 right-2 text-red-500 hover:text-red-700 font-bold px-2 py-1 rounded-full transition-colors text-lg"
                                >
                                    &times;
                                </button>
                            )}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                                    <select value={item.type} onChange={(e) => handleItemChange(index, 'type', e.target.value)} className="form-input">
                                        <option value="mobile">Mobile</option>
                                        <option value="accessory">Accessory</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">{item.type === 'mobile' ? 'IMEI' : 'Item ID'}</label>
                                    <input type="text" value={item.id || ''} onChange={(e) => handleItemChange(index, 'id', e.target.value)} required className="form-input" />
                                </div>
                                {item.type === 'accessory' ? (
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Accessory Name</label>
                                        <input type="text" value={item.name || ''} onChange={(e) => handleItemChange(index, 'name', e.target.value)} required className="form-input" />
                                    </div>
                                ) : null}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
                                    <input type="text" value={item.brand || ''} onChange={(e) => handleItemChange(index, 'brand', e.target.value)} required className="form-input" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
                                    <input type="text" value={item.model || ''} onChange={(e) => handleItemChange(index, 'model', e.target.value)} required className="form-input" />
                                </div>
                            </div>
                             <div className="grid grid-cols-3 gap-4 mt-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                                    <input type="number" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', e.target.value)} required className="form-input" />
                                </div>
                                 <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Cost</label>
                                    <input type="number" step="0.01" value={item.cost} onChange={(e) => handleItemChange(index, 'cost', e.target.value)} required className="form-input" />
                                </div>
                                 <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                                    <input type="number" step="0.01" value={item.price} onChange={(e) => handleItemChange(index, 'price', e.target.value)} required className="form-input" />
                                </div>
                            </div>
                             <div className="mt-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                                <select value={item.supplierId || ''} onChange={(e) => handleItemChange(index, 'supplierId', e.target.value)} className="form-input">
                                    <option value="">Select a supplier</option>
                                    {state.suppliers.map(supplier => (
                                        <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    ))}
                </div>
                
                <button type="button" onClick={addItemRow} className="btn btn-secondary w-full">
                    + Add Another Item
                </button>

                <div className="flex justify-end pt-4 space-x-2 border-t">
                    <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
                    <button type="submit" className="btn btn-primary">Save All Items</button>
                </div>
            </form>
        </Modal>
    );
};
// END: New Bulk Add Modal Component

const InventoryView: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState<'all' | 'mobile' | 'accessory'>('all');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
    const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
    const [isScannerOpen, setIsScannerOpen] = useState(false);
    const [itemToEdit, setItemToEdit] = useState<InventoryItem | undefined>(undefined);

    const filteredInventory = useMemo(() => {
        return state.inventory
            .filter(item => filterType === 'all' || item.type === filterType)
            .filter(item => 
                item.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (item.name && item.name.toLowerCase().includes(searchTerm.toLowerCase()))
            );
    }, [state.inventory, searchTerm, filterType]);
    
    const handleAddStock = (newItem: Omit<InventoryItem, 'createdAt'>) => {
        dispatch({
            type: 'ADD_INVENTORY',
            payload: { ...newItem, createdAt: new Date().toISOString() },
        });
        toast.success("Stock added successfully!");
        setIsModalOpen(false);
    };

    const handleUpdateStock = (updatedItem: Omit<InventoryItem, 'createdAt'>) => {
        dispatch({
            type: 'UPDATE_INVENTORY',
            payload: { ...updatedItem, createdAt: itemToEdit?.createdAt || new Date().toISOString() } as InventoryItem
        });
        toast.success("Stock updated successfully!");
        setIsModalOpen(false);
        setItemToEdit(undefined);
    };

    const handleAddBulkStock = (newItems: Omit<InventoryItem, 'createdAt'>[]) => {
        const itemsWithDate = newItems.map(item => ({
            ...item,
            createdAt: new Date().toISOString(),
        }));
        dispatch({
            type: 'ADD_BULK_INVENTORY',
            payload: itemsWithDate as InventoryItem[],
        });
        toast.success(`${newItems.length} items added successfully!`);
        setIsBulkModalOpen(false);
    };

    const handleImportFromCsv = (csvItems: Omit<InventoryItem, 'createdAt'>[]) => {
        const itemsWithDate = csvItems.map(item => ({
            ...item,
            createdAt: new Date().toISOString(),
        }));
        dispatch({
            type: 'ADD_BULK_INVENTORY',
            payload: itemsWithDate as InventoryItem[],
        });
        toast.success(`Successfully imported ${csvItems.length} items from CSV!`);
        setIsCsvModalOpen(false);
    };

    const handleDeleteStock = (id: string) => {
        const password = window.prompt('Security Check: Enter Administrator Password to delete this stock item:');
        if (password === 'tvnrd@123') {
            dispatch({ type: 'DELETE_INVENTORY', payload: id });
            toast.success("Item deleted from inventory.");
        } else if (password !== null) {
            toast.error("Access Denied: Incorrect Password.");
        }
    }

    const handleEditStock = (item: InventoryItem) => {
        setItemToEdit(item);
        setIsModalOpen(true);
    };

    const handleScanResult = (result: string) => {
        setSearchTerm(result);
        toast.success(`Scanned: ${result}`);
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
        setItemToEdit(undefined);
    };
    
    return (
        <div>
            {isScannerOpen && (
                <CameraScanner 
                    onScan={handleScanResult} 
                    onClose={() => setIsScannerOpen(false)} 
                />
            )}
            {isModalOpen && (
                <AddStockModal 
                    onSave={itemToEdit ? handleUpdateStock : handleAddStock} 
                    onClose={handleModalClose} 
                    initialData={itemToEdit}
                />
            )}
            {isBulkModalOpen && <AddBulkStockModal onSave={handleAddBulkStock} onClose={() => setIsBulkModalOpen(false)} />}
            {isCsvModalOpen && <ImportCSVModal onSave={handleImportFromCsv} onClose={() => setIsCsvModalOpen(false)} />}
            <div className="page-header">
                <h1 className="page-title">Inventory</h1>
                <div className="flex items-center gap-2">
                    <button onClick={() => setIsCsvModalOpen(true)} className="btn btn-secondary">
                        Import from CSV
                    </button>
                    <button onClick={() => { setItemToEdit(undefined); setIsModalOpen(true); }} className="btn btn-secondary">
                        Add Single Stock
                    </button>
                     <button onClick={() => setIsBulkModalOpen(true)} className="btn btn-primary">
                        Add Bulk Stock
                    </button>
                </div>
            </div>

            <div className="content-card">
                <div className="flex justify-between mb-4">
                    <div className="flex w-1/3 gap-2">
                        <input
                            type="text"
                            placeholder="Search by IMEI, model, brand..."
                            className="form-input flex-grow"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <button 
                            onClick={() => setIsScannerOpen(true)} 
                            className="btn btn-secondary px-3" 
                            title="Scan Barcode"
                        >
                            📷
                        </button>
                    </div>
                    <div className="flex items-center space-x-4">
                        <span className="font-semibold">Filter by:</span>
                        <select
                            className="form-input"
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value as any)}
                        >
                            <option value="all">All Items</option>
                            <option value="mobile">Mobiles</option>
                            <option value="accessory">Accessories</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th className="text-left py-3 px-4">ID / IMEI</th>
                                <th className="text-left py-3 px-4">Type</th>
                                <th className="text-left py-3 px-4">Name / Model</th>
                                <th className="text-left py-3 px-4">Brand</th>
                                <th className="text-center py-3 px-4">Quantity</th>
                                <th className="text-right py-3 px-4">Cost</th>
                                <th className="text-right py-3 px-4">Price</th>
                                <th className="text-center py-3 px-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredInventory.map((item) => (
                                <tr 
                                    key={item.id} 
                                    onDoubleClick={() => handleEditStock(item)}
                                    className="cursor-pointer hover:bg-indigo-50/50 transition-colors"
                                    title="Double click to edit"
                                >
                                    <td className="text-left py-3 px-4">{item.id}</td>
                                    <td className="text-left py-3 px-4 capitalize">{item.type}</td>
                                    <td className="text-left py-3 px-4">{item.name || item.model}</td>
                                    <td className="text-left py-3 px-4">{item.brand}</td>
                                    <td className="text-center py-3 px-4">{item.quantity}</td>
                                    <td className="text-right py-3 px-4">£{item.cost.toFixed(2)}</td>
                                    <td className="text-right py-3 px-4">£{item.price.toFixed(2)}</td>
                                    <td className="text-center py-3 px-4 space-x-2">
                                        <button onClick={() => handleEditStock(item)} className="text-blue-600 hover:text-blue-800 font-semibold text-xs">Edit</button>
                                        <button onClick={() => handleDeleteStock(item.id)} className="text-red-500 hover:text-red-700 font-semibold text-xs">Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredInventory.length === 0 && (
                    <p className="text-center py-8 text-gray-500">No inventory items match your search.</p>
                )}
            </div>
        </div>
    );
};

export default InventoryView;
