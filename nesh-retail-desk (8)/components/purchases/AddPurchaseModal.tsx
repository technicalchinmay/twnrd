import React, { useState, useEffect, useRef, useMemo } from 'react';
import Modal from '../common/Modal';
import { InventoryItem, Catalogs, Purchase, Customer, Supplier, Invoice } from '../../types';
import { useAppContext } from '../../context/AppContext';
import EditableSelect from '../common/EditableSelect';
import toast from 'react-hot-toast';
import CameraScanner from '../common/CameraScanner';
import AddCustomerModal from '../customers/AddCustomerModal';
import AddSupplierModal from '../suppliers/AddSupplierModal';
import PurchaseReceipt from '../common/PurchaseReceipt';
import ReactDOMServer from 'react-dom/server';

interface AddPurchaseModalProps {
    onSave: (formData: any, closeModal?: boolean) => { purchase: Purchase, inventoryItem: InventoryItem } | undefined;
    onClose: () => void;
    initialPurchaseData?: Purchase;
}

const today = new Date().toISOString().split('T')[0];

const initialFormData = {
    makeManufacturer: '',
    itemType: 'Mobile',
    model: '',
    purchaseSource: 'supplier' as 'supplier' | 'customer',
    supplierId: '',
    supplierName: '',
    customerId: '',
    customerName: '',
    network: '',
    color: '',
    includeColorInInvoice: false,
    includeBatteryInInvoice: false,
    includeBatteryInLabel: false,
    internalMemory: '',
    ram: '',
    conditionGrade: '',
    conditionFaultDetail: '',
    imei: '',
    imei2: '',
    sku: '',
    internalComments: '',
    invoiceComments: '',
    batteryPercent: '',
    batchNo: '',
    supplierInvoicePoNo: '',
    boxIncluded: false,
    purchasePrice: 0,
    vatChecked: false,
    vatAmount: 0.00,
    additionalCost: 0,
    purchaseDate: today,
    purchaseBy: 'Admin',
    receivedDate: today,
    retailPrice: 0,
    minAskPrice: 0,
    buyAmountChecked: false,
    buyAmount: -0,
    paymentType: 'Cash' as 'Cash' | 'Card' | 'Bank Transfer' | 'Other',
    returnDate: '',
    checkMendReportId: '',
    itemLocation: '',
    countryOfOrigin: 'United Kingdom',
};

