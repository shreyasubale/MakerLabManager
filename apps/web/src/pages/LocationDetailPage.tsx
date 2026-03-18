import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import {
  useLocation,
  useLocationContents,
  useUpdateLocation,
  useDeleteLocation,
} from '../hooks/use-locations';
import type { Location } from '../hooks/use-locations';
import QrLabelPrint from '../components/QrLabelPrint';

const TYPE_BADGE_COLORS: Record<Location['type'], string> = {
  room: 'bg-purple-900/50 text-purple-300 border-purple-800',
  shelf: 'bg-blue-900/50 text-blue-300 border-blue-800',
  bin: 'bg-green-900/50 text-green-300 border-green-800',
  drawer: 'bg-yellow-900/50 text-yellow-300 border-yellow-800',
  custom: 'bg-slate-700 text-slate-300 border-slate-600',
};

const EQUIPMENT_STATUS_COLORS: Record<string, string> = {
  operational: 'bg-green-900/50 text-green-300',
  maintenance: 'bg-yellow-900/50 text-yellow-300',
  broken: 'bg-red-900/50 text-red-300',
  retired: 'bg-slate-700 text-slate-400',
};

const LOCATION_TYPES: Location['type'][] = ['room', 'shelf', 'bin', 'drawer', 'custom'];

