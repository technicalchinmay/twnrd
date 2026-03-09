
import React from 'react';
import Modal from '../common/Modal';
import { Supplier } from '../../types';
import { useAppContext } from '../../context/AppContext';

interface SupplierDetailsModalProps {
    supplier: Supplier;
    onClose: () => void;
}

const SupplierDetailsModal: React.FC<SupplierDetailsModalProps> = ({ supplier, onClose }) => {
    const { state } = useAppContext();
    const supplierProducts = state.products.filter(p => p.supplierName === supplier.name);

    return (
        <Modal title={`Supplier Details: ${supplier.name}`} onClose={onClose} size="xl">
            <div className="space-y-6">
                <div>
                    <h3 className="text-lg font-semibold border-b pb-2 mb-2">Contact Information</h3>
                    <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                        <p><strong>Company:</strong> {supplier.name}</p>
                        <p><strong>Contact Person:</strong> {supplier.contactPerson || 'N/A'}</p>
                        <p><strong>Phone:</strong> {supplier.phone}</p>
                        <p><strong>Email:</strong> {supplier.email}</p>
                        <p className="col-span-2"><strong>Address:</strong> {supplier.address || 'N/A'}</p>
                    </div>
                </div>

                <div>
                    <h3 className="text-lg font-semibold border-b pb-2 mb-2">Products from this Supplier</h3>
                    {supplierProducts.length > 0 ? (
                        <div className="max-h-60 overflow-y-auto pr-2">
                             <table className="custom-table text-xs w-full">
                                <thead>
                                    <tr>
                                        <th className="p-2 text-left">Product Name</th>
                                        <th className="p-2 text-left">Model</th>
                                        <th className="p-2 text-center">Stock</th>
                                        <th className="p-2 text-right">Retail Price</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {supplierProducts.map(product => (
                                        <tr key={product.id}>
                                            <td className="p-2">{product.productName}</td>
                                            <td className="p-2">{product.modelName}</td>
                                            <td className="p-2 text-center">{product.totalStockAvailable}</td>
                                            <td className="p-2 text-right">£{product.retailPrice.toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-gray-500 text-sm">No products found for this supplier.</p>
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default SupplierDetailsModal;