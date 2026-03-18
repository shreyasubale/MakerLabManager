import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import type { Location } from '../hooks/use-locations';

export interface QrLabelPrintProps {
  locations: Location[];
  onClose: () => void;
}

interface LabelData {
  id: string;
  name: string;
  type: Location['type'];
  dataUrl: string;
}

export default function QrLabelPrint({ locations, onClose }: QrLabelPrintProps) {
  const [labels, setLabels] = useState<LabelData[]>([]);
  const [generating, setGenerating] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function generateQRCodes() {
      const results: LabelData[] = [];
      for (const loc of locations) {
        try {
          const dataUrl = await QRCode.toDataURL(`/locations/${loc.id}`, {
            width: 150,
            margin: 1,
            color: { dark: '#000000', light: '#ffffff' },
          });
          results.push({ id: loc.id, name: loc.name, type: loc.type, dataUrl });
        } catch {
          // skip failed QR codes
        }
      }
      if (!cancelled) {
        setLabels(results);
        setGenerating(false);
      }
    }

    generateQRCodes();
    return () => { cancelled = true; };
  }, [locations]);

  return (
    <>
      {/* Print styles injected into head */}
      <style>{`
        @media print {
          body > * { display: none !important; }
          .qr-print-overlay { display: block !important; position: static !important; background: white !important; }
          .qr-print-overlay .no-print { display: none !important; }
          .qr-label-grid { display: grid !important; }
        }
      `}</style>

      <div className="qr-print-overlay fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
          {/* Header */}
          <div className="no-print flex items-center justify-between p-4 border-b border-gray-200">
            <div>
              <h2 className="text-lg font-bold text-gray-900">QR Label Print Preview</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {locations.length} label{locations.length !== 1 ? 's' : ''} — 50mm × 30mm each
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                disabled={generating}
                className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
              >
                {generating ? 'Generating…' : 'Print'}
              </button>
              <button
                onClick={onClose}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>

          {/* Label grid */}
          <div className="overflow-y-auto p-4">
            {generating ? (
              <div className="flex items-center justify-center py-12 text-gray-500">
                Generating QR codes…
              </div>
            ) : (
              <div
                className="qr-label-grid grid gap-2"
                style={{
                  gridTemplateColumns: 'repeat(auto-fill, minmax(189px, 1fr))',
                }}
              >
                {labels.map((label) => (
                  <div
                    key={label.id}
                    className="border border-gray-300 rounded flex flex-row items-center gap-2 p-1.5 bg-white"
                    style={{ width: '189px', height: '113px', boxSizing: 'border-box' }}
                  >
                    <img
                      src={label.dataUrl}
                      alt={`QR code for ${label.name}`}
                      style={{ width: '80px', height: '80px', flexShrink: 0 }}
                    />
                    <div className="flex flex-col justify-center min-w-0">
                      <span
                        className="font-bold text-gray-900 leading-tight break-words"
                        style={{ fontSize: '11px', wordBreak: 'break-word' }}
                      >
                        {label.name}
                      </span>
                      <span
                        className="text-gray-500 mt-1 uppercase tracking-wide"
                        style={{ fontSize: '9px' }}
                      >
                        {label.type}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
