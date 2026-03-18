import { useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

interface QrScannerProps {
  onScan: (decodedText: string) => void;
  onError?: (error: string) => void;
}

let scannerIdCounter = 0;

export default function QrScanner({ onScan, onError }: QrScannerProps) {
  const idRef = useRef(`qr-scanner-${++scannerIdCounter}`);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    const scannerId = idRef.current;
    const scanner = new Html5Qrcode(scannerId);
    scannerRef.current = scanner;

    scanner
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          onScan(decodedText);
        },
        (errorMessage) => {
          onError?.(errorMessage);
        }
      )
      .catch((err) => {
        onError?.(String(err));
      });

    return () => {
      scanner
        .stop()
        .catch(() => {})
        .finally(() => {
          scanner.clear();
        });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="w-full flex-1 flex flex-col items-center justify-center">
      <div
        id={idRef.current}
        className="w-full rounded-2xl overflow-hidden"
        style={{ minHeight: '300px' }}
      />
    </div>
  );
}
