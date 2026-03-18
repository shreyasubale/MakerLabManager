import { useState } from 'react';
import { useLocationTree, useLocations, useCreateLocation } from '../hooks/use-locations';
import type { Location } from '../hooks/use-locations';
import LocationTree from '../components/LocationTree';
import QrLabelPrint from '../components/QrLabelPrint';

const LOCATION_TYPES: Location['type'][] = ['room', 'shelf', 'bin', 'drawer', 'custom'];

// Flatten a tree of locations into a flat list (for parent selector)
function flattenTree(locations: Location[]): Location[] {
  const result: Location[] = [];
  function walk(items: Location[]) {
    for (const loc of items) {
      result.push(loc);
      if (loc.children) walk(loc.children);
    }
  }
  walk(locations);
  return result;
}

// Collect all locations matching selectedIds from a tree
function collectSelected(locations: Location[], ids: Set<string>): Location[] {
  const result: Location[] = [];
  function walk(items: Location[]) {
    for (const loc of items) {
      if (ids.has(loc.id)) result.push(loc);
      if (loc.children) walk(loc.children);
    }
  }
  walk(locations);
  return result;
}

export default function LocationsPage() {
  const { data: tree, isLoading, error } = useLocationTree();
  const { data: flatList } = useLocations();
  const createMutation = useCreateLocation();

  const [showForm, setShowForm] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showPrint, setShowPrint] = useState(false);

  // Form state
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState<Location['type']>('room');
  const [formDescription, setFormDescription] = useState('');
  const [formParentId, setFormParentId] = useState('');

  function handleToggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    createMutation.mutate(
      {
        name: formName,
        type: formType,
        description: formDescription || null,
        parentId: formParentId || null,
      },
      {
        onSuccess: () => {
          setShowForm(false);
          setFormName('');
          setFormType('room');
          setFormDescription('');
          setFormParentId('');
        },
      }
    );
  }

  function handlePrintSelected() {
    if (selectedIds.size === 0) return;
    setShowPrint(true);
  }

  const selectedLocations = tree ? collectSelected(tree, selectedIds) : [];
  const flatLocations = flatList ?? (tree ? flattenTree(tree) : []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-bold text-slate-100">Locations</h1>
        <div className="flex gap-2 flex-wrap">
          {selectMode ? (
            <>
              <button
                onClick={() => {
                  setSelectMode(false);
                  setSelectedIds(new Set());
                }}
                className="bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
              >
                Cancel Selection
              </button>
              <button
                onClick={handlePrintSelected}
                disabled={selectedIds.size === 0}
                className="bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
              >
                Print {selectedIds.size > 0 ? `${selectedIds.size} ` : ''}QR Labels
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setSelectMode(true)}
                className="bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
              >
                Print QR Labels
              </button>
              <button
                onClick={() => setShowForm(true)}
                className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
              >
                + Add Location
              </button>
            </>
          )}
        </div>
      </div>

      {selectMode && (
        <div className="bg-slate-800/60 border border-slate-700 rounded-lg px-4 py-2 text-slate-400 text-sm">
          Check locations to include in QR label print. {selectedIds.size} selected.
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-slate-800 rounded-lg h-10 animate-pulse" />
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-900/30 border border-red-800 rounded-lg p-4 text-red-300 text-sm">
          Failed to load locations: {(error as Error).message}
        </div>
      )}

      {/* Tree */}
      {tree && (
        <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
          <LocationTree
            locations={tree}
            selectedIds={selectMode ? selectedIds : undefined}
            onToggleSelect={selectMode ? handleToggleSelect : undefined}
          />
        </div>
      )}

      {/* Add Location Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-bold text-slate-100 mb-4">Add Location</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">
                  Name <span className="text-red-400">*</span>
                </label>
                <input
                  required
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Shelf A"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-1">Type</label>
                <select
                  value={formType}
                  onChange={(e) => setFormType(e.target.value as Location['type'])}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {LOCATION_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-1">Description</label>
                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  rows={2}
                  placeholder="Optional description"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-1">Parent Location</label>
                <select
                  value={formParentId}
                  onChange={(e) => setFormParentId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">— None (top-level) —</option>
                  {flatLocations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold rounded-lg py-2.5 text-sm transition-colors"
                >
                  {createMutation.isPending ? 'Creating…' : 'Create Location'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 font-semibold rounded-lg py-2.5 text-sm transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Label Print */}
      {showPrint && (
        <QrLabelPrint
          locations={selectedLocations}
          onClose={() => setShowPrint(false)}
        />
      )}
    </div>
  );
}
