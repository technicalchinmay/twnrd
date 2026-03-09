import React, { useState, useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

const StockCheckView: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const [physicalCounts, setPhysicalCounts] = useState<{ [id: string]: string }>({});
    const [searchTerm, setSearchTerm] = useState('');

    const filteredInventory = useMemo(() => {
        return state.inventory.filter(item => 
            item.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (item.name && item.name.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    }, [state.inventory, searchTerm]);

    const handleCountChange = (id: string, value: string) => {
        setPhysicalCounts(prev => ({
            ...prev,
            [id]: value,
        }));
    };

    const handleSaveChanges = () => {
        const adjustments = Object.entries(physicalCounts)
            .map(([inventoryId, physicalCountStr]) => {
                const physicalCount = parseInt(physicalCountStr as string, 10);
                if (isNaN(physicalCount)) return null;

                const item = state.inventory.find(i => i.id === inventoryId);
                if (!item || item.quantity === physicalCount) return null;

                return { inventoryId, newQuantity: physicalCount };
            })
            .filter((adj): adj is { inventoryId: string; newQuantity: number } => adj !== null);

        if (adjustments.length === 0) {
            toast.error("No changes to save.");
            return;
        }

        dispatch({
            type: 'ADJUST_INVENTORY_QUANTITIES',
            payload: adjustments,
        });

        toast.success(`${adjustments.length} item(s) have been adjusted.`);
        setPhysicalCounts({});
    };

    const getDiscrepancy = (systemCount: number, physicalCountStr: string | undefined) => {
        if (physicalCountStr === undefined || physicalCountStr === '') return null;
        const physicalCount = parseInt(physicalCountStr, 10);
        if (isNaN(physicalCount)) return null;
        return physicalCount - systemCount;
    };
    
    const getDiscrepancyColor = (discrepancy: number | null) => {
        if (discrepancy === null || discrepancy === 0) return '';
        return discrepancy > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
    };

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Stock Check</h1>
                <div className="flex items-center gap-2">
                    <button onClick={handleSaveChanges} className="btn btn-primary">
                        Apply Adjustments
                    </button>
                </div>
            </div>

            <div className="content-card">
                <div className="flex justify-between mb-4">
                    <input
                        type="text"
                        placeholder="Search by IMEI, model, brand..."
                        className="form-input w-1/3"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="overflow-auto max-h-[65vh]">
                    <table className="custom-table">
                        <thead className="sticky top-0 bg-gray-100 z-10">
                            <tr>
                                <th className="text-left py-3 px-4">ID / IMEI</th>
                                <th className="text-left py-3 px-4">Name / Model</th>
                                <th className="text-left py-3 px-4">Brand</th>
                                <th className="text-center py-3 px-4">System Qty</th>
                                <th className="text-center py-3 px-4 w-40">Physical Qty</th>
                                <th className="text-center py-3 px-4">Discrepancy</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredInventory.map((item) => {
                                const discrepancy = getDiscrepancy(item.quantity, physicalCounts[item.id]);
                                const discrepancyColor = getDiscrepancyColor(discrepancy);
                                return (
                                    <tr key={item.id} className={`${discrepancyColor}`}>
                                        <td className="text-left py-2 px-4">{item.id}</td>
                                        <td className="text-left py-2 px-4">{item.name || item.model}</td>
                                        <td className="text-left py-2 px-4">{item.brand}</td>
                                        <td className="text-center py-2 px-4 font-semibold">{item.quantity}</td>
                                        <td className="py-2 px-4 text-center">
                                            <input
                                                type="number"
                                                className="form-input text-center w-full py-1"
                                                value={physicalCounts[item.id] ?? ''}
                                                onChange={(e) => handleCountChange(item.id, e.target.value)}
                                                placeholder="Enter count..."
                                            />
                                        </td>
                                        <td className="text-center py-2 px-4 font-bold">
                                            {discrepancy !== null ? discrepancy : '-'}
                                        </td>
                                    </tr>
                                )
                            })}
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

export default StockCheckView;