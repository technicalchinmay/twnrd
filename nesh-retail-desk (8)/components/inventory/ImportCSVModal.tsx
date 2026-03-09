
import React, { useState } from 'react';
import Modal from '../common/Modal';
import { InventoryItem } from '../../types';
import { useAppContext } from '../../context/AppContext';

interface ImportCSVModalProps {
    onSave: (items: Omit<InventoryItem, 'createdAt'>[]) => void;
    onClose: () => void;
}

type ParsedItem = Omit<InventoryItem, 'createdAt'>;

const ImportCSVModal: React.FC<ImportCSVModalProps> = ({ onSave, onClose }) => {
    const { state } = useAppContext();
    const [parsedData, setParsedData] = useState<ParsedItem[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [fileName, setFileName] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setFileName(file.name);
        setError(null);
        setParsedData(null);

        const reader = new FileReader();
        reader.onload = (event) => {
            const text = event.target?.result as string;
            try {
                const lines = text.split(/\r\n|\n/).filter(line => line.trim() !== '');
                if (lines.length < 2) {
                    throw new Error("CSV file must have a header row and at least one data row.");
                }

                const headers = lines[0].split(',').map(h => h.trim());
                const requiredHeaders = ['id', 'type', 'brand', 'model', 'quantity', 'cost', 'price'];
                for (const rh of requiredHeaders) {
                    if (!headers.includes(rh)) {
                        throw new Error(`Missing required header column: "${rh}".`);
                    }
                }

                const data = lines.slice(1).map((line, index) => {
                    const values = line.split(',');
                    const row: any = {};
                    headers.forEach((header, i) => {
                        row[header] = values[i]?.trim() || '';
                    });

                    if (!row.id || !row.brand || !row.model) {
                        throw new Error(`Row ${index + 2}: Missing required data for id, brand, or model.`);
                    }
                    
                    const item: Partial<ParsedItem> = {
                        id: row.id,
                        type: row.type === 'accessory' ? 'accessory' : 'mobile',
                        brand: row.brand,
                        model: row.model,
                        name: row.name || '',
                        quantity: parseInt(row.quantity, 10),
                        cost: parseFloat(row.cost),
                        price: parseFloat(row.price),
                    };

                    if (isNaN(item.quantity!) || isNaN(item.cost!) || isNaN(item.price!)) {
                        throw new Error(`Row ${index + 2}: quantity, cost, and price must be valid numbers.`);
                    }
                    
                    if (row.supplierName) {
                        const supplier = state.suppliers.find(s => s.name.toLowerCase() === row.supplierName.toLowerCase());
                        item.supplier = supplier?.name || row.supplierName;
                        item.supplierId = supplier?.id;
                    }

                    return item as ParsedItem;
                });

                setParsedData(data);
            } catch (err: any) {
                setError(err.message || 'Failed to parse CSV file.');
            }
        };

        reader.onerror = () => {
            setError("Error reading the file.");
        };

        reader.readAsText(file);
    };
    
    const handleImport = () => {
        if (parsedData && parsedData.length > 0) {
            onSave(parsedData);
        }
    }

    return (
        <Modal title="Import Stock from CSV" onClose={onClose}>
            <div className="space-y-4">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
                    <h4 className="font-bold mb-2">CSV Format Instructions</h4>
                    <p>Your CSV file must have a header row with the following columns:</p>
                    <ul className="list-disc list-inside mt-1 space-y-1">
                        <li><strong>Required:</strong> `id`, `type`, `brand`, `model`, `quantity`, `cost`, `price`</li>
                        <li><strong>Optional:</strong> `name` (for accessories), `supplierName`</li>
                    </ul>
                     <p className="mt-2">The `type` column should be either `mobile` or `accessory`.</p>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Upload CSV File</label>
                    <input type="file" accept=".csv" onChange={handleFileChange} className="form-input" />
                </div>

                {error && <div className="p-3 bg-red-100 border border-red-300 text-red-800 rounded-md text-sm">{error}</div>}

                {parsedData && (
                    <div>
                        <h4 className="font-semibold text-gray-700 mb-2">Previewing {parsedData.length} items from {fileName}:</h4>
                        <div className="overflow-auto max-h-60 border rounded-lg">
                            <table className="custom-table text-xs w-full">
                                <thead>
                                    <tr>
                                        <th className="p-2">ID</th>
                                        <th className="p-2">Brand</th>
                                        <th className="p-2">Model</th>
                                        <th className="p-2">Qty</th>
                                        <th className="p-2">Price</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {parsedData.slice(0, 5).map(item => (
                                        <tr key={item.id}>
                                            <td className="p-2">{item.id}</td>
                                            <td className="p-2">{item.brand}</td>
                                            <td className="p-2">{item.model}</td>
                                            <td className="p-2 text-center">{item.quantity}</td>
                                            <td className="p-2 text-right">£{item.price.toFixed(2)}</td>
                                        </tr>
                                    ))}
                                    {parsedData.length > 5 && (
                                        <tr>
                                            <td colSpan={5} className="p-2 text-center text-gray-500">...and {parsedData.length - 5} more rows.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
                
                <div className="flex justify-end pt-4 space-x-2 border-t">
                    <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
                    <button 
                        type="button" 
                        onClick={handleImport} 
                        disabled={!parsedData || parsedData.length === 0}
                        className="btn btn-primary disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        Import {parsedData?.length || ''} Items
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default ImportCSVModal;