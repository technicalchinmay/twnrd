import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { InventoryItem, RepairOrder, Customer, Invoice, RepairStatus, RMAOrder, RMAStatus, Purchase, Catalogs, Product, Supplier, LogEntry, LogType } from '../types';

interface AppState {
    inventory: InventoryItem[];
    repairs: RepairOrder[];
    customers: Customer[];
    suppliers: Supplier[];
    invoices: Invoice[];
    rmas: RMAOrder[];
    purchases: Purchase[];
    catalogs: Catalogs;
    products: Product[];
    logs: LogEntry[];
    lastBackupDate: string | null;
}

type AppAction =
    | { type: 'SET_STATE'; payload: AppState }
    | { type: 'RESET_STATE' }
    | { type: 'UPDATE_BACKUP_DATE'; payload: string }
    | { type: 'ADD_INVENTORY'; payload: InventoryItem }
    | { type: 'UPDATE_INVENTORY'; payload: InventoryItem }
    | { type: 'ADD_BULK_INVENTORY'; payload: InventoryItem[] }
    | { type: 'DELETE_INVENTORY'; payload: string }
    | { type: 'ADD_REPAIR'; payload: RepairOrder }
    | { type: 'UPDATE_REPAIR'; payload: RepairOrder }
    | { type: 'UPDATE_REPAIR_STATUS'; payload: { id: string; status: RepairStatus } }
    | { type: 'ADD_CUSTOMER'; payload: Customer }
    | { type: 'UPDATE_CUSTOMER'; payload: Customer }
    | { type: 'DELETE_CUSTOMER'; payload: string }
    | { type: 'ADD_SUPPLIER'; payload: Supplier }
    | { type: 'UPDATE_SUPPLIER'; payload: Supplier }
    | { type: 'DELETE_SUPPLIER'; payload: string }
    | { type: 'COMPLETE_SALE'; payload: { invoice: Invoice } }
    | { type: 'PROCESS_RETURN'; payload: { invoiceId: string; itemIds: string[] } }
    | { type: 'ADD_RMA'; payload: RMAOrder }
    | { type: 'UPDATE_RMA_STATUS'; payload: { id: string; status: RMAStatus } }
    | { type: 'ADD_PURCHASE'; payload: { purchase: Purchase, inventoryItem: InventoryItem } }
    | { type: 'UPDATE_PURCHASE'; payload: Purchase }
    | { type: 'DELETE_PURCHASE'; payload: string }
    | { type: 'ADD_PRODUCT'; payload: Product }
    | { type: 'UPDATE_PRODUCT'; payload: Product }
    | { type: 'DELETE_PRODUCT'; payload: string }
    | { type: 'ADD_CATALOG_ITEM'; payload: { catalog: keyof Catalogs, value: string } }
    | { type: 'DELETE_BULK_PRODUCTS'; payload: string[] }
    | { type: 'UPDATE_BULK_PRODUCTS_POS_STATUS'; payload: { ids: string[]; showOnPOS: boolean } }
    | { type: 'ADJUST_INVENTORY_QUANTITIES'; payload: { inventoryId: string; newQuantity: number }[] }
    | { type: 'SYNC_PRODUCT_STOCK' };


const AppContext = createContext<{ state: AppState; dispatch: React.Dispatch<AppAction> } | undefined>(undefined);

// Helper to create a log entry
const createLog = (type: LogType, action: string, details: string, user: string = 'Admin'): LogEntry => ({
    id: `LOG-${Math.floor(Date.now()).toString(36)}`,
    timestamp: new Date().toISOString(),
    type,
    user,
    action,
    details
});

