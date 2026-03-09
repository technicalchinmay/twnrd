
import React, { useState, useRef } from 'react';
import Modal from '../common/Modal';
import { SaleItem, InventoryItem, Invoice, Catalogs } from '../../types';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';
import Receipt from '../common/Receipt';
import EditableSelect from '../common/EditableSelect';

interface QuickSaleModalProps {
    onClose: () => void;
}

const QuickSaleModal: React.FC<QuickSaleModalProps> = ({ onClose }) => {
    const { state, dispatch } = useAppContext();
    const { inventory, products, catalogs } = state;

    const [cart, setCart] = useState<SaleItem[]>([]);
    const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Card' | 'Other'>('Cash');
    const [servedBy, setServedBy] = useState<string>('Admin');
    const barcodeInputRef = useRef<HTMLInputElement>(null);
    const [completedInvoice, setCompletedInvoice] = useState<Invoice | null>(null);
    const printRef = useRef<HTMLDivElement>(null);

    const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

    const handleBarcodeScan = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const scannedValue = e.currentTarget.value.trim();
            
            if (!scannedValue) return;

            const foundItem = inventory.find(item => item.id.toLowerCase() === scannedValue.toLowerCase());
            if (foundItem) {
                const correspondingProduct = products.find(p => 
                    p.make.toLowerCase() === foundItem.brand.toLowerCase() &&
                    p.modelName.toLowerCase() === foundItem.model.toLowerCase()
                );

                if (correspondingProduct && !correspondingProduct.showOnPOS) {
                    toast.error('This product is not enabled for POS sales.');
                    e.currentTarget.value = '';
                    return;
                }

                if(foundItem.quantity > 0) {
                    addToCart(foundItem);
                    e.currentTarget.value = '';
                    setTimeout(() => barcodeInputRef.current?.focus(), 10);
                } else {
                    toast.error('Item is out of stock!');
                    e.currentTarget.value = '';
                }
            } else {
                toast.error('Item not found!');
                e.currentTarget.value = '';
            }
        }
    };
    
    const addToCart = (item: InventoryItem) => {
        const existingCartItem = cart.find(cartItem => cartItem.itemId === item.id);
        const itemInStock = item.quantity;
        const itemInCart = existingCartItem?.quantity || 0;

        if (itemInStock > itemInCart) {
            if (existingCartItem) {
                setCart(cart.map(ci => ci.itemId === item.id ? { ...ci, quantity: ci.quantity + 1 } : ci));
            } else {
                setCart([...cart, { 
                    itemId: item.id, 
                    name: item.name || `${item.brand} ${item.model}`, 
                    quantity: 1, 
                    price: item.price,
                    color: item.color,
                    network: item.network,
                    storage: item.internalMemory,
                    ram: item.ram,
                    condition: item.conditionGrade
                }]);
            }
            toast.success(`${item.name || item.model} added to cart.`);
        } else {
            toast.error('No more stock available.');
        }
    };
    
    const removeFromCart = (itemId: string) => {
        setCart(cart.filter(item => item.itemId !== itemId));
    };

    const handleAddNewCatalogItem = (catalog: keyof Catalogs, value: string) => {
        dispatch({
            type: 'ADD_CATALOG_ITEM',
            payload: { catalog, value }
        });
    };

    const handleQuickSale = () => {
        if (cart.length === 0) {
            toast.error("Cart is empty.");
            return;
        }

        const shortId = Math.floor(1000 + Math.random() * 9000).toString();

        const invoice: Invoice = {
            id: `INV-${shortId}`,
            items: cart,
            subtotal: total,
            tax: 0,
            discount: 0,
            total,
            createdAt: new Date().toISOString(),
            customerName: 'Quick Sale',
            paymentMethod,
            servedBy
        };

        dispatch({
            type: 'COMPLETE_SALE',
            payload: {
                invoice
            }
        });

        setCompletedInvoice(invoice);
        toast.success(`Quick sale completed! Total: £${total.toFixed(2)}`);
    };

    const handlePrint = () => {
        const printContent = printRef.current?.innerHTML;
        if (printContent) {
            const printWindow = window.open('', '_blank', 'height=600,width=800');
            if(printWindow) {
                printWindow.document.write('<html><head><title>Print Invoice</title>');
                printWindow.document.write('<script src="https://cdn.tailwindcss.com"></script>');
                printWindow.document.write('<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Libre+Barcode+39&display=swap" rel="stylesheet">');
                printWindow.document.write('<style>@page { size: 80mm auto; margin: 0; } body { margin: 0; padding: 5mm; font-family: sans-serif; }</style>');
                printWindow.document.write('</head><body class="p-8 flex justify-center">');
                printWindow.document.write(printContent);
                printWindow.document.write('</body></html>');
                printWindow.document.close();
                
                setTimeout(() => {
                    printWindow.print();
                    printWindow.close();
                }, 500);
            }
        }
    };

    if (completedInvoice) {
        return (
            <Modal title="Sale Completed" onClose={onClose}>
                <div className="flex flex-col items-center space-y-6">
                     <div className="bg-gray-100 p-4 rounded-lg overflow-auto max-h-[60vh] w-full flex justify-center">
                         <div ref={printRef} className="bg-white shadow-lg">
                            <Receipt invoice={completedInvoice} />
                         </div>
                    </div>
                    <div className="flex space-x-4 w-full justify-center">
                        <button onClick={handlePrint} className="btn btn-primary text-lg px-8">Print Receipt</button>
                        <button onClick={onClose} className="btn btn-secondary text-lg px-8">Close</button>
                    </div>
                </div>
            </Modal>
        );
    }

    return (
        <Modal title="Quick Sale" onClose={onClose}>
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Scan Barcode</label>
                        <input
                            ref={barcodeInputRef}
                            type="text"
                            placeholder="Scan barcode and press Enter..."
                            className="form-input text-lg"
                            onKeyDown={handleBarcodeScan}
                            autoFocus
                            autoComplete="off"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Served By</label>
                         <EditableSelect
                            label=""
                            options={catalogs.users}
                            value={servedBy}
                            onChange={(value) => setServedBy(value)}
                            onAddNew={(value) => handleAddNewCatalogItem('users', value)}
                            placeholder="Select User"
                        />
                    </div>
                </div>
                
                <div className="max-h-60 overflow-y-auto space-y-2 p-1">
                     {cart.length > 0 ? (
                        cart.map(item => (
                             <div key={item.itemId} className="flex justify-between items-center p-2 rounded-md bg-gray-100 shadow-sm text-sm">
                                <div className="flex-grow mr-2">
                                     <span className="font-medium">{item.name}</span>
                                     <div className="text-[10px] text-gray-500">{item.storage} {item.ram && `| ${item.ram} RAM`}</div>
                                </div>
                                <div className="mr-4">
                                    <span className="text-sm text-gray-600">{item.quantity} x £{item.price.toFixed(2)}</span>
                                </div>
                                <button onClick={() => removeFromCart(item.itemId)} className="text-red-500 hover:text-red-700 font-bold px-2 py-1 rounded-full transition-colors text-lg">&times;</button>
                            </div>
                        ))
                    ) : (
                        <p className="text-gray-500 text-center py-4">Scan an item to start.</p>
                    )}
                </div>
                <div className="flex justify-between items-center text-2xl font-bold pt-4 border-t">
                     <span>Total:</span>
                     <span className="text-blue-600">£{total.toFixed(2)}</span>
                </div>
                
                <div className="pt-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                    <div className="flex space-x-4">
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input type="radio" name="qs-payment" value="Cash" checked={paymentMethod === 'Cash'} onChange={() => setPaymentMethod('Cash')} className="form-radio text-blue-600 h-5 w-5"/>
                            <span>Cash</span>
                        </label>
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input type="radio" name="qs-payment" value="Card" checked={paymentMethod === 'Card'} onChange={() => setPaymentMethod('Card')} className="form-radio text-blue-600 h-5 w-5"/>
                            <span>Card</span>
                        </label>
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input type="radio" name="qs-payment" value="Other" checked={paymentMethod === 'Other'} onChange={() => setPaymentMethod('Other')} className="form-radio text-blue-600 h-5 w-5"/>
                            <span>Other</span>
                        </label>
                    </div>
                </div>

                <div className="flex justify-end pt-4 space-x-2">
                    <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
                    <button type="button" onClick={handleQuickSale} className="btn btn-success">Complete Sale</button>
                </div>
            </div>
        </Modal>
    );
};

export default QuickSaleModal;
