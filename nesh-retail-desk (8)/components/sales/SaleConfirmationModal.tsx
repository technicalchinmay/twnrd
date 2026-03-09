
import React, { useRef } from 'react';
import Modal from '../common/Modal';
import { Invoice } from '../../types';
import Receipt from '../common/Receipt';

interface SaleConfirmationModalProps {
    invoice: Invoice;
    onClose: () => void;
}

const SaleConfirmationModal: React.FC<SaleConfirmationModalProps> = ({ invoice, onClose }) => {
    const printRef = useRef<HTMLDivElement>(null);
    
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

    return (
        <Modal title="Sale Completed" onClose={onClose} size="lg">
            <div>
                 <div className="flex justify-center bg-gray-100 p-4 rounded-lg overflow-auto max-h-[60vh]">
                     <div ref={printRef} className="bg-white shadow-lg">
                        <Receipt invoice={invoice} />
                     </div>
                </div>
                 <div className="flex justify-end pt-6 gap-2">
                    <button onClick={onClose} className="btn btn-secondary">Close</button>
                    <button onClick={handlePrint} className="btn btn-primary">Print Invoice</button>
                </div>
            </div>
        </Modal>
    );
};

export default SaleConfirmationModal;
