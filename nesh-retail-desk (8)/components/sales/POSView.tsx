
import React, { useState, useRef, useEffect } from 'react';
import { SaleItem, InventoryItem, Invoice, Catalogs } from '../../types';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';
import SaleConfirmationModal from './SaleConfirmationModal';
import EditableSelect from '../common/EditableSelect';
import CameraScanner from '../common/CameraScanner';

const POSView: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const { inventory, customers, products, catalogs } = state;

    const [cart, setCart] = useState<SaleItem[]>([]);
    const [taxRate] = useState(0); // 0% VAT
    const [discount, setDiscount] = useState(0);
    const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
    const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Card' | 'Bank Transfer' | 'Other'>('Cash');
    const [completedInvoice, setCompletedInvoice] = useState<Invoice | null>(null);
    const [servedBy, setServedBy] = useState<string>('Admin');
    const [isScannerOpen, setIsScannerOpen] = useState(false);
    const barcodeInputRef = useRef<HTMLInputElement>(null);

    const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const taxAmount = subtotal * taxRate;
    const total = subtotal + taxAmount - discount;
    
    // Auto-focus the barcode input when the component mounts or cart changes
    useEffect(() => {
        const timer = setTimeout(() => {
            if (barcodeInputRef.current && document.activeElement !== barcodeInputRef.current) {
                const activeTag = document.activeElement?.tagName;
                if (activeTag !== 'INPUT' && activeTag !== 'SELECT' && activeTag !== 'TEXTAREA') {
                    barcodeInputRef.current?.focus();
                }
            }
        }, 100);
        return () => clearTimeout(timer);
    }, [cart, completedInvoice]);

    const processScan = (scannedValue: string) => {
        if (!scannedValue) return;

        const foundItem = inventory.find(item => item.id.toLowerCase() === scannedValue.toLowerCase());
        if (foundItem) {
            const correspondingProduct = products.find(p => 
                p.make.toLowerCase() === foundItem.brand.toLowerCase() &&
                p.modelName.toLowerCase() === foundItem.model.toLowerCase()
            );

            if (correspondingProduct && !correspondingProduct.showOnPOS) {
                toast.error('This product is not enabled for POS sales.');
                return;
            }
            
            if(foundItem.quantity > 0) {
                addToCart(foundItem);
                toast.success(`Scanned: ${foundItem.name || foundItem.model}`);
            } else {
                toast.error('Item is out of stock!');
            }
        } else {
            toast.error(`Item not found! (${scannedValue})`);
        }
        
        if (barcodeInputRef.current) {
            barcodeInputRef.current.value = '';
            barcodeInputRef.current.focus();
        }
    };

    const handleBarcodeScan = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            processScan(e.currentTarget.value.trim());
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
        } else {
            toast.error('No more stock available for this item.');
        }
    };
    
    const removeFromCart = (itemId: string) => {
        setCart(cart.filter(item => item.itemId !== itemId));
    };

    const updateCartQuantity = (itemId: string, quantity: number) => {
        const stockItem = inventory.find(i => i.id === itemId);
        if (!stockItem) return;

        if (quantity > stockItem.quantity) {
            toast.error(`Not enough stock. Only ${stockItem.quantity} available.`);
            setCart(cart.map(ci => ci.itemId === itemId ? { ...ci, quantity: stockItem.quantity } : ci));
            return;
        }

        if (quantity <= 0) {
            removeFromCart(itemId);
        } else {
            setCart(cart.map(ci => ci.itemId === itemId ? { ...ci, quantity } : ci));
        }
    };
    
    const handleAddNewCatalogItem = (catalog: keyof Catalogs, value: string) => {
        dispatch({
            type: 'ADD_CATALOG_ITEM',
            payload: { catalog, value }
        });
    };

    const handleCompleteSale = () => {
        if(cart.length === 0) {
            toast.error("Cart is empty.");
            return;
        }

        const customer = customers.find(c => c.id === selectedCustomerId);
        const shortId = Math.floor(1000 + Math.random() * 9000).toString();
        const newInvoice: Invoice = {
            id: `INV-${shortId}`,
            items: cart,
            subtotal,
            tax: taxAmount,
            discount,
            total,
            createdAt: new Date().toISOString(),
            customerId: selectedCustomerId || undefined,
            customerName: customer?.name || 'Walk-in Customer',
            paymentMethod,
            servedBy
        };

        dispatch({
            type: 'COMPLETE_SALE',
            payload: { invoice: newInvoice }
        });

        toast.success(`Sale completed! Total: £${total.toFixed(2)}`);
        setCompletedInvoice(newInvoice);
        setCart([]);
        setDiscount(0);
        setSelectedCustomerId('');
        setPaymentMethod('Cash');
        if (barcodeInputRef.current) barcodeInputRef.current.value = '';
    }

    return (
        <div>
            {isScannerOpen && (
                <CameraScanner 
                    onScan={processScan} 
                    onClose={() => setIsScannerOpen(false)} 
                />
            )}
            {completedInvoice && <SaleConfirmationModal invoice={completedInvoice} onClose={() => setCompletedInvoice(null)} />}
             <div className="page-header">
                <h1 className="page-title">Point of Sale</h1>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 content-card">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="md:col-span-3">
                            <label htmlFor="barcode-scanner" className="block text-sm font-medium text-gray-700 mb-1">
                                Barcode Scanner
                            </label>
                            <div className="relative flex gap-2">
                                <div className="relative flex-grow">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-16v16M4 8h16M4 12h16M4 16h16" />
                                        </svg>
                                    </div>
                                    <input
                                        id="barcode-scanner"
                                        ref={barcodeInputRef}
                                        type="text"
                                        placeholder="Scan barcode or IMEI..."
                                        className="form-input text-lg pl-12"
                                        onKeyDown={handleBarcodeScan}
                                        autoFocus
                                        autoComplete="off"
                                    />
                                </div>
                                <button 
                                    onClick={() => setIsScannerOpen(true)}
                                    className="btn btn-secondary px-4"
                                    title="Scan with Camera"
                                >
                                    📷
                                </button>
                            </div>
                        </div>
                        <div className="md:col-span-2">
                            <label htmlFor="customer-select" className="block text-sm font-medium text-gray-700 mb-1">
                                Customer
                            </label>
                            <select 
                                id="customer-select"
                                className="form-input text-lg"
                                value={selectedCustomerId}
                                onChange={(e) => setSelectedCustomerId(e.target.value)}
                            >
                                <option value="">Select a customer (optional)</option>
                                {customers.map(customer => (
                                    <option key={customer.id} value={customer.id}>{customer.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="md:col-span-1">
                             <div className="block text-sm font-medium text-gray-700 mb-1">Served By</div>
                             <EditableSelect
                                label=""
                                options={catalogs.users}
                                value={servedBy}
                                onChange={(value) => setServedBy(value)}
                                onAddNew={(value) => handleAddNewCatalogItem('users', value)}
                                placeholder="Select User"
                                className="!text-lg"
                            />
                        </div>
                    </div>
                    
                    <div className="overflow-auto h-96 border rounded-lg border-gray-100">
                        {cart.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-gray-400">
                                <span className="text-5xl mb-2">🛒</span>
                                <p>Cart is empty. Scan an item to begin.</p>
                            </div>
                        ) : (
                        <table className="min-w-full">
                            <thead className="border-b-2 border-gray-200 bg-gray-50">
                                <tr>
                                    <th className="text-left font-semibold text-gray-600 py-2 px-4">Item</th>
                                    <th className="text-center font-semibold text-gray-600 py-2 px-2">Qty</th>
                                    <th className="text-right font-semibold text-gray-600 py-2 px-2">Price</th>
                                    <th className="text-right font-semibold text-gray-600 py-2 px-4">Total</th>
                                    <th className="text-center"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {cart.map(item => (
                                    <tr key={item.itemId} className="border-b hover:bg-gray-50">
                                        <td className="py-3 px-4 font-medium">
                                            {item.name}
                                            <div className="text-xs text-gray-400 font-normal">
                                                {item.itemId} {item.storage && `| ${item.storage}`} {item.ram && `| ${item.ram} RAM`}
                                            </div>
                                        </td>
                                        <td className="py-3 px-2 text-center">
                                            <input
                                                type="number"
                                                value={item.quantity}
                                                onChange={(e) => updateCartQuantity(item.itemId, parseInt(e.target.value) || 0)}
                                                className="form-input w-16 text-center py-1 mx-auto"
                                            />
                                        </td>
                                        <td className="py-3 px-2 text-right">£{item.price.toFixed(2)}</td>
                                        <td className="py-3 px-4 text-right font-semibold">£{(item.price * item.quantity).toFixed(2)}</td>
                                        <td className="py-3 text-center">
                                            <button onClick={() => removeFromCart(item.itemId)} className="text-red-500 hover:text-red-700 hover:bg-red-50 font-bold p-2 rounded-full transition-colors">
                                                <span className="text-xl">&times;</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        )}
                    </div>
                </div>

                <div className="col-span-1 content-card flex flex-col justify-between bg-slate-50 border-slate-200">
                    <div>
                        <h2 className="text-2xl font-semibold mb-6 border-b border-slate-200 pb-4 text-slate-800">Summary</h2>
                        <div className="space-y-4 text-lg">
                            <div className="flex justify-between items-center text-slate-600"><span>Subtotal:</span> <span className="font-semibold text-slate-800">£{subtotal.toFixed(2)}</span></div>
                            <div className="flex justify-between items-center text-slate-600"><span>Tax ({(taxRate * 100).toFixed(0)}%):</span> <span className="font-semibold text-slate-800">£{taxAmount.toFixed(2)}</span></div>
                             <div className="flex justify-between items-center text-slate-600">
                                <span>Discount:</span>
                                <div className="flex items-center">
                                    <span className="mr-2 text-gray-500">£</span>
                                    <input type="number" value={discount} onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)} className="form-input w-24 text-right py-1 border-slate-300"/>
                                </div>
                            </div>
                            
                            <div className="pt-6">
                                <label className="block text-sm font-bold text-slate-700 mb-3 uppercase tracking-wide">Payment Method</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {['Cash', 'Card', 'Bank Transfer', 'Other'].map((method) => (
                                        <label key={method} className={`flex flex-col items-center justify-center p-2 rounded-lg border cursor-pointer transition-all ${paymentMethod === method ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-sm' : 'bg-white border-gray-200 hover:border-gray-300'}`}>
                                            <input type="radio" name="payment" value={method} checked={paymentMethod === method} onChange={() => setPaymentMethod(method as any)} className="sr-only"/>
                                            <span className="font-medium">{method}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <hr className="my-6 border-slate-300 dashed"/>
                            <div className="flex justify-between text-3xl font-black items-center">
                                <span className="text-slate-700">Total:</span>
                                <span className="text-blue-600">£{total.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                    <button onClick={handleCompleteSale} className="w-full btn btn-success !py-4 !text-xl mt-8 shadow-lg shadow-green-200 hover:shadow-green-300 transform hover:-translate-y-0.5 transition-all">
                        Complete Sale
                    </button>
                </div>
            </div>
        </div>
    );
};

export default POSView;
