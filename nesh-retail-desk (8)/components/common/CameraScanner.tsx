import React, { useEffect, useRef, useState } from 'react';
import Modal from './Modal';

interface CameraScannerProps {
    onScan: (result: string) => void;
    onClose: () => void;
}

const CameraScanner: React.FC<CameraScannerProps> = ({ onScan, onClose }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [error, setError] = useState<string>('');
    const [hasPermission, setHasPermission] = useState(false);

    useEffect(() => {
        // Check for browser support
        if (!('BarcodeDetector' in window)) {
            setError('Native Barcode Detector is not supported in this browser. Please use Chrome/Edge or a physical scanner.');
            return;
        }

        const startCamera = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { 
                        facingMode: 'environment',
                        width: { ideal: 1280 },
                        height: { ideal: 720 }
                    }
                });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    setHasPermission(true);
                }
            } catch (err) {
                console.error("Camera Error:", err);
                setError('Could not access camera. Please grant camera permissions.');
            }
        };

        startCamera();

        return () => {
             if (videoRef.current && videoRef.current.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    useEffect(() => {
        if (!hasPermission || !videoRef.current) return;

        // @ts-ignore - BarcodeDetector is an experimental API
        // Added more formats to handle mobile IMEIs (Code 128/39) and varied labels
        const detector = new window.BarcodeDetector({
            formats: [
                'qr_code', 
                'ean_13', 
                'ean_8', 
                'code_128', 
                'code_39', 
                'code_93', 
                'upc_a', 
                'upc_e',
                'codabar',
                'itf',
                'data_matrix'
            ]
        });

        // Increased scanning frequency to 250ms for better responsiveness
        const interval = setInterval(async () => {
             if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
                try {
                    const barcodes = await detector.detect(videoRef.current);
                    if (barcodes.length > 0) {
                        const code = barcodes[0].rawValue;
                        onScan(code);
                        // Play beep sound
                        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
                        const oscillator = audioCtx.createOscillator();
                        const gainNode = audioCtx.createGain();
                        oscillator.connect(gainNode);
                        gainNode.connect(audioCtx.destination);
                        oscillator.type = 'sine';
                        oscillator.frequency.setValueAtTime(1500, audioCtx.currentTime);
                        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
                        oscillator.start();
                        oscillator.stop(audioCtx.currentTime + 0.1);

                        onClose();
                    }
                } catch (e) {
                    console.error("Detection Error:", e);
                }
             }
        }, 250);

        return () => clearInterval(interval);
    }, [hasPermission, onScan, onClose]);

    return (
        <Modal title="Scan Barcode / IMEI" onClose={onClose} size="md">
            <div className="flex flex-col items-center justify-center min-h-[400px] bg-black rounded-lg overflow-hidden relative">
                {error ? (
                    <div className="p-6 text-white text-center max-w-xs">
                        <div className="text-4xl mb-4">⚠️</div>
                        <p className="font-medium">{error}</p>
                    </div>
                ) : (
                    <>
                        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                        <div className="absolute inset-0 border-2 border-indigo-500 opacity-40 pointer-events-none flex items-center justify-center">
                             <div className="w-72 h-20 border-2 border-white/50 rounded-md"></div>
                        </div>
                        <div className="absolute top-4 left-0 right-0 text-center">
                            <span className="inline-block bg-indigo-600/90 text-white text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg">
                                Aligh IMEI Barcode in Box
                            </span>
                        </div>
                        <div className="absolute bottom-4 left-0 right-0 text-center px-4">
                            <p className="text-white/60 text-[9px] font-bold uppercase tracking-tight leading-tight">
                                Tip: If scanning a screen, lower the device brightness to reduce glare.
                            </p>
                        </div>
                    </>
                )}
            </div>
            <div className="flex justify-end mt-4">
                <button onClick={onClose} className="btn btn-secondary uppercase text-[10px] font-black tracking-widest">Cancel Scan</button>
            </div>
        </Modal>
    );
};

export default CameraScanner;