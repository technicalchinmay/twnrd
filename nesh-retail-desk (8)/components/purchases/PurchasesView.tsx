import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { InventoryItem, Purchase } from '../../types';
import AddPurchaseModal from './AddPurchaseModal';
import toast from 'react-hot-toast';

const PurchasesView: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [purchaseToEdit, setPurchaseToEdit] = useState<Purchase | null>(null);

    const handleSavePurchase = (formData: any, closeModal: boolean = true): { purchase: Purchase, inventoryItem: InventoryItem } | undefined => {
        if (purchaseToEdit) {
            const updatedPurchase: Purchase = {
                ...purchaseToEdit,
                imei: formData.imei,
                itemDescription: `${formData.makeManufacturer} ${formData.model}${formData.includeColorInInvoice && formData.color ? ` - ${formData.color}` : ''}`,
                customerName: formData.purchaseSource === 'customer' ? formData.customerName : `Supplier: ${formData.supplierName || 'N/A'}`,
                purchasePrice: parseFloat(formData.purchasePrice) || 0,
                purchaseSource: formData.purchaseSource,
                invoiceComments: formData.invoiceComments,
                supplierInvoicePoNo: formData.supplierInvoicePoNo,
                vat: formData.vatChecked ? parseFloat(formData.vatAmount) : 0,
                additionalCost: parseFloat(formData.additionalCost) || 0,
                purchaseDate: formData.purchaseDate,
                purchasedBy: formData.purchaseBy,
                paymentType: formData.paymentType,
                itemLocation: formData.itemLocation,
                batteryPercent: parseInt(formData.batteryPercent, 10) || undefined,
                includeBatteryInInvoice: formData.includeBatteryInInvoice,
                includeBatteryInLabel: formData.includeBatteryInLabel,
            };

            dispatch({
                type: 'UPDATE_PURCHASE',
                payload: updatedPurchase
            });
            
            const matchingInv = state.inventory.find(i => i.id === purchaseToEdit.imei);
            if (matchingInv) {
                dispatch({
                    type: 'UPDATE_INVENTORY',
                    payload: {
                        ...matchingInv,
                        id: formData.imei, 
                        brand: formData.makeManufacturer,
                        model: formData.model,
                        cost: parseFloat(formData.purchasePrice) || 0,
                        price: parseFloat(formData.retailPrice) || 0,
                        supplier: formData.purchaseSource === 'supplier' ? formData.supplierName : formData.customerName,
                        network: formData.network,
                        color: formData.color,
                        internalMemory: formData.internalMemory,
                        ram: formData.ram,
                        conditionGrade: formData.conditionGrade,
                        conditionFaultDetail: formData.conditionFaultDetail,
                        batteryPercent: parseInt(formData.batteryPercent, 10) || undefined,
                        includeBatteryInInvoice: formData.includeBatteryInInvoice,
                        includeBatteryInLabel: formData.includeBatteryInLabel,
                    }
                });
            }

            toast.success("Purchase record and stock updated.");

            if (closeModal) {
                setIsModalOpen(false);
                setPurchaseToEdit(null);
            }
            return { purchase: updatedPurchase, inventoryItem: (matchingInv || {}) as InventoryItem };
        }

        const shortId = Math.floor(1000 + Math.random() * 9000).toString();
        const purchaseId = `PUR-${shortId}`;

        const purchaseSource = formData.purchaseSource;
        const customerName = purchaseSource === 'customer' 
            ? formData.customerName 
            : `Supplier: ${formData.supplierName || 'N/A'}`;
        const supplierName = purchaseSource === 'supplier' 
            ? formData.supplierName 
            : formData.customerName;
        const customerId = purchaseSource === 'customer' ? formData.customerId : undefined;

        let itemDesc = `${formData.makeManufacturer} ${formData.model}`;
        if (formData.includeColorInInvoice && formData.color) {
            itemDesc += ` - ${formData.color}`;
        }

        const newPurchase: Purchase = {
            id: purchaseId,
            createdAt: new Date().toISOString(),
            imei: formData.imei,
            itemDescription: itemDesc,
            customerName: customerName,
            customerId: customerId,
            purchasePrice: parseFloat(formData.purchasePrice) || 0,
            purchaseSource: formData.purchaseSource,
            invoiceComments: formData.invoiceComments,
            supplierInvoicePoNo: formData.supplierInvoicePoNo,
            vat: formData.vatChecked ? parseFloat(formData.vatAmount) : 0,
            additionalCost: parseFloat(formData.additionalCost) || 0,
            purchaseDate: formData.purchaseDate,
            purchasedBy: formData.purchaseBy,
            receivedDate: formData.receivedDate,
            minAskPrice: parseFloat(formData.minAskPrice) || 0,
            paymentType: formData.paymentType,
            returnDate: formData.returnDate,
            checkMendReportId: formData.checkMendReportId,
            itemLocation: formData.itemLocation,
            countryOfOrigin: formData.countryOfOrigin,
            batteryPercent: parseInt(formData.batteryPercent, 10) || undefined,
            includeBatteryInInvoice: formData.includeBatteryInInvoice,
            includeBatteryInLabel: formData.includeBatteryInLabel,
        };
    
        const newInventoryItem: InventoryItem = {
            id: formData.imei,
            createdAt: new Date().toISOString(),
            brand: formData.makeManufacturer,
            model: formData.model,
            quantity: 1,
            cost: parseFloat(formData.purchasePrice) || 0,
            price: parseFloat(formData.retailPrice) || 0,
            supplier: supplierName,
            supplierId: formData.supplierId,
            type: 'mobile',
            itemType: formData.itemType,
            network: formData.network,
            color: formData.color,
            internalMemory: formData.internalMemory,
            ram: formData.ram,
            conditionGrade: formData.conditionGrade,
            conditionFaultDetail: formData.conditionFaultDetail,
            imei2: formData.imei2,
            sku: formData.sku,
            internalComments: formData.internalComments,
            batteryPercent: parseInt(formData.batteryPercent, 10) || undefined,
            includeBatteryInInvoice: formData.includeBatteryInInvoice,
            includeBatteryInLabel: formData.includeBatteryInLabel,
            batchNo: formData.batchNo,
            boxIncluded: formData.boxIncluded,
        };

        dispatch({
            type: 'ADD_PURCHASE',
            payload: {
                purchase: newPurchase,
                inventoryItem: newInventoryItem,
            }
        });
        toast.success("Purchase recorded and item added to inventory.");

        if (closeModal) {
            setIsModalOpen(false);
        }
        
        return { purchase: newPurchase, inventoryItem: newInventoryItem };
    }

    const handleEditPurchase = (purchase: Purchase) => {
        setPurchaseToEdit(purchase);
        setIsModalOpen(true);
    };

    const handleDeletePurchase = (id: string) => {
        const password = window.prompt('Security Check: Enter Administrator Password to delete this purchase record:');
        if (password === 'tvnrd@123') {
            dispatch({ type: 'DELETE_PURCHASE', payload: id });
            toast.success("Purchase record deleted.");
        } else if (password !== null) {
            toast.error("Access Denied: Incorrect Password.");
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setPurchaseToEdit(null);
    };

    return (
        <div>
            {isModalOpen && (
                <AddPurchaseModal 
                    onSave={handleSavePurchase} 
                    onClose={handleCloseModal} 
                    initialPurchaseData={purchaseToEdit || undefined} 
                />
            )}
            <div className="page-header">
                <h1 className="page-title">Buy / Re-Purchase</h1>
                 <button onClick={() => { setPurchaseToEdit(null); setIsModalOpen(true); }} className="btn btn-primary">
                    New Purchase
                </button>
            </div>

            <div className="content-card">
                <div className="overflow-x-auto">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Purchase ID</th>
                                <th>Date</th>
                                <th>Item</th>
                                <th>From</th>
                                <th className="text-right">Purchase Price</th>
                                <th className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {state.purchases.map((purchase) => (
                                <tr 
                                    key={purchase.id} 
                                    onDoubleClick={() => handleEditPurchase(purchase)}
                                    className="cursor-pointer hover:bg-indigo-50/50 transition-colors"
                                    title="Double click to edit"
                                >
                                    <td>{purchase.id}</td>
                                    <td>{new Date(purchase.createdAt).toLocaleDateString()}</td>
                                    <td>{purchase.itemDescription}</td>
                                    <td>{purchase.customerName}</td>
                                    <td className="text-right">£{purchase.purchasePrice.toFixed(2)}</td>
                                    <td className="text-center space-x-2">
                                        <button onClick={() => handleEditPurchase(purchase)} className="text-blue-600 hover:text-blue-800 font-semibold text-xs">Edit</button>
                                        <button onClick={() => handleDeletePurchase(purchase.id)} className="text-red-500 hover:text-red-700 font-semibold text-xs">Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                 {state.purchases.length === 0 && (
                    <p className="text-center py-8 text-gray-500">No purchases recorded.</p>
                )}
            </div>
        </div>
    );
};

export default PurchasesView;