const createProductFromInventory = (item: InventoryItem): Product => {
    return {
        id: `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
        make: item.brand,
        modelName: item.model,
        productName: item.name || `${item.brand} ${item.model}`,
        productCode: item.id.substring(0, 8),
        sku: item.sku || item.id,
        totalStockAvailable: item.quantity,
        lowStockAlertOn: 2,
        totalSoldCount: 0,
        rmaCount: 0,
        purchasePrice: item.cost,
        retailPrice: item.price,
        minAskPrice: item.price * 0.9,
        category: item.type === 'accessory' ? 'Accessories' : 'Mobile',
        showOnPOS: true,
        supplierName: item.supplier,
        supplierId: item.supplierId,
        comments: 'Auto-created from Inventory',
        itemType: item.type === 'accessory' ? 'Accessory' : 'Mobile',
        colorFlavour: item.color,
        createdAt: new Date().toISOString(),
        firstPurchaseDate: new Date().toISOString().split('T')[0]
    };
};

const appReducer = (state: AppState, action: AppAction): AppState => {
    let newLogs = [...state.logs];
    // Keep logs size manageable (last 5000 entries)
    if (newLogs.length > 5000) newLogs = newLogs.slice(-5000);

    switch (action.type) {
        case 'ADD_CATALOG_ITEM': {
            const { catalog, value } = action.payload;
            const currentList = state.catalogs[catalog] || [];
            if (currentList.includes(value)) return state;
            
            return {
                ...state,
                catalogs: {
                    ...state.catalogs,
                    [catalog]: [...currentList, value].sort()
                }
            };
        }
        case 'ADD_INVENTORY': {
            const item = action.payload;
            const log = createLog('STOCK', 'Added Stock', `${item.brand} ${item.model} (Qty: ${item.quantity})`);
            let newProducts = [...state.products];
            const productIndex = newProducts.findIndex(p => p.make.toLowerCase() === item.brand.toLowerCase() && p.modelName.toLowerCase() === item.model.toLowerCase());
            
            if (productIndex !== -1) {
                newProducts[productIndex] = { ...newProducts[productIndex], totalStockAvailable: newProducts[productIndex].totalStockAvailable + item.quantity };
            } else {
                newProducts.unshift(createProductFromInventory(item));
            }
            return { ...state, inventory: [...state.inventory, item], products: newProducts, logs: [log, ...newLogs] };
        }
        case 'UPDATE_INVENTORY': {
            const item = action.payload;
            const log = createLog('STOCK', 'Updated Stock', `${item.brand} ${item.model} (ID: ${item.id})`);
            const oldItem = state.inventory.find(i => i.id === item.id);
            if (!oldItem) return state;
            const newInventory = state.inventory.map(i => i.id === item.id ? { ...i, ...item } : i);
            let newProducts = [...state.products];
            const qtyDiff = item.quantity - oldItem.quantity;
            if (qtyDiff !== 0) {
                 const pIdx = newProducts.findIndex(p => p.make.toLowerCase() === item.brand.toLowerCase() && p.modelName.toLowerCase() === item.model.toLowerCase());
                 if (pIdx !== -1) newProducts[pIdx] = { ...newProducts[pIdx], totalStockAvailable: newProducts[pIdx].totalStockAvailable + qtyDiff };
            }
            return { ...state, inventory: newInventory, products: newProducts, logs: [log, ...newLogs] };
        }
        case 'ADD_BULK_INVENTORY': {
            const items = action.payload;
            const log = createLog('STOCK', 'Bulk Stock Added', `${items.length} items imported`);
            let newInventory = [...state.inventory];
            let newProducts = [...state.products];

            items.forEach(item => {
                newInventory.push(item);
                const pIdx = newProducts.findIndex(p => p.make.toLowerCase() === item.brand.toLowerCase() && p.modelName.toLowerCase() === item.model.toLowerCase());
                if (pIdx !== -1) {
                    newProducts[pIdx] = { ...newProducts[pIdx], totalStockAvailable: newProducts[pIdx].totalStockAvailable + item.quantity };
                } else {
                    newProducts.unshift(createProductFromInventory(item));
                }
            });

            return { ...state, inventory: newInventory, products: newProducts, logs: [log, ...newLogs] };
        }
        case 'DELETE_INVENTORY': {
            const item = state.inventory.find(i => i.id === action.payload);
            const log = createLog('DELETE', 'Deleted Inventory Item', `${item?.brand} ${item?.model} (ID: ${action.payload})`);
            let newProducts = [...state.products];
            if (item) {
                const pIdx = newProducts.findIndex(p => p.make.toLowerCase() === item.brand.toLowerCase() && p.modelName.toLowerCase() === item.model.toLowerCase());
                if (pIdx !== -1) newProducts[pIdx] = { ...newProducts[pIdx], totalStockAvailable: Math.max(0, newProducts[pIdx].totalStockAvailable - item.quantity) };
            }
            return { ...state, inventory: state.inventory.filter(i => i.id !== action.payload), products: newProducts, logs: [log, ...newLogs] };
        }
        case 'ADD_REPAIR': {
            const log = createLog('REPAIR', 'New Repair Order', `${action.payload.phoneModel} for ${action.payload.customerName}`);
            return { ...state, repairs: [...state.repairs, action.payload], logs: [log, ...newLogs] };
        }
        case 'UPDATE_REPAIR': {
            return { ...state, repairs: state.repairs.map(r => r.id === action.payload.id ? action.payload : r) };
        }
        case 'UPDATE_REPAIR_STATUS': {
            const repair = state.repairs.find(r => r.id === action.payload.id);
            const log = createLog('REPAIR', 'Updated Repair Status', `${repair?.phoneModel} changed to ${action.payload.status}`);
            return { ...state, repairs: state.repairs.map(r => r.id === action.payload.id ? { ...r, status: action.payload.status } : r), logs: [log, ...newLogs] };
        }
        case 'ADD_CUSTOMER': {
            return { ...state, customers: [...state.customers, action.payload] };
        }
        case 'UPDATE_CUSTOMER': {
            return { ...state, customers: state.customers.map(c => c.id === action.payload.id ? action.payload : c) };
        }
        case 'DELETE_CUSTOMER': {
            return { ...state, customers: state.customers.filter(c => c.id !== action.payload) };
        }
        case 'ADD_SUPPLIER': {
            return { ...state, suppliers: [...state.suppliers, action.payload] };
        }
        case 'UPDATE_SUPPLIER': {
            return { ...state, suppliers: state.suppliers.map(s => s.id === action.payload.id ? action.payload : s) };
        }
        case 'DELETE_SUPPLIER': {
            return { ...state, suppliers: state.suppliers.filter(s => s.id !== action.payload) };
        }
        case 'COMPLETE_SALE': {
            const { invoice } = action.payload;
            const itemDesc = invoice.items.map(i => i.name).join(', ');
            const log = createLog('SALE', 'Sale Completed', `Inv: ${invoice.id}, Total: £${invoice.total.toFixed(2)}, Items: ${itemDesc}`, invoice.servedBy);
            
            let newInventory = [...state.inventory];
            let newProducts = [...state.products];
            for (const cartItem of invoice.items) {
                const invIdx = newInventory.findIndex(item => item.id === cartItem.itemId);
                if (invIdx !== -1) {
                    newInventory[invIdx] = { ...newInventory[invIdx], quantity: Math.max(0, newInventory[invIdx].quantity - cartItem.quantity) };
                    const pIdx = newProducts.findIndex(p => p.make.toLowerCase() === newInventory[invIdx].brand.toLowerCase() && p.modelName.toLowerCase() === newInventory[invIdx].model.toLowerCase());
                    if (pIdx !== -1) {
                        newProducts[pIdx] = { 
                            ...newProducts[pIdx], 
                            totalStockAvailable: Math.max(0, newProducts[pIdx].totalStockAvailable - cartItem.quantity), 
                            totalSoldCount: newProducts[pIdx].totalSoldCount + cartItem.quantity 
                        };
                    }
                }
            }
            return { ...state, inventory: newInventory, products: newProducts, invoices: [...state.invoices, invoice], logs: [log, ...newLogs] };
        }
        case 'PROCESS_RETURN': {
            const { invoiceId, itemIds } = action.payload;
            const invoice = state.invoices.find(inv => inv.id === invoiceId);
            if (!invoice) return state;

            let newInventory = [...state.inventory];
            itemIds.forEach(id => {
                const saleItem = invoice.items.find(i => i.itemId === id);
                if (saleItem) {
                    const invIdx = newInventory.findIndex(item => item.id === id);
                    if (invIdx !== -1) {
                        newInventory[invIdx] = { ...newInventory[invIdx], quantity: newInventory[invIdx].quantity + saleItem.quantity };
                    }
                }
            });

            const log = createLog('STOCK', 'Processed Return', `Inv: ${invoiceId}, Items: ${itemIds.length}`);
            return { ...state, inventory: newInventory, logs: [log, ...newLogs] }; 
        }
        case 'ADD_RMA': {
            return { ...state, rmas: [...state.rmas, action.payload] };
        }
        case 'UPDATE_RMA_STATUS': {
            return { ...state, rmas: state.rmas.map(r => r.id === action.payload.id ? { ...r, status: action.payload.status } : r) };
        }
        case 'ADD_PURCHASE': {
            const { purchase, inventoryItem } = action.payload;
            const log = createLog('PURCHASE', 'Device Purchased', `${purchase.itemDescription} from ${purchase.customerName} for £${purchase.purchasePrice}`, purchase.purchasedBy);
            return { ...state, purchases: [...state.purchases, purchase], inventory: [...state.inventory.filter(i => i.id !== inventoryItem.id), inventoryItem], logs: [log, ...newLogs] };
        }
        case 'UPDATE_PURCHASE': {
            return { ...state, purchases: state.purchases.map(p => p.id === action.payload.id ? action.payload : p) };
        }
        case 'DELETE_PURCHASE': {
            return { ...state, purchases: state.purchases.filter(p => p.id !== action.payload) };
        }
        case 'ADD_PRODUCT': {
            return { ...state, products: [action.payload, ...state.products] };
        }
        case 'UPDATE_PRODUCT': {
            return { ...state, products: state.products.map(p => p.id === action.payload.id ? action.payload : p) };
        }
        case 'DELETE_PRODUCT': {
            return { ...state, products: state.products.filter(p => p.id !== action.payload) };
        }
        case 'DELETE_BULK_PRODUCTS': {
            return { ...state, products: state.products.filter(p => !action.payload.includes(p.id)) };
        }
        case 'UPDATE_BULK_PRODUCTS_POS_STATUS': {
            return { ...state, products: state.products.map(p => action.payload.ids.includes(p.id) ? { ...p, showOnPOS: action.payload.showOnPOS } : p) };
        }
        case 'ADJUST_INVENTORY_QUANTITIES': {
            let newInventory = [...state.inventory];
            action.payload.forEach(adj => {
                const idx = newInventory.findIndex(i => i.id === adj.inventoryId);
                if (idx !== -1) newInventory[idx] = { ...newInventory[idx], quantity: adj.newQuantity };
            });
            const log = createLog('STOCK', 'Manual Inventory Adjustment', `Bulk adjustment applied to ${action.payload.length} items`);
            return { ...state, inventory: newInventory, logs: [log, ...newLogs] };
        }
        case 'SYNC_PRODUCT_STOCK': {
            const inventoryByModel: Record<string, number> = {};
            state.inventory.forEach(item => {
                const key = `${item.brand.toLowerCase()}|${item.model.toLowerCase()}`;
                inventoryByModel[key] = (inventoryByModel[key] || 0) + item.quantity;
            });

            let newProducts = [...state.products];
            
            // 1. Update existing products quantities
            newProducts = newProducts.map(p => {
                const key = `${p.make.toLowerCase()}|${p.modelName.toLowerCase()}`;
                return { ...p, totalStockAvailable: inventoryByModel[key] || 0 };
            });

            // 2. Discover new products from inventory
            state.inventory.forEach(item => {
                const exists = newProducts.some(p => 
                    p.make.toLowerCase() === item.brand.toLowerCase() && 
                    p.modelName.toLowerCase() === item.model.toLowerCase()
                );
                if (!exists) {
                    newProducts.push(createProductFromInventory(item));
                }
            });

            const log = createLog('SYSTEM', 'Stock Sync', 'Product catalog synchronized with inventory');
            return { ...state, products: newProducts, logs: [log, ...newLogs] };
        }
        case 'UPDATE_BACKUP_DATE':
            return { ...state, lastBackupDate: action.payload, logs: [createLog('SYSTEM', 'Automatic Backup', `System backup triggered`), ...newLogs] };
        case 'SET_STATE':
             return { ...action.payload, logs: action.payload.logs || [] };
        case 'RESET_STATE':
            return initialAppState;
        default:
            return state;
    }
};

const initialAppState: AppState = {
    inventory: [], repairs: [], customers: [], suppliers: [], invoices: [], rmas: [], purchases: [], products: [],
    logs: [],
    lastBackupDate: null,
    catalogs: {
        manufacturers: ['Apple', 'Samsung', 'Google', 'OnePlus', 'Vaporesso', 'Smok', 'GeekVape', 'Elf Bar'],
        itemTypes: ['All', 'LCD', 'Battery', 'Case', 'Charger', 'VAPES', 'Mobile', 'Accessory', 'E-Liquid', 'Coil'],
        networks: ['Unlocked', 'Vodafone', 'O2', 'EE', 'Three'],
        colors: ['Black', 'White', 'Silver', 'Gold', 'Blue', 'Red', 'Green', 'Purple', 'OTHER'],
        storageOptions: ['16GB', '32GB', '64GB', '128GB', '256GB', '512GB', '1TB', 'STANDARD'],
        ramOptions: ['2GB', '3GB', '4GB', '6GB', '8GB', '12GB', '16GB', 'STANDARD'],
        conditionGrades: ['A', 'B', 'C', 'New', 'Used'],
        categories: ['VAPES', 'Parts', 'Accessories', 'Mobile', 'Repair', 'Unlocking'],
        users: ['Admin'],
    }
};

const STORAGE_KEY = 'nesh-retail-desk-live-v1';

export const AppProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
    const [state, dispatch] = useReducer(appReducer, initialAppState, (initial) => {
        try {
            const stored = window.localStorage.getItem(STORAGE_KEY);
            if (!stored) return initial;
            const parsed = JSON.parse(stored);
            return { ...initial, ...parsed, logs: parsed.logs || [], lastBackupDate: parsed.lastBackupDate || null };
        } catch (error) {
            return initial;
        }
    });

    useEffect(() => {
        const handler = setTimeout(() => {
            try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
        }, 800);
        return () => clearTimeout(handler);
    }, [state]);

    return (
        <AppContext.Provider value={{ state, dispatch }}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (context === undefined) throw new Error('useAppContext must be used within an AppProvider');
    return context;
};
