// Existing interfaces...
export interface InventoryItem {
    id: string; // IMEI for mobiles, unique ID for accessories
    name?: string; // For accessories
    brand: string;
    model: string;
    quantity: number;
    cost: number;
    price: number;
    supplier?: string;
    supplierId?: string;
    type: 'mobile' | 'accessory';
    createdAt: string;
    itemType?: string;
    network?: string;
    color?: string;
    internalMemory?: string;
    ram?: string;
    conditionGrade?: string;
    conditionFaultDetail?: string;
    imei2?: string;
    sku?: string;
    internalComments?: string;
    batteryPercent?: number;
    includeBatteryInInvoice?: boolean;
    includeBatteryInLabel?: boolean;
    batchNo?: string;
    boxIncluded?: boolean;
}

export enum RepairStatus {
    PENDING = 'Pending',
    IN_PROGRESS = 'In Progress',
    COMPLETED = 'Completed',
    CANCELLED = 'Cancelled',
}

export interface RepairOrder {
    id: string;
    customerName: string;
    customerId?: string;
    phoneModel: string;
    issue: string;
    imei: string;
    estimatedCost: number;
    technician: string;
    status: RepairStatus;
    createdAt: string;
    dueDate?: string;
    notes?: string;
}

export interface SaleItem {
    itemId: string;
    name: string;
    quantity: number;
    price: number;
    color?: string;
    network?: string;
    storage?: string;
    ram?: string;
    condition?: string;
}

export interface Invoice {
    id: string;
    items: SaleItem[];
    subtotal: number;
    tax: number;
    discount: number;
    total: number;
    createdAt: string;
    customerId?: string;
    customerName?: string;
    paymentMethod?: 'Cash' | 'Card' | 'Bank Transfer' | 'Other';
    servedBy?: string;
}

export interface Customer {
    id: string;
    name: string;
    phone: string;
    email?: string;
    address?: string;
    createdAt: string;
}

export enum RMAStatus {
    PENDING = 'Pending',
    SENT_TO_SUPPLIER = 'Sent to Supplier',
    REPLACEMENT_RECEIVED = 'Replacement Received',
    CLOSED = 'Closed'
}

export interface RMAOrder {
    id: string;
    inventoryId: string;
    inventoryName: string;
    supplier: string;
    status: RMAStatus;
    createdAt: string;
    reason?: string;
}

export interface Purchase {
    id: string;
    itemDescription: string;
    imei: string;
    customerName: string;
    customerId?: string;
    purchasePrice: number;
    createdAt: string;
    purchaseSource?: 'supplier' | 'customer';
    invoiceComments?: string;
    supplierInvoicePoNo?: string;
    vat?: number;
    additionalCost?: number;
    purchaseDate?: string;
    purchasedBy?: string;
    receivedDate?: string;
    minAskPrice?: number;
    paymentType?: 'Cash' | 'Card' | 'Bank Transfer' | 'Other';
    returnDate?: string;
    checkMendReportId?: string;
    itemLocation?: string;
    countryOfOrigin?: string;
    batteryPercent?: number;
    includeBatteryInInvoice?: boolean;
    includeBatteryInLabel?: boolean;
}

export interface Product {
    id: string;
    productName: string;
    make: string;
    itemType: string;
    modelName: string;
    productCode: string;
    sku: string;
    supplierName?: string;
    supplierId?: string;
    supplierRef?: string;
    colorFlavour?: string;
    comments?: string;
    totalStockAvailable: number;
    lowStockAlertOn: number;
    totalSoldCount: number;
    rmaCount: number;
    purchasePrice: number;
    retailPrice: number;
    minAskPrice: number;
    category: string;
    showOnPOS: boolean;
    image?: string;
    firstPurchaseDate: string;
    supplierInvoicePoNo?: string;
    createdAt: string;
}

export interface Catalogs {
    manufacturers: string[];
    itemTypes: string[];
    networks: string[];
    colors: string[];
    storageOptions: string[];
    ramOptions: string[];
    conditionGrades: string[];
    categories: string[];
    users: string[];
}

export interface Supplier {
    id: string;
    name: string;
    contactPerson?: string;
    phone: string;
    email: string;
    address?: string;
    createdAt: string;
}

// NEW LOGGING INTERFACES
export type LogType = 'SALE' | 'PURCHASE' | 'REPAIR' | 'STOCK' | 'RMA' | 'SYSTEM' | 'DELETE';

export interface LogEntry {
    id: string;
    timestamp: string;
    type: LogType;
    user: string;
    action: string;
    details: string;
}