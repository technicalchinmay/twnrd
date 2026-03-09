import React from 'react';
import { Purchase, InventoryItem } from '../../types';

interface PurchaseReceiptProps {
    purchase: Purchase;
    inventoryItem?: Partial<InventoryItem>;
}

const PurchaseReceipt: React.FC<PurchaseReceiptProps> = ({ purchase, inventoryItem }) => {
    return (
        <div className="bg-white px-2 text-[10px] font-mono leading-tight max-w-[80mm] w-full mx-auto box-border text-black overflow-hidden select-none">
            {/* PRINTER SAFETY ZONE - TOP */}
            <div className="h-16"></div>

            {/* Business Header */}
            <div className="mb-4 text-center">
                <h1 className="text-xl font-black mb-0 uppercase tracking-tighter text-black border-b-2 border-black pb-1">PURCHASE VOUCHER</h1>
                <div className="py-2 border-b-2 border-black my-2">
                    <h2 className="text-lg font-black uppercase leading-none text-black">TECHWORLD & VAPES</h2>
                    <p className="text-[9px] font-black mt-1 tracking-widest uppercase text-black">Buy-Back & Trade-In Specialist</p>
                </div>
            </div>
            
            <div className="mb-4 space-y-1 font-black text-black">
                 <div className="flex justify-between border-b border-black pb-0.5"><span>Date:</span> <span>{new Date(purchase.createdAt).toLocaleDateString('en-GB', {day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'})}</span></div>
                 <div className="flex justify-between border-b border-black pb-0.5"><span>PURCHASE No.:</span> <span className="font-black">{purchase.id}</span></div>
                 <div className="flex justify-between border-b border-black pb-0.5"><span>Purchased By:</span> <span className="font-black">{purchase.purchasedBy || 'Admin'}</span></div>
            </div>

            <div className="border-2 border-black p-2 mb-4 rounded-sm bg-white">
                <div className="text-center font-black border-b border-black pb-1 mb-2 text-[11px] uppercase text-black">DEVICE INFORMATION</div>
                <div className="font-black uppercase text-[14px] leading-tight mb-3 text-center text-black border-b border-dashed border-black pb-2 break-words overflow-hidden">{purchase.itemDescription}</div>
                
                <div className="space-y-1 font-black text-[11px] text-black">
                    <div className="flex justify-between gap-2 overflow-hidden"><span className="flex-shrink-0">IMEI/SN:</span> <span className="font-black break-all text-right">{purchase.imei}</span></div>
                    {inventoryItem?.internalMemory && <div className="flex justify-between gap-2 overflow-hidden"><span className="flex-shrink-0">Storage:</span> <span className="font-black text-right">{inventoryItem.internalMemory}</span></div>}
                    {inventoryItem?.conditionGrade && <div className="flex justify-between gap-2 overflow-hidden"><span className="flex-shrink-0">Grade:</span> <span className="font-black text-right">{inventoryItem.conditionGrade}</span></div>}
                    {purchase.includeBatteryInInvoice && purchase.batteryPercent && (
                        <div className="flex justify-between gap-2 overflow-hidden">
                            <span className="flex-shrink-0">Battery:</span> 
                            <span className="font-black text-right">{purchase.batteryPercent}%</span>
                        </div>
                    )}
                </div>
            </div>

            <div className="border-t-2 border-black mt-3 pt-2 mb-6">
                <div className="flex justify-between text-[14px] font-black text-black items-center">
                    <span>PURCHASE PRICE:</span>
                    <span className="text-2xl font-black">£{purchase.purchasePrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[10px] mt-1 font-black text-black border-t border-black pt-1">
                    <span>Payment Method:</span>
                    <span className="uppercase font-black">{purchase.paymentType || 'Cash'}</span>
                </div>
            </div>

            <div className="mb-8">
                <div className="text-[12px] font-black uppercase border-b border-black mb-2 text-black">Seller Details</div>
                <div className="text-[11px] font-black text-black">
                    <p className="font-black text-[14px] uppercase break-words">{purchase.customerName}</p>
                    {purchase.customerId && <p className="text-[10px] mt-0.5 font-black">Ref: {purchase.customerId}</p>}
                </div>
            </div>

            <div className="text-[9px] text-justify space-y-2 leading-tight text-black border-t-2 border-black pt-3 mb-8">
                 <p className="font-black underline text-center text-[10px] mb-1 uppercase">Seller Declaration</p>
                 <div className="space-y-1 font-black">
                    <p>1. I am the legal owner of the device described above.</p>
                    <p>2. The device is not stolen or subject to finance claims.</p>
                    <p>3. All sales are final and non-reversible.</p>
                 </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-12 mb-12">
                <div className="border-t border-black pt-2 text-center">
                    <div className="h-8"></div>
                    <span className="text-[9px] font-black uppercase text-black">Seller Sig</span>
                </div>
                <div className="border-t border-black pt-2 text-center">
                    <div className="h-8"></div>
                    <span className="text-[9px] font-black uppercase text-black">Staff Sig</span>
                </div>
            </div>
            
             <div className="text-center mt-10 pt-8 border-t-2 border-black">
                <div className="flex flex-col items-center">
                     <img 
                        src={`https://bwipjs-api.metafloor.com/?bcid=code128&text=${purchase.id}&scale=4&height=15&includetext=false`} 
                        alt="barcode"
                        className="h-16 w-full object-contain mx-auto grayscale invert brightness-0"
                        style={{ filter: 'brightness(0)', imageRendering: 'pixelated' }}
                    />
                    <div className="text-[14px] tracking-[0.5em] mt-3 font-black text-black uppercase">{purchase.id}</div>
                    <p className="text-[9px] font-black uppercase tracking-[0.4em] mt-8 pt-4 border-t border-black w-full text-center">Internal Record - Techworld & Vapes</p>
                </div>
            </div>

            {/* PRINTER SAFETY ZONE - BOTTOM */}
            <div className="h-32"></div>
        </div>
    );
};

export default PurchaseReceipt;