const FormSection = ({ title, children, className = '' }: { title?: string; children?: React.ReactNode; className?: string }) => (
    <div className={`bg-white p-5 rounded-xl border border-slate-200 shadow-sm ${className}`}>
        {title && <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide mb-4 border-b border-slate-100 pb-2">{title}</h3>}
        <div className="space-y-4">
            {children}
        </div>
    </div>
);

const FormField = ({ label, children, className = '', required = false }: { label: string; children?: React.ReactNode; className?: string; required?: boolean }) => (
    <div className={className}>
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 block">
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        {children}
    </div>
);

const ActionButton = ({ icon, label, subLabel, onClick, disabled = false, primary = false, danger = false }: { icon: string; label: string; subLabel?: string; onClick: () => void; disabled?: boolean; primary?: boolean; danger?: boolean }) => {
    let bgClass = "bg-white hover:bg-slate-50 border-slate-200 text-slate-700";
    let iconClass = "text-slate-400 bg-slate-50";
    
    if (primary) {
        bgClass = "bg-indigo-600 hover:bg-indigo-700 border-indigo-600 text-white";
        iconClass = "text-indigo-600 bg-white";
    } else if (danger) {
        bgClass = "bg-white hover:bg-red-50 border-slate-200 text-red-600";
        iconClass = "text-red-500 bg-red-50";
    }

    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`w-full flex items-center p-3 rounded-xl transition-all duration-200 border shadow-sm group ${bgClass} disabled:opacity-50 disabled:cursor-not-allowed text-left`}
        >
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl mr-3 flex-shrink-0 transition-colors ${iconClass}`}>
                {icon}
            </div>
            <div className="flex-grow">
                <p className="font-bold text-sm leading-tight">{label}</p>
                {subLabel && <p className={`text-[10px] uppercase tracking-wide ${primary ? 'text-indigo-200' : 'text-slate-400'}`}>{subLabel}</p>}
            </div>
        </button>
    );
};

const AddPurchaseModal: React.FC<AddPurchaseModalProps> = ({ onSave, onClose, initialPurchaseData }) => {
    const [formData, setFormData] = useState(initialFormData);
    const { state: { customers, suppliers, catalogs, inventory, invoices, purchases }, dispatch } = useAppContext();
    
    const [activeScanField, setActiveScanField] = useState<'imei' | 'imei2' | null>(null);

    const [isAddSupplierModalOpen, setIsAddSupplierModalOpen] = useState(false);
    const [isAddCustomerModalOpen, setIsAddCustomerModalOpen] = useState(false);
    
    const [itemToPrintLabel, setItemToPrintLabel] = useState<InventoryItem | null>(null);
    const [labelType, setLabelType] = useState<'price_tag_62mm' | null>(null);

    const initialDataLoaded = useRef(false);

    const deviceHistory = useMemo(() => {
        if (!formData.imei || formData.imei.length < 5) return null;
        const historySales = invoices.filter(inv => inv.items.some(item => item.itemId === formData.imei));
        const historyPurchases = purchases.filter(pur => pur.imei === formData.imei);
        const lastInventoryRecord = inventory.find(i => i.id === formData.imei);
        if (historySales.length === 0 && historyPurchases.length === 0 && !lastInventoryRecord) return null;
        return {
            sales: historySales,
            purchases: historyPurchases,
            lastInventoryRecord,
            latestSale: historySales.length > 0 ? historySales.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0] : null,
            latestPurchase: historyPurchases.length > 0 ? historyPurchases.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0] : null
        };
    }, [formData.imei, invoices, purchases, inventory]);

    const handleRestoreSpecs = () => {
        if (!deviceHistory) return;
        const record = deviceHistory.lastInventoryRecord || null;
        if (record) {
            setFormData(prev => ({
                ...prev,
                makeManufacturer: record.brand,
                model: record.model,
                network: record.network || '',
                color: record.color || '',
                internalMemory: record.internalMemory || '',
                ram: record.ram || '',
                conditionGrade: record.conditionGrade || '',
                batteryPercent: record.batteryPercent?.toString() || '',
                includeBatteryInInvoice: record.includeBatteryInInvoice || false,
                includeBatteryInLabel: record.includeBatteryInLabel || false,
            }));
            toast.success("Specs restored from history!");
        }
    };

    useEffect(() => {
        if (initialPurchaseData && !initialDataLoaded.current) {
            const matchingInv = inventory.find(i => i.id === initialPurchaseData.imei);
            const isCustomerSource = initialPurchaseData.purchaseSource === 'customer';
            let brand = matchingInv?.brand || '';
            let model = matchingInv?.model || '';
            if (!brand && initialPurchaseData.itemDescription) {
                const parts = initialPurchaseData.itemDescription.split(' ');
                brand = parts[0] || '';
                model = parts.slice(1).join(' ').split(' - ')[0] || '';
            }
            setFormData({
                ...initialFormData,
                makeManufacturer: brand,
                model: model,
                imei: initialPurchaseData.imei,
                purchaseSource: initialPurchaseData.purchaseSource || 'supplier',
                purchasePrice: initialPurchaseData.purchasePrice,
                purchaseDate: initialPurchaseData.purchaseDate || today,
                purchaseBy: initialPurchaseData.purchasedBy || 'Admin',
                paymentType: initialPurchaseData.paymentType || 'Cash',
                invoiceComments: initialPurchaseData.invoiceComments || '',
                supplierInvoicePoNo: initialPurchaseData.supplierInvoicePoNo || '',
                vatChecked: (initialPurchaseData.vat ?? 0) > 0,
                vatAmount: initialPurchaseData.vat || 0,
                additionalCost: initialPurchaseData.additionalCost || 0,
                itemLocation: initialPurchaseData.itemLocation || '',
                customerName: isCustomerSource ? initialPurchaseData.customerName : '',
                supplierName: !isCustomerSource ? initialPurchaseData.customerName.replace('Supplier: ', '') : '',
                customerId: initialPurchaseData.customerId || '',
                retailPrice: matchingInv?.price || 0,
                color: matchingInv?.color || '',
                network: matchingInv?.network || '',
                internalMemory: matchingInv?.internalMemory || '',
                ram: matchingInv?.ram || '',
                conditionGrade: matchingInv?.conditionGrade || '',
                conditionFaultDetail: matchingInv?.conditionFaultDetail || '',
                checkMendReportId: initialPurchaseData.checkMendReportId || '',
                batteryPercent: matchingInv?.batteryPercent?.toString() || initialPurchaseData.batteryPercent?.toString() || '',
                includeBatteryInInvoice: initialPurchaseData.includeBatteryInInvoice || false,
                includeBatteryInLabel: initialPurchaseData.includeBatteryInLabel || false,
            });
            initialDataLoaded.current = true;
        }
    }, [initialPurchaseData, inventory]);

    // Enhanced Apple auto-detect
    useEffect(() => {
        if (formData.makeManufacturer && formData.makeManufacturer.toLowerCase() === 'apple') {
            setFormData(prev => ({
                ...prev,
                includeBatteryInInvoice: true,
                includeBatteryInLabel: true
            }));
        }
    }, [formData.makeManufacturer]);
    
    const handleAddNewCatalogItem = (catalog: keyof Catalogs, value: string) => {
        dispatch({ type: 'ADD_CATALOG_ITEM', payload: { catalog, value } });
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const { checked } = e.target as HTMLInputElement;
            setFormData(prev => ({ ...prev, [name]: checked }));
        } else if (name === 'supplierId') {
            const supplier = suppliers.find(s => s.id === value);
            setFormData(prev => ({ ...prev, supplierId: value, supplierName: supplier?.name || '' }));
        } else if (name === 'customerId') {
            const customer = customers.find(c => c.id === value);
            setFormData(prev => ({ ...prev, customerId: value, customerName: customer?.name || '' }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const validateForm = () => {
        if (!formData.imei || !formData.makeManufacturer || !formData.model) {
            toast.error('Required: IMEI, Make, and Model.');
            return false;
        }
        return true;
    }
    
    const handleSave = () => {
        if (!validateForm()) return;
        onSave(formData, true);
    };

    const handleSaveAndPrintInvoice = () => {
        if (!validateForm()) return;
        const result = onSave(formData, false);
        if (result) printPurchaseReceipt(result.purchase, result.inventoryItem);
    };

    const printPurchaseReceipt = (purchase: Purchase, inventoryItem: InventoryItem) => {
        const html = ReactDOMServer.renderToString(<PurchaseReceipt purchase={purchase} inventoryItem={inventoryItem} />);
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write('<!DOCTYPE html><html><head><title>Purchase Voucher</title><script src="https://cdn.tailwindcss.com"></script>');
            printWindow.document.write('<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap" rel="stylesheet">');
            printWindow.document.write('<style>@page { size: 80mm auto; margin: 0; } body { padding: 5mm; margin: 0; } img { filter: brightness(0); }</style>');
            printWindow.document.write('</head><body>');
            printWindow.document.write(html);
            printWindow.document.write('</body></html>');
            printWindow.document.close();
            setTimeout(() => { printWindow.print(); printWindow.close(); }, 1200);
        }
    };

    const handleSaveAndPrintLabel = (type: 'price_tag_62mm') => {
        if (!validateForm()) return;
        const result = onSave(formData, false);
        if (result) {
            setItemToPrintLabel(result.inventoryItem);
            setLabelType(type);
        }
    };

    const handleDuplicate = () => {
        setFormData(prev => ({ ...prev, imei: '', imei2: '', sku: '', internalComments: '', invoiceComments: '', checkMendReportId: '', }));
        toast.success("Form duplicated. Please enter new IMEI.");
    };

    const handleScanResult = (result: string) => {
        if (activeScanField) {
            setFormData(prev => ({ ...prev, [activeScanField]: result }));
            toast.success(`Scanned ${activeScanField.toUpperCase()}: ${result}`);
        }
    };

    const handleSaveNewCustomer = (customerData: Omit<Customer, 'id' | 'createdAt'>) => {
        const shortId = Math.floor(1000 + Math.random() * 9000).toString();
        const newId = `CUST-${shortId}`;
        const newCustomer: Customer = { ...customerData, id: newId, createdAt: new Date().toISOString() };
        dispatch({ type: 'ADD_CUSTOMER', payload: { ...newCustomer } });
        toast.success('Customer added successfully!');
        setFormData(prev => ({ ...prev, customerId: newId, customerName: newCustomer.name }));
        setIsAddCustomerModalOpen(false);
    };

    const handleSaveNewSupplier = (supplierData: Omit<Supplier, 'id' | 'createdAt'>) => {
        const shortId = Math.floor(1000 + Math.random() * 9000).toString();
        const newId = `SUP-${shortId}`;
        const newSupplier: Supplier = { ...supplierData, id: newId, createdAt: new Date().toISOString() };
        dispatch({ type: 'ADD_SUPPLIER', payload: { ...newSupplier } });
        toast.success('Supplier added successfully!');
        setFormData(prev => ({ ...prev, supplierId: newId, supplierName: newSupplier.name }));
        setIsAddSupplierModalOpen(false);
    };

    useEffect(() => {
        if (itemToPrintLabel && labelType) {
            const printWindow = window.open('', '_blank', 'width=600,height=800');
            if (printWindow) {
                // Logic: If whole number, hide decimals. Else show 2 decimals.
                const rawPrice = itemToPrintLabel.price;
                const formattedPriceValue = rawPrice % 1 === 0 
                    ? rawPrice.toFixed(0) 
                    : rawPrice.toFixed(2);

                printWindow.document.write(`
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <title>Label 62mm x 52mm</title>
                        <meta charset="UTF-8">
                        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap" rel="stylesheet">
                        <style>
                            * { margin: 0 !important; padding: 0 !important; box-sizing: border-box !important; }
                            @page { size: 62mm 52mm !important; margin: 0 !important; }
                            html, body { width: 62mm !important; height: 52mm !important; background: white !important; color: black !important; font-family: "Inter", sans-serif; overflow: hidden !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                            .print-wrap { width: 62mm !important; height: 52mm !important; display: flex; flex-direction: column; padding: 1.5mm !important; position: relative; }
                            
                            /* Utilizing Blank Space: increased height of top-row to optimize layout */
                            .top-row { display: flex; justify-content: space-between; align-items: flex-start; height: 23mm; overflow: visible; margin-bottom: 0.5mm !important; }
                            .model-info { flex: 1; display: flex; flex-direction: column; overflow: visible; padding-right: 0.5mm; }
                            
                            .brand-name { font-size: 3.5mm; font-weight: 900; line-height: 1.1; text-transform: uppercase; margin-bottom: 0.2mm !important; }
                            
                            /* Flexible sizing for model name to utilize blank space and prevent cutting */
                            .model-name { font-size: 4mm; font-weight: 900; line-height: 1; text-transform: uppercase; max-height: 13mm; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; }
                            
                            /* Storage section utilizes space efficiently without overlapping line */
                            .storage-val { font-size: 7.2mm; font-weight: 900; line-height: 1; text-transform: uppercase; margin-top: 0.8mm !important; letter-spacing: -0.4mm; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
                            
                            .price-group { width: 29mm; display: flex; flex-direction: column; align-items: stretch; flex-shrink: 0; }
                            .price-box { border: 1.6mm solid black; padding: 0.2mm !important; text-align: center; margin-bottom: 0.4mm !important; display: flex; align-items: center; justify-content: center; height: 12mm; overflow: visible; }
                            
                            /* Dynamic price font size to prevent overflow in box */
                            .price-val { font-size: ${formattedPriceValue.length > 5 ? '5.5mm' : '6.5mm'}; font-weight: 900; line-height: 1; white-space: nowrap; letter-spacing: -0.3mm; }
                            
                            .warranty-bar { background: black; color: white !important; text-align: center; padding: 0.8mm 0 !important; }
                            .warranty-text { font-size: 1.8mm; font-weight: 900; text-transform: uppercase; color: white !important; line-height: 1; letter-spacing: 0.1mm; }
                            
                            /* Separation line */
                            .separator { border-bottom: 1.2mm solid black; width: 100%; margin-top: 0.5mm !important; margin-bottom: 1.2mm !important; }
                            
                            .attributes-grid { flex-grow: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 0.6mm 1mm; max-height: 9.5mm; overflow: hidden; align-items: center; }
                            .attr-item { font-size: 3.5mm; font-weight: 900; text-transform: uppercase; line-height: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
                            .attr-right { text-align: right; }
                            
                            .footer { display: flex; flex-direction: column; align-items: center; margin-top: auto !important; width: 100%; }
                            .barcode-img { height: 6.5mm; width: 44mm; object-fit: contain; filter: brightness(0); margin-bottom: 0.8mm !important; }
                            .brand-bar { background: black; color: white !important; width: 100%; padding: 1.5mm 0 !important; text-align: center; }
                            .brand-footer-text { font-size: 4.2mm; font-weight: 900; text-transform: uppercase; color: white !important; letter-spacing: 0.5mm; }
                        </style>
                    </head>
                    <body>
                        <div class="print-wrap">
                            <div class="top-row">
                                <div class="model-info">
                                    <div class="brand-name">${itemToPrintLabel.brand}</div>
                                    <div class="model-name">${itemToPrintLabel.model}</div>
                                    <div class="storage-val">${itemToPrintLabel.internalMemory || ''}</div>
                                </div>
                                <div class="price-group">
                                    <div class="price-box"><div class="price-val">£${formattedPriceValue}</div></div>
                                    <div class="warranty-bar"><div class="warranty-text">1 YEAR LIMITED WARRANTY</div></div>
                                </div>
                            </div>
                            <div class="separator"></div>
                            <div class="attributes-grid">
                                <div class="attr-item">${itemToPrintLabel.color || ''}</div>
                                <div class="attr-item attr-right">${itemToPrintLabel.includeBatteryInLabel && itemToPrintLabel.batteryPercent ? `Battery: ${itemToPrintLabel.batteryPercent}%` : `GRADE: ${itemToPrintLabel.conditionGrade || 'A'}`}</div>
                                <div class="attr-item">${itemToPrintLabel.network || 'UNLOCKED'}</div>
                                <div class="attr-item attr-right">${itemToPrintLabel.includeBatteryInLabel && itemToPrintLabel.batteryPercent ? `GRADE: ${itemToPrintLabel.conditionGrade || 'A'}` : ''}</div>
                            </div>
                            <div class="footer">
                                <img src="https://bwipjs-api.metafloor.com/?bcid=code128&text=${itemToPrintLabel.id}&scale=4&height=10&includetext=false" class="barcode-img" />
                                <div class="brand-bar"><div class="brand-footer-text">TECHWORLD & VAPES</div></div>
                            </div>
                        </div>
                    </body>
                    </html>
                `);
                printWindow.document.close();
                setTimeout(() => { 
                    printWindow.print(); 
                    printWindow.close(); 
                    setItemToPrintLabel(null); 
                    setLabelType(null); 
                }, 1200);
            }
        }
    }, [itemToPrintLabel, labelType]);

    return (
        <>
            <Modal title={initialPurchaseData ? `Edit Purchase: ${initialPurchaseData.id}` : "Buy Item"} onClose={onClose} size="7xl">
                {activeScanField && <CameraScanner onScan={handleScanResult} onClose={() => setActiveScanField(null)} />}
                <div className="flex flex-col xl:flex-row gap-6 items-start">
                    <div className="flex-grow w-full space-y-6">
                        {deviceHistory && (
                            <div className="bg-indigo-900 text-white p-5 rounded-2xl shadow-xl border border-indigo-700 overflow-hidden relative group">
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><span className="text-8xl">📊</span></div>
                                <div className="relative z-10">
                                    <div className="flex justify-between items-start mb-4">
                                        <div><h3 className="text-indigo-200 text-[10px] font-black uppercase tracking-[0.2em] mb-1">IMEI RECOGNITION HISTORY</h3><p className="text-xl font-black tracking-tight">DEVICE IDENTIFIED</p></div>
                                        <button onClick={handleRestoreSpecs} className="bg-white text-indigo-900 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-tight hover:bg-indigo-50 transition-colors shadow-lg">✨ Restore Specs</button>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {deviceHistory.latestSale && (
                                            <div className="bg-indigo-800/50 p-3 rounded-xl border border-indigo-700/50">
                                                <div className="flex items-center gap-2 mb-2"><span className="text-emerald-400">📤</span><span className="text-xs font-bold uppercase tracking-widest text-indigo-300">Last Sold</span></div>
                                                <p className="font-bold text-sm">To: {deviceHistory.latestSale.customerName}</p>
                                                <p className="text-[10px] opacity-70">{new Date(deviceHistory.latestSale.createdAt).toLocaleDateString()} • Inv: {deviceHistory.latestSale.id}</p>
                                            </div>
                                        )}
                                        {deviceHistory.latestPurchase && (
                                            <div className="bg-indigo-800/50 p-3 rounded-xl border border-indigo-700/50">
                                                <div className="flex items-center gap-2 mb-2"><span className="text-amber-400">📥</span><span className="text-xs font-bold uppercase tracking-widest text-indigo-300">Previous Buy-in</span></div>
                                                <p className="font-bold text-sm">From: {deviceHistory.latestPurchase.customerName}</p>
                                                <p className="text-[10px] opacity-70">{new Date(deviceHistory.latestPurchase.createdAt).toLocaleDateString()} • Buy Price: £{deviceHistory.latestPurchase.purchasePrice}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                        <FormSection>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <EditableSelect label="Make / Manufacturer" options={catalogs.manufacturers} value={formData.makeManufacturer} onChange={(value) => setFormData(p => ({ ...p, makeManufacturer: value }))} onAddNew={(value) => handleAddNewCatalogItem('manufacturers', value)} />
                                <EditableSelect label="Item Type" options={catalogs.itemTypes} value={formData.itemType} onChange={(value) => setFormData(p => ({ ...p, itemType: value }))} onAddNew={(value) => handleAddNewCatalogItem('itemTypes', value)} />
                                <FormField label="MODEL NAME" required><input type="text" name="model" value={formData.model} onChange={handleChange} className="form-input" placeholder="e.g. iPhone 14 Pro" /></FormField>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField label="IMEI / SERIAL NO. 1" required><div className="flex gap-2"><input type="text" name="imei" value={formData.imei} onChange={handleChange} className="form-input font-mono text-indigo-700 font-bold bg-indigo-50/30 border-indigo-200" placeholder="Scanned IMEI" /><button onClick={() => setActiveScanField('imei')} className="btn btn-secondary px-3" title="Scan IMEI">📷</button></div></FormField>
                                <FormField label="IMEI / SERIAL NO. 2"><div className="flex gap-2"><input type="text" name="imei2" value={formData.imei2} onChange={handleChange} className="form-input font-mono" placeholder="Optional" /><button onClick={() => setActiveScanField('imei2')} className="btn btn-secondary px-3" title="Scan IMEI 2">📷</button></div></FormField>
                            </div>
                        </FormSection>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <FormSection title="2. SPECS & CONDITION" className="h-full">
                                <div className="grid grid-cols-2 gap-4">
                                    <EditableSelect label="Network" options={catalogs.networks} value={formData.network} onChange={v => setFormData(p => ({...p, network:v}))} onAddNew={v => handleAddNewCatalogItem('networks', v)} />
                                    <EditableSelect label="Color" options={catalogs.colors} value={formData.color} onChange={v => setFormData(p => ({...p, color:v}))} onAddNew={v => handleAddNewCatalogItem('colors', v)} />
                                    <EditableSelect label="Storage" options={catalogs.storageOptions} value={formData.internalMemory} onChange={v => setFormData(p => ({...p, internalMemory:v}))} onAddNew={v => handleAddNewCatalogItem('storageOptions', v)} />
                                    <EditableSelect label="RAM" options={catalogs.ramOptions} value={formData.ram} onChange={v => setFormData(p => ({...p, ram:v}))} onAddNew={v => handleAddNewCatalogItem('ramOptions', v)} />
                                </div>
                                <div className="mt-4 space-y-4">
                                    <EditableSelect label="Condition Grade" options={catalogs.conditionGrades} value={formData.conditionGrade} onChange={v => setFormData(p => ({...p, conditionGrade:v}))} onAddNew={v => handleAddNewCatalogItem('conditionGrades', v)} />
                                    <div className="grid grid-cols-2 gap-4">
                                        <FormField label="FAULT DETAILS"><input name="conditionFaultDetail" value={formData.conditionFaultDetail} onChange={handleChange} className="form-input" placeholder="Describe faults..." /></FormField>
                                        <FormField label="Battery Health %">
                                            <input name="batteryPercent" value={formData.batteryPercent} onChange={handleChange} type="number" className="form-input mb-2" placeholder="e.g. 96" />
                                            <div className="space-y-1.5 p-2 bg-slate-50 rounded-lg border border-slate-200">
                                                <label className="flex items-center text-[10px] font-black text-slate-500 uppercase cursor-pointer hover:text-indigo-600 transition-colors">
                                                    <input type="checkbox" name="includeBatteryInInvoice" checked={formData.includeBatteryInInvoice} onChange={handleChange} className="mr-2 h-4 w-4 rounded border-slate-300 text-indigo-600" />
                                                    Show on Receipt
                                                </label>
                                                <label className="flex items-center text-[10px] font-black text-slate-500 uppercase cursor-pointer hover:text-indigo-600 transition-colors">
                                                    <input type="checkbox" name="includeBatteryInLabel" checked={formData.includeBatteryInLabel} onChange={handleChange} className="mr-2 h-4 w-4 rounded border-slate-300 text-indigo-600" />
                                                    Show on Label
                                                </label>
                                            </div>
                                        </FormField>
                                    </div>
                                </div>
                            </FormSection>
                            <FormSection title="3. SOURCE & INFO" className="h-full">
                                <div className="p-3 rounded-lg border border-slate-100 bg-slate-50 mb-4">
                                    <FormField label="PURCHASE SOURCE">
                                        <div className="flex gap-6 mt-2">
                                            <label className="flex items-center cursor-pointer"><input type="radio" name="purchaseSource" value="supplier" checked={formData.purchaseSource === 'supplier'} onChange={handleChange} className="mr-2 h-4 w-4 text-indigo-600" /><span className="font-semibold text-slate-700">Supplier</span></label>
                                            <label className="flex items-center cursor-pointer"><input type="radio" name="purchaseSource" value="customer" checked={formData.purchaseSource === 'customer'} onChange={handleChange} className="mr-2 h-4 w-4 text-slate-600" /><span className="font-semibold text-slate-700">Customer</span></label>
                                        </div>
                                    </FormField>
                                    <div className="mt-3">
                                        {formData.purchaseSource === 'supplier' ? (
                                            <FormField label="SELECT SUPPLIER"><div className="flex gap-2"><select name="supplierId" value={formData.supplierId} onChange={handleChange} className="form-input"><option value="">-- Select Supplier --</option>{suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select><button onClick={() => setIsAddSupplierModalOpen(true)} className="btn btn-secondary px-3 text-lg font-bold text-blue-600">+</button></div></FormField>
                                        ) : (
                                            <FormField label="SELECT CUSTOMER"><div className="flex gap-2"><select name="customerId" value={formData.customerId} onChange={handleChange} className="form-input"><option value="">-- Select Customer --</option>{customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select><button onClick={() => setIsAddCustomerModalOpen(true)} className="btn btn-secondary px-3 text-lg font-bold text-blue-600">+</button></div></FormField>
                                        )}
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4"><FormField label="PURCHASE DATE"><input name="purchaseDate" value={formData.purchaseDate} onChange={handleChange} type="date" className="form-input" /></FormField><EditableSelect label="Purchased By" options={catalogs.users} value={formData.purchaseBy} onChange={v => setFormData(p => ({...p, purchaseBy:v}))} onAddNew={v => handleAddNewCatalogItem('users', v)} /></div>
                            </FormSection>
                        </div>
                        <FormSection title="4. FINANCIALS">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
                                <FormField label="Purchase Price" required><div className="relative"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">£</span><input name="purchasePrice" value={formData.purchasePrice} onChange={handleChange} type="number" step="0.01" className="form-input pl-7 font-bold text-slate-900" /></div></FormField>
                                <FormField label="Retail Price"><div className="relative"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">£</span><input name="retailPrice" value={formData.retailPrice} onChange={handleChange} type="number" step="0.01" className="form-input pl-7 font-bold text-green-600" /></div></FormField>
                                <FormField label="Min Ask Price"><div className="relative"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">£</span><input name="minAskPrice" value={formData.minAskPrice} onChange={handleChange} type="number" step="0.01" className="form-input pl-7 text-amber-600" /></div></FormField>
                                <FormField label="Payment Method" required><div className="grid grid-cols-2 gap-1">{['Cash', 'Card', 'Bank Transfer', 'Other'].map(type => (<label key={type} className={`cursor-pointer border rounded-md text-center py-2 text-xs font-semibold transition-colors ${formData.paymentType === type ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'}`}><input type="radio" name="paymentType" value={type} checked={formData.paymentType === type} onChange={handleChange} className="sr-only" />{type}</label>))}</div></FormField>
                            </div>
                        </FormSection>
                    </div>
                    <div className="w-full xl:w-72 flex-shrink-0 space-y-4 sticky top-0"><div className="bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-sm"><h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Actions</h4><div className="space-y-3"><ActionButton primary icon="💾" label={initialPurchaseData ? "Update Record" : "Save Item"} subLabel="& Close" onClick={handleSave} /><ActionButton icon="🖨️" label="Save & Print" subLabel="Purchase Voucher" onClick={handleSaveAndPrintInvoice} /><ActionButton icon="🏷️" label="Price Tag (62mm x 52mm)" onClick={() => handleSaveAndPrintLabel('price_tag_62mm')} /><ActionButton icon="📋" label="Duplicate" subLabel="Keep Details" onClick={handleDuplicate} /><ActionButton danger icon="❌" label="Cancel" onClick={onClose} /></div></div></div>
                </div>
            </Modal>
            {isAddSupplierModalOpen && <AddSupplierModal onClose={() => setIsAddSupplierModalOpen(false)} onSave={handleSaveNewSupplier} />}
            {isAddCustomerModalOpen && <AddCustomerModal onClose={() => setIsAddCustomerModalOpen(false)} onSave={handleSaveNewCustomer} />}
        </>
    );
};

export default AddPurchaseModal;