export default function LocationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: location, isLoading, error } = useLocation(id!);
  const { data: contents, isLoading: contentsLoading } = useLocationContents(id!);
  const updateMutation = useUpdateLocation(id!);
  const deleteMutation = useDeleteLocation(id!);

  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showPrint, setShowPrint] = useState(false);

  // Edit form state
  const [editName, setEditName] = useState('');
  const [editType, setEditType] = useState<Location['type']>('room');
  const [editDescription, setEditDescription] = useState('');

  function startEditing() {
    if (!location) return;
    setEditName(location.name);
    setEditType(location.type);
    setEditDescription(location.description ?? '');
    setEditing(true);
  }

  function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    updateMutation.mutate(
      { name: editName, type: editType, description: editDescription || null },
      { onSuccess: () => setEditing(false) }
    );
  }

  function handleDelete() {
    deleteMutation.mutate(undefined, {
      onSuccess: () => navigate('/locations'),
    });
  }

  if (isLoading) {
    return (
      <div className="space-y-4 max-w-3xl">
        <div className="bg-slate-800 rounded-lg h-8 w-32 animate-pulse" />
        <div className="bg-slate-800 rounded-lg h-48 animate-pulse" />
      </div>
    );
  }

  if (error || !location) {
    return (
      <div className="space-y-4">
        <Link to="/locations" className="text-blue-400 hover:text-blue-300 text-sm">
          ← Back to Locations
        </Link>
        <div className="bg-red-900/30 border border-red-800 rounded-lg p-4 text-red-300">
          Location not found.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Back link */}
      <Link to="/locations" className="text-blue-400 hover:text-blue-300 text-sm">
        ← Back to Locations
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold text-slate-100">{location.name}</h1>
            <span
              className={`text-xs font-medium px-2 py-0.5 rounded-full border ${TYPE_BADGE_COLORS[location.type]}`}
            >
              {location.type}
            </span>
          </div>
          {location.description && (
            <p className="text-slate-400 text-sm">{location.description}</p>
          )}
        </div>

        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setShowPrint(true)}
            className="bg-green-800/50 hover:bg-green-700/50 text-green-300 text-sm px-3 py-1.5 rounded-lg transition-colors"
          >
            Print QR
          </button>
          <button
            onClick={startEditing}
            className="bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm px-3 py-1.5 rounded-lg transition-colors"
          >
            Edit
          </button>
          <button
            onClick={() => setConfirmDelete(true)}
            className="bg-red-900/50 hover:bg-red-800/50 text-red-400 text-sm px-3 py-1.5 rounded-lg transition-colors"
          >
            Delete
          </button>
        </div>
      </div>

      {/* QR Code display */}
      {location.qrCode && (
        <div className="bg-slate-800 rounded-xl p-5 flex items-center gap-6">
          <img
            src={location.qrCode}
            alt="QR Code"
            className="w-24 h-24 rounded"
          />
          <div>
            <p className="text-sm font-medium text-slate-300">QR Code</p>
            <p className="text-xs text-slate-500 mt-1">Scan to navigate to this location</p>
            <p className="text-xs text-slate-600 mt-2 font-mono break-all">/locations/{location.id}</p>
          </div>
        </div>
      )}

      {/* Contents */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-200">Contents</h2>

        {contentsLoading ? (
          <div className="bg-slate-800 rounded-xl h-24 animate-pulse" />
        ) : contents ? (
          <div className="space-y-4">
            {/* Components */}
            {contents.components.length > 0 && (
              <div className="bg-slate-800 rounded-xl p-4">
                <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-3">
                  Components ({contents.components.length})
                </h3>
                <div className="space-y-2">
                  {contents.components.map((c) => (
                    <Link
                      key={c.id}
                      to={`/components/${c.id}`}
                      className="flex justify-between items-center py-1.5 px-2 rounded-lg hover:bg-slate-700/50 transition-colors"
                    >
                      <div>
                        <span className="text-sm text-blue-400 hover:text-blue-300 font-medium">
                          {c.name}
                        </span>
                        {c.value && (
                          <span className="text-xs text-slate-500 ml-2">{c.value}</span>
                        )}
                      </div>
                      <span className="text-sm font-semibold text-slate-200">×{c.quantity}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Consumables */}
            {contents.consumables.length > 0 && (
              <div className="bg-slate-800 rounded-xl p-4">
                <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-3">
                  Consumables ({contents.consumables.length})
                </h3>
                <div className="space-y-2">
                  {contents.consumables.map((c) => (
                    <Link
                      key={c.id}
                      to={`/consumables/${c.id}`}
                      className="flex justify-between items-center py-1.5 px-2 rounded-lg hover:bg-slate-700/50 transition-colors"
                    >
                      <span className="text-sm text-blue-400 hover:text-blue-300 font-medium">
                        {c.name}
                      </span>
                      <span className="text-sm font-semibold text-slate-200">
                        {c.quantity} {c.unit}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Equipment */}
            {contents.equipment.length > 0 && (
              <div className="bg-slate-800 rounded-xl p-4">
                <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-3">
                  Equipment ({contents.equipment.length})
                </h3>
                <div className="space-y-2">
                  {contents.equipment.map((eq) => (
                    <Link
                      key={eq.id}
                      to={`/equipment/${eq.id}`}
                      className="flex justify-between items-center py-1.5 px-2 rounded-lg hover:bg-slate-700/50 transition-colors"
                    >
                      <span className="text-sm text-blue-400 hover:text-blue-300 font-medium">
                        {eq.name}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          EQUIPMENT_STATUS_COLORS[eq.status] ?? 'bg-slate-700 text-slate-400'
                        }`}
                      >
                        {eq.status}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {contents.components.length === 0 &&
              contents.consumables.length === 0 &&
              contents.equipment.length === 0 && (
                <div className="bg-slate-800 rounded-xl p-6 text-center text-slate-500 text-sm">
                  No items stored at this location.
                </div>
              )}
          </div>
        ) : null}
      </div>

      {/* Child locations */}
      {contents?.location?.children && contents.location.children.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-200">Sub-locations</h2>
          <div className="bg-slate-800 rounded-xl p-4 space-y-1">
            {contents.location.children.map((child) => (
              <Link
                key={child.id}
                to={`/locations/${child.id}`}
                className="flex items-center gap-2 py-2 px-2 rounded-lg hover:bg-slate-700/50 transition-colors"
              >
                <span className="text-slate-100 text-sm font-medium">{child.name}</span>
                <span className="text-xs text-slate-500 px-1.5 py-0.5 bg-slate-700 rounded">
                  {child.type}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-bold text-slate-100 mb-4">Edit Location</h2>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">
                  Name <span className="text-red-400">*</span>
                </label>
                <input
                  required
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Type</label>
                <select
                  value={editType}
                  onChange={(e) => setEditType(e.target.value as Location['type'])}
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
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold rounded-lg py-2.5 text-sm transition-colors"
                >
                  {updateMutation.isPending ? 'Saving…' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 font-semibold rounded-lg py-2.5 text-sm transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-xl p-6 w-full max-w-sm">
            <h2 className="text-lg font-bold text-slate-100 mb-2">Delete Location?</h2>
            <p className="text-slate-400 text-sm mb-4">
              This will permanently delete "{location.name}". This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="flex-1 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-semibold rounded-lg py-2.5 text-sm transition-colors"
              >
                {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 font-semibold rounded-lg py-2.5 text-sm transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Print for this single location */}
      {showPrint && (
        <QrLabelPrint locations={[location]} onClose={() => setShowPrint(false)} />
      )}
    </div>
  );
}
