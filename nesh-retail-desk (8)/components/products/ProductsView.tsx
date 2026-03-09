import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useAppContext } from '../../context/AppContext';
import { Product, Catalogs, InventoryItem } from '../../types';
import toast from 'react-hot-toast';
import EditableSelect from '../common/EditableSelect';
import AddStockModal from '../inventory/AddStockModal';

const initialFormState: Omit<Product, 'createdAt' | 'totalSoldCount' | 'rmaCount'> = {
    id: '',
    productName: '',
    make: '',
    itemType: 'All',
    modelName: '',
    productCode: '',
    sku: '',
    supplierName: '',
    colorFlavour: '',
    comments: '',
    totalStockAvailable: 0,
    lowStockAlertOn: 0,
    purchasePrice: 0,
    retailPrice: 0,
    minAskPrice: 0,
    category: 'VAPES',
    showOnPOS: false,
    image: '',
    firstPurchaseDate: new Date().toISOString().split('T')[0],
    supplierInvoicePoNo: '',
    supplierRef: '',
};

const FormField = ({ label, children, className = '' }: { label: string; children?: React.ReactNode; className?: string }) => (
    <div className={className}>
        <label className="text-xs font-semibold text-gray-600 block mb-1">{label}</label>
        {children}
    </div>
);

const ProductsView: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const [formState, setFormState] = useState(initialFormState);
    const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
    const [hideZeroQuantity, setHideZeroQuantity] = useState(false);
    const [itemTypeFilter, setItemTypeFilter] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
    const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
    const actionMenuRef = useRef<HTMLDivElement>(null);
    const [isAddStockModalOpen, setIsAddStockModalOpen] = useState(false);
    const [productForStockAdd, setProductForStockAdd] = useState<Product | null>(null);

    // Sync Inventory to Products on mount to ensure they match
    useEffect(() => {
        dispatch({ type: 'SYNC_PRODUCT_STOCK' });
    }, [dispatch]);

    useEffect(() => {
        if (selectedProductId) {
            const product = state.products.find(p => p.id === selectedProductId);
            if (product) {
                setFormState(product);
            }
        } else {
            setFormState(initialFormState);
        }
    }, [selectedProductId, state.products]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (actionMenuRef.current && !actionMenuRef.current.contains(event.target as Node)) {
                setIsActionMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);


    const filteredProducts = useMemo(() => {
        return state.products
            .filter(p => !hideZeroQuantity || p.totalStockAvailable > 0)
            .filter(p => itemTypeFilter === 'All' || p.itemType === itemTypeFilter)
            .filter(p => 
                p.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.make.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.modelName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.productCode.toLowerCase().includes(searchTerm.toLowerCase())
            );
    }, [state.products, hideZeroQuantity, itemTypeFilter, searchTerm]);

    const totalStock = useMemo(() => filteredProducts.reduce((sum, p) => sum + p.totalStockAvailable, 0), [filteredProducts]);
    const totalPurchaseValue = useMemo(() => filteredProducts.reduce((sum, p) => sum + (p.purchasePrice * p.totalStockAvailable), 0), [filteredProducts]);
    const totalSaleValue = useMemo(() => filteredProducts.reduce((sum, p) => sum + (p.retailPrice * p.totalStockAvailable), 0), [filteredProducts]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const isCheckbox = type === 'checkbox';
        const isNumeric = ['totalStockAvailable', 'lowStockAlertOn', 'purchasePrice', 'retailPrice', 'minAskPrice'].includes(name);

        setFormState(prev => ({
            ...prev,
            [name]: isCheckbox ? (e.target as HTMLInputElement).checked : isNumeric ? parseFloat(value) || 0 : value,
        }));
    };
    
    const handleAddNewCatalogItem = (catalog: keyof Catalogs, value: string) => {
        dispatch({
            type: 'ADD_CATALOG_ITEM',
            payload: { catalog, value }
        });
    };

    const handleClear = () => {
        setSelectedProductId(null);
        setFormState(initialFormState);
    }
    
    const handleAddNew = (e: React.FormEvent) => {
        e.preventDefault();
        if(!formState.productName || !formState.make || !formState.modelName) {
            toast.error("Product Name, Make, and Model are required.");
            return;
        }

        const actionType = selectedProductId ? 'UPDATE_PRODUCT' : 'ADD_PRODUCT';
        const shortId = Math.floor(1000 + Math.random() * 9000).toString();
        const id = selectedProductId || `SKU-${shortId}`;
        
        dispatch({
            type: actionType,
            payload: {
                ...formState,
                id,
                sku: formState.sku || id,
                createdAt: selectedProductId ? state.products.find(p=>p.id===selectedProductId)!.createdAt : new Date().toISOString(),
                totalSoldCount: selectedProductId ? state.products.find(p=>p.id===selectedProductId)!.totalSoldCount : 0,
                rmaCount: selectedProductId ? state.products.find(p=>p.id===selectedProductId)!.rmaCount : 0,
            }
        });

        toast.success(selectedProductId ? "Product updated!" : "Product added!");
        handleClear();
    }

    const handleDelete = (id: string) => {
        const password = window.prompt('Security Check: Enter Administrator Password to delete this product catalog item:');
        if (password === 'tvnrd@123') {
            dispatch({ type: 'DELETE_PRODUCT', payload: id });
            toast.success("Product deleted.");
            if(selectedProductId === id) {
                handleClear();
            }
        } else if (password !== null) {
            toast.error("Access Denied: Incorrect Password.");
        }
    }

    const handleRefresh = () => {
        dispatch({ type: 'SYNC_PRODUCT_STOCK' });
        toast.success("Products synced with inventory!");
        handleClear();
    };
    
    const handleExportToCsv = () => {
        if (filteredProducts.length === 0) {
            toast.error("No products to export.");
            return;
        }

        const headers = ['Item Make', 'Model Name', 'Product Name', 'Product Code', 'SKU', 'Total Stock', 'Low Stock Alert', 'Total Sold', 'RMA Count', 'Purchase Price', 'Retail Price', 'Min Ask Price', 'Category', 'Show on POS', 'Supplier'];
        
        const rows = filteredProducts.map(p => [
            `"${p.make}"`, `"${p.modelName}"`, `"${p.productName}"`, `"${p.productCode}"`, `"${p.sku}"`,
            p.totalStockAvailable, p.lowStockAlertOn, p.totalSoldCount, p.rmaCount,
            p.purchasePrice, p.retailPrice, p.minAskPrice,
            `"${p.category}"`, p.showOnPOS, `"${p.supplierName || ''}"`
        ].join(','));

        const csvContent = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `products-export-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success("Products exported to CSV!");
    };
    
    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedProductIds(filteredProducts.map(p => p.id));
        } else {
            setSelectedProductIds([]);
        }
    };
    
    const handleSelectRow = (id: string) => {
        setSelectedProductIds(prev => 
            prev.includes(id) ? prev.filter(pid => pid !== id) : [...prev, id]
        );
    };
    
    const handleDeleteSelected = () => {
        if (selectedProductIds.length === 0) {
            toast.error("No products selected.");
            return;
        }
        const password = window.prompt(`Security Check: Enter Administrator Password to bulk delete ${selectedProductIds.length} products:`);
        if (password === 'tvnrd@123') {
            dispatch({ type: 'DELETE_BULK_PRODUCTS', payload: selectedProductIds });
            toast.success(`${selectedProductIds.length} products deleted.`);
            setSelectedProductIds([]);
            setIsActionMenuOpen(false);
        } else if (password !== null) {
            toast.error("Access Denied: Incorrect Password.");
        }
    };
    
    const handleUpdatePosStatusSelected = (showOnPOS: boolean) => {
         if (selectedProductIds.length === 0) {
            toast.error("No products selected.");
            return;
        }
        dispatch({ type: 'UPDATE_BULK_PRODUCTS_POS_STATUS', payload: { ids: selectedProductIds, showOnPOS } });
        toast.success(`Updated ${selectedProductIds.length} products.`);
        setSelectedProductIds([]);
        setIsActionMenuOpen(false);
    };

    const handleOpenAddStockModal = (product: Product) => {
        setProductForStockAdd(product);
        setIsAddStockModalOpen(true);
    };

    const handleAddStock = (newItem: Omit<InventoryItem, 'createdAt'>) => {
        dispatch({
            type: 'ADD_INVENTORY',
            payload: { ...newItem, createdAt: new Date().toISOString() },
        });
        toast.success("Stock added successfully!");
        setIsAddStockModalOpen(false);
        setProductForStockAdd(null);
    };

    const initialStockData = useMemo((): Partial<Omit<InventoryItem, 'createdAt'>> | undefined => {
        if (!productForStockAdd) return undefined;
        return {
            brand: productForStockAdd.make,
            model: productForStockAdd.modelName,
            price: productForStockAdd.retailPrice,
            cost: productForStockAdd.purchasePrice,
            supplier: productForStockAdd.supplierName,
            supplierId: productForStockAdd.supplierId,
            type: productForStockAdd.category === 'Accessories' ? 'accessory' : 'mobile',
        };
    }, [productForStockAdd]);


    return (
        <div className="flex flex-col h-full gap-4">
            {isAddStockModalOpen && (
                <AddStockModal 
                    onClose={() => setIsAddStockModalOpen(false)}
                    onSave={handleAddStock}
                    initialData={initialStockData}
                />
            )}
            <h1 className="text-base text-gray-700 font-semibold">
                Product Catalog & Bulk Management
            </h1>
            
            <form onSubmit={handleAddNew} className="content-card">
                <h2 className="text-base font-semibold mb-3">{selectedProductId ? 'Edit Product' : 'Create New Product Record'}</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                    {/* Left Column */}
                    <div className="space-y-2">
                        <div className="grid grid-cols-3 gap-2">
                            <FormField label="Product Name" className="col-span-1"><input name="productName" value={formState.productName} onChange={handleChange} className="form-input py-1 px-2 text-sm" placeholder="e.g. Samsung S23 Screen" /></FormField>
                            <EditableSelect
                                label="Make/Manufacturer"
                                options={state.catalogs.manufacturers}
                                value={formState.make}
                                onChange={(value) => setFormState(p => ({ ...p, make: value }))}
                                onAddNew={(value) => handleAddNewCatalogItem('manufacturers', value)}
                                className="col-span-1"
                            />
                             <EditableSelect
                                label="Item Type"
                                options={state.catalogs.itemTypes}
                                value={formState.itemType}
                                onChange={(value) => setFormState(p => ({ ...p, itemType: value }))}
                                onAddNew={(value) => handleAddNewCatalogItem('itemTypes', value)}
                                className="col-span-1"
                            />
                        </div>
                         <div className="grid grid-cols-3 gap-2">
                            <FormField label="Model"><input name="modelName" value={formState.modelName} onChange={handleChange} className="form-input py-1 px-2 text-sm" placeholder="e.g. S23 Ultra" /></FormField>
                            <FormField label="Product Code"><input name="productCode" value={formState.productCode} onChange={handleChange} className="form-input py-1 px-2 text-sm" /></FormField>
                            <FormField label="SKU"><input name="sku" value={formState.sku} onChange={handleChange} className="form-input py-1 px-2 text-sm" /></FormField>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                           <FormField label="Supplier">
                                <select name="supplierName" value={formState.supplierName} onChange={handleChange} className="form-input text-sm py-1.5 px-2">
                                    <option value="">None</option>
                                    {state.suppliers.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                                </select>
                           </FormField>
                            <EditableSelect
                                label="Color/Flavour"
                                options={state.catalogs.colors}
                                value={formState.colorFlavour || ''}
                                onChange={(value) => setFormState(p => ({ ...p, colorFlavour: value }))}
                                onAddNew={(value) => handleAddNewCatalogItem('colors', value)}
                                placeholder="Select color..."
                            />
                        </div>
                         <FormField label="Comments"><input name="comments" value={formState.comments} onChange={handleChange} className="form-input py-1 px-2 text-sm" /></FormField>
                    </div>
                    {/* Right Column */}
                    <div className="grid grid-cols-3 gap-2">
                       <div className="space-y-2 col-span-2">
                           <div className="grid grid-cols-2 gap-2">
                                <FormField label="Total Stock Available"><input name="totalStockAvailable" value={formState.totalStockAvailable} onChange={handleChange} type="number" className="form-input py-1 px-2 text-sm bg-gray-100" readOnly /></FormField>
                                <FormField label="Low Stock Alert On"><input name="lowStockAlertOn" value={formState.lowStockAlertOn} onChange={handleChange} type="number" className="form-input py-1 px-2 text-sm" /></FormField>
                            </div>
                             <div className="grid grid-cols-2 gap-2">
                                <FormField label="Purchase Price (per item)"><input name="purchasePrice" value={formState.purchasePrice} onChange={handleChange} type="number" step="0.01" className="form-input py-1 px-2 text-sm" /></FormField>
                                <EditableSelect
                                    label="Category"
                                    options={state.catalogs.categories}
                                    value={formState.category}
                                    onChange={(value) => setFormState(p => ({ ...p, category: value }))}
                                    onAddNew={(value) => handleAddNewCatalogItem('categories', value)}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-2 items-center">
                                <FormField label="Retail Price (per item)"><input name="retailPrice" value={formState.retailPrice} onChange={handleChange} type="number" step="0.01" className="form-input py-1 px-2 text-sm" /></FormField>
                                 <label className="flex items-center mt-4 text-xs font-bold text-indigo-600"><input name="showOnPOS" checked={formState.showOnPOS} onChange={handleChange} type="checkbox" className="mr-2 h-4 w-4" />Enabled on POS</label>
                            </div>
                             <FormField label="Minimum Price (per item)"><input name="minAskPrice" value={formState.minAskPrice} onChange={handleChange} type="number" step="0.01" className="form-input py-1 px-2 text-sm" /></FormField>
                       </div>
                        <div className="col-span-1 space-y-2">
                             <div className="h-24 w-full bg-slate-100 border-2 border-dashed border-slate-200 rounded-md flex flex-col items-center justify-center">
                                <button type="button" className="text-[10px] btn btn-secondary !py-1 !px-2 uppercase font-black">Select Image</button>
                                <button type="button" className="text-[9px] mt-1 text-red-500 font-bold uppercase">Remove</button>
                             </div>
                             <FormField label="First Purchase Date"><input name="firstPurchaseDate" value={formState.firstPurchaseDate} onChange={handleChange} type="date" className="form-input py-1 px-2 text-sm" /></FormField>
                        </div>
                    </div>
                </div>
                 <div className="mt-4 pt-4 border-t flex items-center gap-2">
                    <button type="submit" className="btn btn-primary">{selectedProductId ? "Update Product" : "Add Product"}</button>
                    <button type="button" onClick={handleClear} className="btn btn-secondary">Clear Form</button>
                 </div>
            </form>

            <div className="content-card flex-grow flex flex-col">
                <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <div className="relative flex-grow">
                             <input 
                                type="text" 
                                placeholder="Search products..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="form-input py-1.5 pl-8 text-sm"
                            />
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 opacity-40">🔍</span>
                        </div>
                        <select value={itemTypeFilter} onChange={e => setItemTypeFilter(e.target.value)} className="form-input py-1.5 px-2 text-sm w-32">
                             {['All', ...state.catalogs.itemTypes.filter(i => i !== 'All')].map(it => <option key={it} value={it}>{it}</option>)}
                        </select>
                    </div>
                    
                    <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                        <label className="flex items-center text-xs font-semibold mr-2 cursor-pointer">
                            <input type="checkbox" checked={hideZeroQuantity} onChange={(e) => setHideZeroQuantity(e.target.checked)} className="mr-2 h-4 w-4" />
                            Hide Zero Stock
                        </label>
                        
                        <div className="relative" ref={actionMenuRef}>
                            <button 
                                type="button" 
                                onClick={() => setIsActionMenuOpen(prev => !prev)}
                                className="btn btn-secondary !py-1 text-sm font-bold"
                            >
                                Bulk Actions ▾
                            </button>
                            {isActionMenuOpen && (
                                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl z-20 border border-slate-200 overflow-hidden py-1">
                                    <button onClick={handleDeleteSelected} disabled={selectedProductIds.length === 0} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-30 flex items-center gap-2"><span>🗑️</span> Delete Selected</button>
                                    <button onClick={() => handleUpdatePosStatusSelected(true)} disabled={selectedProductIds.length === 0} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-30 flex items-center gap-2"><span>✅</span> Enable on POS</button>
                                    <button onClick={() => handleUpdatePosStatusSelected(false)} disabled={selectedProductIds.length === 0} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-30 flex items-center gap-2"><span>🚫</span> Disable from POS</button>
                                </div>
                            )}
                        </div>
                        <button type="button" onClick={handleExportToCsv} className="btn btn-secondary !py-1 text-sm">Export</button>
                        <button type="button" onClick={handleRefresh} className="btn btn-primary !py-1 text-sm">Sync Inventory</button>
                    </div>
                </div>

                <div className="overflow-auto flex-grow -mx-6 -mb-6 px-6 pb-6">
                    <table className="custom-table text-xs">
                        <thead className="sticky top-0 bg-slate-50 z-10">
                            <tr>
                                <th className="p-2 w-10">
                                    <input 
                                        type="checkbox" 
                                        onChange={handleSelectAll} 
                                        checked={filteredProducts.length > 0 && selectedProductIds.length === filteredProducts.length}
                                    />
                                </th>
                                <th className="p-2 text-left">Make</th>
                                <th className="p-2 text-left">Model</th>
                                <th className="p-2 text-left">Product Name</th>
                                <th className="p-2 text-left">SKU</th>
                                <th className="p-2 text-center">Stock</th>
                                <th className="p-2 text-center">Sold</th>
                                <th className="p-2 text-right">Purchase</th>
                                <th className="p-2 text-right">Retail</th>
                                <th className="p-2 text-left">Category</th>
                                <th className="p-2 text-center">POS</th>
                                <th className="p-2 text-center w-16">Stock In</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                            {filteredProducts.map(p => (
                                <tr 
                                    key={p.id} 
                                    onClick={() => setSelectedProductId(p.id)} 
                                    className={`cursor-pointer transition-colors ${selectedProductId === p.id ? 'bg-indigo-50 ring-1 ring-inset ring-indigo-200' : 'hover:bg-slate-50'}`}
                                >
                                    <td className="p-2 text-center border-b" onClick={e => e.stopPropagation()}>
                                        <input 
                                            type="checkbox" 
                                            checked={selectedProductIds.includes(p.id)}
                                            onChange={() => handleSelectRow(p.id)}
                                        />
                                    </td>
                                    <td className="p-2 border-b font-semibold">{p.make}</td>
                                    <td className="p-2 border-b">{p.modelName}</td>
                                    <td className="p-2 border-b text-indigo-700 font-bold">{p.productName}</td>
                                    <td className="p-2 border-b font-mono opacity-60">{p.sku}</td>
                                    <td className={`p-2 border-b text-center font-black ${p.totalStockAvailable <= p.lowStockAlertOn ? 'text-red-600 animate-pulse' : 'text-slate-900'}`}>
                                        {p.totalStockAvailable}
                                    </td>
                                    <td className="p-2 border-b text-center text-slate-500 font-bold">{p.totalSoldCount}</td>
                                    <td className="p-2 border-b text-right opacity-60">£{p.purchasePrice.toFixed(2)}</td>
                                    <td className="p-2 border-b text-right font-black">£{p.retailPrice.toFixed(2)}</td>
                                    <td className="p-2 border-b uppercase text-[10px] font-black tracking-tighter opacity-50">{p.category}</td>
                                    <td className="p-2 border-b text-center">
                                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-black uppercase ${p.showOnPOS ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
                                            {p.showOnPOS ? 'ON' : 'OFF'}
                                        </span>
                                    </td>
                                    <td className="p-2 border-b text-center" onClick={e => e.stopPropagation()}>
                                        <button 
                                            onClick={() => handleOpenAddStockModal(p)} 
                                            className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xl shadow-lg shadow-indigo-100 hover:scale-110 active:scale-95 transition-transform"
                                        >
                                            +
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredProducts.length === 0 && (
                        <div className="py-20 text-center text-slate-400">
                            <div className="text-4xl mb-2">🔎</div>
                            <p className="font-bold">No products found matching your criteria.</p>
                            <p className="text-xs">Try clearing your search or syncing inventory.</p>
                        </div>
                    )}
                </div>
                 <div className="border-t pt-4 mt-auto flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
                    <div className="flex gap-4">
                        <span>Items: <span className="text-slate-900">{filteredProducts.length}</span></span>
                        <span>Stock Units: <span className="text-slate-900">{totalStock}</span></span>
                    </div>
                    <div className="flex gap-6">
                        <span>Inv. Cost: <span className="text-slate-900 text-sm">£{totalPurchaseValue.toFixed(2)}</span></span>
                        <span>Potential Rev: <span className="text-indigo-600 text-sm">£{totalSaleValue.toFixed(2)}</span></span>
                    </div>
                 </div>
            </div>
        </div>
    );
};

export default ProductsView;
