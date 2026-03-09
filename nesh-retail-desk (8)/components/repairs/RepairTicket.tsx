import React from 'react';
import { RepairOrder } from '../../types';

interface RepairTicketProps {
    repair: RepairOrder;
    customerPhone?: string;
    view?: 'receipt' | 'label';
}

const RepairTicket: React.FC<RepairTicketProps> = ({ repair, customerPhone, view = 'receipt' }) => {
    const displayCost = repair.estimatedCost > 0 
        ? `£${repair.estimatedCost.toFixed(2)}` 
        : 'TBC';

    // RECEIPTS: 72mm printable on 80mm roll
    // LABELS: 62mm width roll.
    const containerWidth = view === 'receipt' ? 'w-[72mm]' : 'w-[62mm]';

    return (
        <div className={`bg-white font-sans ${containerWidth} mx-auto text-black text-[10px] leading-tight font-black box-border overflow-hidden select-none`}>
            {/* PRINTER START OFFSET */}
            <div className="h-2"></div>

            {view === 'receipt' && (
                /* Repair Order Receipt - Optimized for 80mm Thermal Printer */
                <div className="px-1 text-black">
                    <div className="mb-4 text-center">
                        <h1 className="text-xl font-black mb-0 uppercase tracking-tighter text-black">REPAIR RECEIPT</h1>
                        <div className="py-1.5 border-b-2 border-t-2 border-black my-1.5">
                            <h2 className="text-[14px] font-black uppercase leading-none text-black">TECHWORLD & VAPES</h2>
                            <p className="text-[8px] font-black mt-1 tracking-widest uppercase text-black">Mobile Repairs & Vape Specialist</p>
                        </div>
                        <div className="bg-black text-white py-1 px-4 inline-block rounded-full text-[9px] font-black tracking-widest uppercase mt-1">CUSTOMER COPY</div>
                    </div>
                    
                    <div className="space-y-1.5 mb-4 font-black text-[11px] text-black">
                        <div className="flex justify-between border-b border-black pb-0.5">
                            <span className="text-black uppercase opacity-70">DATE:</span>
                            <span>{new Date(repair.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                        </div>
                        <div className="flex justify-between border-b border-black pb-0.5">
                            <span className="text-black uppercase opacity-70">ORDER NO:</span>
                            <span className="text-lg font-black">{repair.id}</span>
                        </div>
                        <div className="flex justify-between border-b border-black pb-0.5">
                             <span className="text-black uppercase opacity-70">CUSTOMER:</span>
                             <span className="uppercase text-right flex-1 ml-2 truncate font-black">{repair.customerName}</span>
                        </div>
                        {customerPhone && (
                            <div className="flex justify-between border-b border-black pb-0.5">
                                <span className="text-black uppercase opacity-70">PHONE:</span>
                                <span className="font-mono">{customerPhone}</span>
                            </div>
                        )}
                    </div>

                    <div className="border-2 border-black p-2 mb-4 rounded-sm bg-white text-black">
                        <div className="text-[9px] font-black text-black uppercase mb-1 border-b border-black pb-1">Device Information</div>
                        <p className="font-black text-[15px] uppercase leading-[1] my-2 tracking-tighter text-black break-words">{repair.phoneModel}</p>
                        <div className="bg-black text-white p-2 rounded-sm mb-1">
                            <div className="text-[8px] uppercase font-black opacity-80 mb-0.5 italic underline">Reported Issue:</div>
                            <div className="text-[12px] font-black uppercase leading-tight italic break-words">{repair.issue}</div>
                        </div>
                        <div className="text-[9px] font-mono font-black text-black tracking-tighter uppercase mt-2 border-t border-black pt-1 break-all">IMEI: {repair.imei}</div>
                    </div>

                    <div className="flex justify-between items-center font-black text-sm py-2 border-t border-black text-black">
                        <span className="text-[10px] uppercase">ESTIMATED TOTAL:</span>
                        <span className="text-2xl font-black">{displayCost}</span>
                    </div>
                    
                    <div className="text-center mt-4 px-1 border-t border-black pt-4">
                        <div className="flex flex-col items-center">
                            <img 
                                src={`https://bwipjs-api.metafloor.com/?bcid=code128&text=${repair.id}&scale=3&height=12&includetext=false`} 
                                alt="barcode"
                                className="h-12 w-full object-contain mx-auto grayscale invert brightness-0"
                                style={{ filter: 'brightness(0)' }}
                            />
                            <div className="text-[12px] font-black mt-2 tracking-[0.4em] uppercase text-black">{repair.id}</div>
                        </div>
                    </div>

                    <div className="mt-6 text-[9px] text-center text-black leading-normal space-y-1.5 border-t-2 border-black pt-4 px-1 font-black">
                        <p>• All repairs are subject to internal inspection.</p>
                        <p>• Warranty covers parts used in repair only.</p>
                        <p>• Devices not collected within 90 days may be sold to recover costs.</p>
                        <p className="font-black text-[11px] uppercase pt-2">THANK YOU FOR YOUR BUSINESS!</p>
                    </div>
                    <div className="h-16"></div>
                </div>
            )}

            {view === 'label' && (
                /* Device Label Sticker Section - Optimized for 62mm x 55mm */
                <div className="w-[62mm] h-[53mm] overflow-hidden flex flex-col justify-center items-center">
                    <div className="w-[58mm] border-2 border-black p-1 bg-white flex flex-col h-[50mm] relative overflow-hidden text-black">
                         {/* Compact Header */}
                         <div className="bg-black text-white flex justify-between items-center px-1.5 py-0.5 -mx-1 -mt-1 mb-1">
                            <span className="text-[8px] font-black tracking-widest uppercase">REPAIR TICKET</span>
                            <span className="text-[9px] font-black tracking-tighter">{repair.id}</span>
                         </div>

                         {/* Phone Model - Primary Focus */}
                         <h2 className="text-[13px] font-black uppercase leading-[1.1] tracking-tight mb-1 break-words text-center border-b border-black pb-0.5 text-black">
                            {repair.phoneModel}
                         </h2>

                         {/* Customer Info */}
                         <div className="flex flex-col mb-1 text-black border-b border-black pb-0.5">
                            <div className="flex justify-between items-baseline">
                                <span className="text-[10px] font-black uppercase truncate max-w-[70%]">{repair.customerName}</span>
                                <span className="text-[7px] font-black opacity-60">CLIENT</span>
                            </div>
                            {customerPhone && (
                                <span className="text-[9px] font-bold font-mono tracking-tight">{customerPhone}</span>
                            )}
                         </div>
                         
                         {/* Issue Box - Auto-truncated for 55mm height safety */}
                         <div className="flex flex-col mb-1 bg-black text-white p-1">
                            <div className="text-[10px] font-black uppercase leading-tight italic break-words">
                                {repair.issue.length > 45 ? repair.issue.substring(0, 42) + '...' : repair.issue}
                            </div>
                         </div>

                        {/* Barcode and Brand - Bottom Anchored */}
                        <div className="mt-auto pt-1 border-t border-black">
                            <img 
                                src={`https://bwipjs-api.metafloor.com/?bcid=code128&text=${repair.id}&scale=2&height=8&includetext=false`} 
                                alt="barcode"
                                className="h-6 w-full object-contain mb-0.5 grayscale invert brightness-0"
                                style={{ filter: 'brightness(0)' }}
                            />
                            <div className="flex justify-between items-center">
                                 <span className="text-[7px] font-black font-mono tracking-tighter uppercase">IMEI: {repair.imei.substring(0, 11)}..</span>
                                 <span className="text-[7px] font-black uppercase tracking-tighter bg-black text-white px-1">TECHWORLD</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RepairTicket;