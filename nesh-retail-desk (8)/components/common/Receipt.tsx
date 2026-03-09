
import React from 'react';
import { Invoice } from '../../types';

interface ReceiptProps {
    invoice: Invoice;
}

const Receipt: React.FC<ReceiptProps> = ({ invoice }) => {
    return (
        /* Optimized for 80mm Thermal Printers (72mm safe printable width) */
        <div className="bg-white px-2 text-[11px] font-mono leading-tight w-[72mm] mx-auto box-border text-black overflow-hidden select-none">
            {/* PRINTER SAFETY ZONE - TOP */}
            <div className="h-12"></div>

            {/* Business Header */}
            <div className="mb-4 text-center">
                <h1 className="text-xl font-black mb-0 uppercase tracking-tighter text-black">SALES RECEIPT</h1>
                <div className="py-2 border-b-2 border-t-2 border-black my-2">
                    <h2 className="text-lg font-black uppercase leading-none text-black">TECHWORLD & VAPES</h2>
                    <p className="text-[10px] font-black mt-1 tracking-widest uppercase text-black">Mobile Repairs & Vape Specialist</p>
                </div>
            </div>
            
            <div className="mb-4 space-y-1 font-black text-black">
                 <div className="flex justify-between border-b border-black pb-0.5"><span>Date:</span> <span>{new Date(invoice.createdAt).toLocaleDateString('en-GB', {day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'})}</span></div>
                 <div className="flex justify-between border-b border-black pb-0.5"><span>Invoice No.:</span> <span className="font-black">{invoice.id}</span></div>
                 <div className="flex justify-between border-b border-black pb-0.5"><span>Served By:</span> <span className="font-black">{invoice.servedBy || 'Admin'}</span></div>
                 <div className="flex justify-between border-b border-black pb-0.5"><span>Customer:</span> <span className="font-black uppercase">{invoice.customerName || 'Walk-in'}</span></div>
            </div>

            <div className="border-2 border-black p-2 mb-4 rounded-sm text-black">
                 <div className="space-y-4">
                    {invoice.items.map((item, idx) => (
                        <div key={idx} className="border-b border-black last:border-0 pb-2 last:pb-0">
                            <div className="font-black uppercase text-[13px] leading-tight text-black break-words overflow-hidden">{item.name}</div>
                            <div className="grid grid-cols-1 text-[10px] mt-1 text-black font-black space-y-0.5">
                                <div className="flex justify-between gap-2 overflow-hidden"><span className="flex-shrink-0">IMEI/SN:</span> <span className="font-black break-all text-right">{item.itemId}</span></div>
                            </div>
                            <div className="flex justify-between items-end mt-2 pt-1 border-t border-dotted border-black">
                                <span className="text-[11px] font-black">Qty: {item.quantity} x £{item.price.toFixed(2)}</span>
                                <span className="font-black text-xl">£{(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                        </div>
                    ))}
                </div>
                 <div className="border-t-2 border-black mt-3 pt-2 space-y-1">
                    <div className="flex justify-between text-[12px] font-black">
                        <span>SUBTOTAL:</span>
                        <span>£{invoice.subtotal.toFixed(2)}</span>
                    </div>
                    {invoice.discount > 0 && (
                        <div className="flex justify-between text-[12px] font-black border-b border-black border-dotted pb-0.5 mb-0.5">
                            <span>DISCOUNT:</span>
                            <span>-£{invoice.discount.toFixed(2)}</span>
                        </div>
                    )}
                    <div className="flex justify-between font-black text-2xl mt-2 border-t-4 border-black pt-2 overflow-hidden">
                        <span className="flex-shrink-0">TOTAL:</span>
                        <span className="text-right break-all">£{invoice.total.toFixed(2)}</span>
                    </div>
                </div>
            </div>

            <div className="font-black mb-6 text-[12px] uppercase border-b-2 border-black pb-1 text-black mt-4">
                Paid Via: <span className="text-xl font-black">{invoice.paymentMethod || 'CASH'}</span>
            </div>

            <div className="text-[10px] text-justify space-y-3 leading-tight text-black font-black border-t-2 border-black pt-4 mb-8">
                 <p className="font-black underline text-center text-[12px] mb-1 uppercase tracking-tighter">Warranty Terms</p>
                 <p>Standard 365 days warranty on device components from date of purchase. Warranty covers manufacturing defects only.</p>
                 <div className="space-y-1">
                    <p>• Liquid damage or accidental drops void all warranty.</p>
                    <p>• Screens and batteries are subject to 90-day limited warranty.</p>
                    <p>• Original receipt must be provided for all claims.</p>
                 </div>
                 <p className="text-center font-black mt-6 text-[12px] border-t border-dashed border-black pt-4 uppercase">Thank you for shopping with us!</p>
            </div>
            
             <div className="text-center mt-10 pt-10 border-t-2 border-black">
                <div className="flex flex-col items-center">
                    <img 
                        src={`https://bwipjs-api.metafloor.com/?bcid=code128&text=${invoice.id}&scale=4&height=15&includetext=false`} 
                        alt="barcode"
                        className="h-16 w-full object-contain mx-auto grayscale invert brightness-0"
                        style={{ filter: 'brightness(0)', imageRendering: 'pixelated' }}
                    />
                    <div className="text-[16px] tracking-[0.5em] mt-3 font-black text-black uppercase">{invoice.id}</div>
                </div>
            </div>
            
            {/* PRINTER SAFETY ZONE - BOTTOM */}
            <div className="h-32"></div>
        </div>
    );
};

export default Receipt;
