import { useState } from 'react';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import QrScanner from '../components/QrScanner';
import StockAdjuster from '../components/StockAdjuster';
import { useLocationContents } from '../hooks/use-locations';
import type { LocationContents } from '../hooks/use-locations';
import { api } from '../lib/api';

type PageState = 'scanning' | 'viewing' | 'adjusting';

type AdjustableItem =
  | { kind: 'component'; id: string; name: string; quantity: number; value: string | null }
  | { kind: 'consumable'; id: string; name: string; quantity: number; unit: string };

const EQUIPMENT_STATUS_COLORS: Record<string, string> = {
  operational: 'bg-green-900/50 text-green-300',
  maintenance: 'bg-yellow-900/50 text-yellow-300',
  broken: 'bg-red-900/50 text-red-300',
  retired: 'bg-slate-700 text-slate-400',
};

const LOW_STOCK_THRESHOLD = 5;

// ---------- Viewing sub-component ----------

interface ViewingProps {
  locationId: string;
  contents: LocationContents;
  onSelectItem: (item: AdjustableItem) => void;
  onScanAgain: () => void;
}

function ViewingContents({ locationId: _locationId, contents, onSelectItem, onScanAgain }: ViewingProps) {
  const { location, components, consumables, equipment } = contents;
  const hasItems = components.length > 0 || consumables.length > 0 || equipment.length > 0;

  // Build breadcrumb path from parent chain (we only have the location object here)
  const breadcrumb = location.parentId ? `… / ${location.name}` : location.name;

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-0.5">
            {breadcrumb}
          </p>
          <h1 className="text-xl font-bold text-slate-100">{location.name}</h1>
          {location.description && (
            <p className="text-sm text-slate-400 mt-0.5">{location.description}</p>
          )}
        </div>
        <button
          onClick={onScanAgain}
          className="flex-shrink-0 bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm px-4 py-2 rounded-lg transition-colors font-medium"
        >
          Scan Again
        </button>
      </div>

      {/* Contents list */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-4">
        {!hasItems && (
          <div className="bg-slate-800 rounded-xl p-6 text-center text-slate-500 text-sm">
            No items stored at this location.
          </div>
        )}

        {/* Components */}
        {components.length > 0 && (
          <div className="bg-slate-800 rounded-xl p-4">
            <h2 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">
              Components ({components.length})
            </h2>
            <div className="space-y-1">
              {components.map((c) => {
                const isLow = c.quantity <= LOW_STOCK_THRESHOLD;
                return (
                  <button
                    key={c.id}
                    onClick={() =>
                      onSelectItem({ kind: 'component', id: c.id, name: c.name, quantity: c.quantity, value: c.value })
                    }
                    className={`w-full flex justify-between items-center py-3 px-3 rounded-lg transition-colors text-left active:scale-[0.98] ${
                      isLow
                        ? 'bg-yellow-900/20 hover:bg-yellow-900/30 border border-yellow-800/40'
                        : 'hover:bg-slate-700/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="text-sm font-medium text-slate-100 block truncate">{c.name}</span>
                      {c.value && (
                        <span className="text-xs text-slate-500 mt-0.5 block">{c.value}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                      {isLow && (
                        <span className="text-xs text-yellow-400 font-medium">Low</span>
                      )}
                      <span className={`text-sm font-semibold ${isLow ? 'text-yellow-300' : 'text-slate-200'}`}>
                        ×{c.quantity}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Consumables */}
        {consumables.length > 0 && (
          <div className="bg-slate-800 rounded-xl p-4">
            <h2 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">
              Consumables ({consumables.length})
            </h2>
            <div className="space-y-1">
              {consumables.map((c) => {
                const isLow = c.quantity <= LOW_STOCK_THRESHOLD;
                return (
                  <button
                    key={c.id}
                    onClick={() =>
                      onSelectItem({ kind: 'consumable', id: c.id, name: c.name, quantity: c.quantity, unit: c.unit })
                    }
                    className={`w-full flex justify-between items-center py-3 px-3 rounded-lg transition-colors text-left active:scale-[0.98] ${
                      isLow
                        ? 'bg-yellow-900/20 hover:bg-yellow-900/30 border border-yellow-800/40'
                        : 'hover:bg-slate-700/60'
                    }`}
                  >
                    <span className="text-sm font-medium text-slate-100 truncate">{c.name}</span>
                    <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                      {isLow && (
                        <span className="text-xs text-yellow-400 font-medium">Low</span>
                      )}
                      <span className={`text-sm font-semibold ${isLow ? 'text-yellow-300' : 'text-slate-200'}`}>
                        {c.quantity} <span className="font-normal text-slate-400">{c.unit}</span>
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Equipment (display only) */}
        {equipment.length > 0 && (
          <div className="bg-slate-800 rounded-xl p-4">
            <h2 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">
              Equipment ({equipment.length})
            </h2>
            <div className="space-y-1">
              {equipment.map((eq) => (
                <div
                  key={eq.id}
                  className="flex justify-between items-center py-3 px-3 rounded-lg"
                >
                  <span className="text-sm font-medium text-slate-100 truncate">{eq.name}</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ml-3 ${
                      EQUIPMENT_STATUS_COLORS[eq.status] ?? 'bg-slate-700 text-slate-400'
                    }`}
                  >
                    {eq.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- Main page ----------

export default function ScannerPage() {
  const qc = useQueryClient();
  const [pageState, setPageState] = useState<PageState>('scanning');
  const [locationId, setLocationId] = useState<string>('');
  const [selectedItem, setSelectedItem] = useState<AdjustableItem | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  const {
    data: contents,
    isLoading: contentsLoading,
    error: contentsError,
  } = useLocationContents(locationId);

  // Stock adjustment mutations
  const componentAdjust = useMutation({
    mutationFn: ({ id, amount, reason }: { id: string; amount: number; reason?: string }) =>
      api.post(`/components/${id}/adjust`, { amount, reason }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['locations', locationId, 'contents'] });
    },
  });

  const consumableAdjust = useMutation({
    mutationFn: ({ id, amount, reason }: { id: string; amount: number; reason?: string }) =>
      api.post(`/consumables/${id}/adjust`, { amount, reason }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['locations', locationId, 'contents'] });
    },
  });

  function handleScan(decodedText: string) {
    setScanError(null);
    // Extract location ID from URL pattern /locations/:id
    // The QR code may encode a full URL or just the path
    const match = decodedText.match(/\/locations\/([^/?#\s]+)/);
    if (match) {
      setLocationId(match[1]);
      setPageState('viewing');
    } else {
      setScanError(`QR code does not encode a location URL.\nScanned: ${decodedText}`);
    }
  }

  function handleSelectItem(item: AdjustableItem) {
    setSelectedItem(item);
    setPageState('adjusting');
  }

  function handleAdjust(amount: number, reason?: string) {
    if (!selectedItem) return;
    if (selectedItem.kind === 'component') {
      componentAdjust.mutate(
        { id: selectedItem.id, amount, reason },
        {
          onSuccess: () => {
            // Update selected item quantity for live preview
            setSelectedItem((prev) =>
              prev ? { ...prev, quantity: prev.quantity + amount } : prev
            );
          },
        }
      );
    } else {
      consumableAdjust.mutate(
        { id: selectedItem.id, amount, reason },
        {
          onSuccess: () => {
            setSelectedItem((prev) =>
              prev ? { ...prev, quantity: prev.quantity + amount } : prev
            );
          },
        }
      );
    }
  }

  const isAdjusting = componentAdjust.isPending || consumableAdjust.isPending;

  // ---- Render ----

  if (pageState === 'scanning') {
    return (
      <div className="flex flex-col h-full min-h-[calc(100vh-4rem)] gap-4">
        <div className="text-center">
          <h1 className="text-lg font-bold text-slate-100">QR Scanner</h1>
          <p className="text-sm text-slate-400 mt-1">Point your camera at a location QR code</p>
        </div>

        {scanError && (
          <div className="bg-red-900/30 border border-red-800 rounded-xl p-3 text-red-300 text-sm whitespace-pre-wrap">
            {scanError}
          </div>
        )}

        <div className="flex-1 flex flex-col min-h-0">
          <QrScanner onScan={handleScan} />
        </div>
      </div>
    );
  }

  if (pageState === 'viewing') {
    return (
      <div className="flex flex-col h-full min-h-[calc(100vh-4rem)]">
        {contentsLoading && (
          <div className="space-y-4">
            <div className="bg-slate-800 rounded-lg h-10 w-48 animate-pulse" />
            <div className="bg-slate-800 rounded-xl h-40 animate-pulse" />
          </div>
        )}

        {contentsError && (
          <div className="space-y-4">
            <div className="bg-red-900/30 border border-red-800 rounded-xl p-4 text-red-300 text-sm">
              Failed to load location contents.
            </div>
            <button
              onClick={() => setPageState('scanning')}
              className="w-full bg-slate-700 hover:bg-slate-600 text-slate-300 font-medium rounded-xl py-3 text-sm transition-colors"
            >
              Scan Again
            </button>
          </div>
        )}

        {!contentsLoading && !contentsError && contents && (
          <ViewingContents
            locationId={locationId}
            contents={contents}
            onSelectItem={handleSelectItem}
            onScanAgain={() => setPageState('scanning')}
          />
        )}
      </div>
    );
  }

  // adjusting state
  if (pageState === 'adjusting' && selectedItem) {
    const unit = selectedItem.kind === 'consumable' ? selectedItem.unit : undefined;

    return (
      <div className="flex flex-col gap-5 max-w-lg">
        {/* Back button */}
        <button
          onClick={() => setPageState('viewing')}
          className="flex items-center gap-1.5 text-blue-400 hover:text-blue-300 text-sm font-medium w-fit transition-colors"
        >
          ← Back
        </button>

        {/* Item header */}
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider font-medium mb-0.5">
            {selectedItem.kind === 'component' ? 'Component' : 'Consumable'}
          </p>
          <h1 className="text-xl font-bold text-slate-100">{selectedItem.name}</h1>
          {selectedItem.kind === 'component' && selectedItem.value && (
            <p className="text-sm text-slate-400 mt-0.5">{selectedItem.value}</p>
          )}
        </div>

        {/* Adjuster */}
        <StockAdjuster
          currentQuantity={selectedItem.quantity}
          unit={unit}
          onAdjust={handleAdjust}
          isLoading={isAdjusting}
        />

        {/* Success / error feedback */}
        {(componentAdjust.isSuccess || consumableAdjust.isSuccess) && (
          <div className="bg-green-900/30 border border-green-800 rounded-xl p-3 text-green-300 text-sm">
            Stock adjusted successfully.
          </div>
        )}
        {(componentAdjust.isError || consumableAdjust.isError) && (
          <div className="bg-red-900/30 border border-red-800 rounded-xl p-3 text-red-300 text-sm">
            {String(
              (componentAdjust.error ?? consumableAdjust.error ?? 'Adjustment failed')
            )}
          </div>
        )}
      </div>
    );
  }

  return null;
}
