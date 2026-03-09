
import React from 'react';
import Modal from '../common/Modal';

interface ReportDetailsModalProps {
    title: string;
    onClose: () => void;
    children: React.ReactNode;
}

const ReportDetailsModal: React.FC<ReportDetailsModalProps> = ({ title, onClose, children }) => {
    return (
        <Modal title={title} onClose={onClose} size="xl">
            <div className="p-4">
                {children}
                <div className="flex justify-end mt-4">
                    <button onClick={onClose} className="btn btn-secondary">Close</button>
                </div>
            </div>
        </Modal>
    );
};

export default ReportDetailsModal;
