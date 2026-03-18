import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import {
  useEquipmentItem,
  useUpdateEquipment,
  useDeleteEquipment,
  useMaintenanceLogs,
  useAddMaintenanceLog,
} from '../hooks/use-equipment';
import type { Equipment } from '../hooks/use-equipment';
import ItemForm from '../components/ItemForm';

const statusOptions = [
  { value: 'available', label: 'Available' },
  { value: 'in_use', label: 'In Use' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'broken', label: 'Broken' },
];

const maintenanceTypeOptions = [
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'repair', label: 'Repair' },
  { value: 'calibration', label: 'Calibration' },
];

const equipmentFields = [
  { name: 'name', label: 'Name', required: true },
  { name: 'description', label: 'Description' },
  { name: 'status', label: 'Status', type: 'select' as const, options: statusOptions },
  { name: 'manufacturer', label: 'Manufacturer' },
  { name: 'model', label: 'Model' },
  { name: 'purchaseDate', label: 'Purchase Date', placeholder: 'YYYY-MM-DD' },
  { name: 'notes', label: 'Notes' },
];

const maintenanceFields = [
  { name: 'type', label: 'Type', type: 'select' as const, options: maintenanceTypeOptions },
  { name: 'notes', label: 'Notes', required: true, placeholder: 'Describe what was done...' },
  { name: 'date', label: 'Date (optional)', placeholder: 'YYYY-MM-DD, defaults to today' },
];

function StatusBadge({ status }: { status: Equipment['status'] }) {
  const styles: Record<Equipment['status'], string> = {
    available: 'bg-green-900/40 text-green-400 border-green-800/50',
    in_use: 'bg-blue-900/40 text-blue-400 border-blue-800/50',
    maintenance: 'bg-yellow-900/40 text-yellow-400 border-yellow-800/50',
    broken: 'bg-red-900/40 text-red-400 border-red-800/50',
  };
  const labels: Record<Equipment['status'], string> = {
    available: 'Available',
    in_use: 'In Use',
    maintenance: 'Maintenance',
    broken: 'Broken',
  };
  return (
    <span className={`inline-flex items-center text-sm border rounded-full px-3 py-1 font-medium ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

export default function EquipmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: equipment, isLoading, error } = useEquipmentItem(id!);
  const updateMutation = useUpdateEquipment(id!);
  const deleteMutation = useDeleteEquipment(id!);
  const { data: maintenanceLogs } = useMaintenanceLogs(id!);
  const addLogMutation = useAddMaintenanceLog(id!);

  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showMaintenanceForm, setShowMaintenanceForm] = useState(false);

  if (isLoading) {
    return <div className="space-y-4"><div className="bg-slate-800 rounded-lg h-48 animate-pulse" /></div>;
  }

  if (error || !equipment) {
    return (
      <div className="space-y-4">
        <Link to="/equipment" className="text-blue-400 hover:text-blue-300 text-sm">← Back to Equipment</Link>
        <div className="bg-red-900/30 border border-red-800 rounded-lg p-4 text-red-300">
          Equipment not found.
        </div>
      </div>
    );
  }

  function handleUpdate(data: Record<string, unknown>) {
    updateMutation.mutate(data as Partial<Equipment>, {
      onSuccess: () => setEditing(false),
    });
  }

  function handleDelete() {
    deleteMutation.mutate(undefined, {
      onSuccess: () => navigate('/equipment'),
    });
  }

  function handleAddLog(data: Record<string, unknown>) {
    addLogMutation.mutate(
      { type: String(data.type || 'maintenance'), notes: String(data.notes || ''), date: data.date ? String(data.date) : undefined },
      { onSuccess: () => setShowMaintenanceForm(false) }
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <Link to="/equipment" className="text-blue-400 hover:text-blue-300 text-sm">← Back to Equipment</Link>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">{equipment.name}</h1>
          {equipment.description && <p className="text-slate-400 mt-1">{equipment.description}</p>}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setEditing(!editing)}
            className="bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm px-3 py-1.5 rounded-lg transition-colors"
          >
            {editing ? 'Cancel' : 'Edit'}
          </button>
          <button
            onClick={() => setConfirmDelete(true)}
            className="bg-red-900/50 hover:bg-red-800/50 text-red-400 text-sm px-3 py-1.5 rounded-lg transition-colors"
          >
            Delete
          </button>
        </div>
      </div>

      {editing ? (
        <div className="bg-slate-900 rounded-xl p-6">
          <ItemForm
            fields={equipmentFields}
            initialData={equipment as unknown as Record<string, unknown>}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(false)}
            isLoading={updateMutation.isPending}
          />
        </div>
      ) : (
        <div className="bg-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-slate-400 uppercase tracking-wider">Details</h2>
            <StatusBadge status={equipment.status} />
          </div>
          <div className="space-y-2 text-sm">
            {equipment.manufacturer && <InfoRow label="Manufacturer" value={equipment.manufacturer} />}
            {equipment.model && <InfoRow label="Model" value={equipment.model} />}
            {equipment.purchaseDate && (
              <InfoRow label="Purchase Date" value={new Date(equipment.purchaseDate).toLocaleDateString()} />
            )}
            {equipment.notes && <InfoRow label="Notes" value={equipment.notes} />}
            <InfoRow label="Added" value={new Date(equipment.createdAt).toLocaleDateString()} />
          </div>
        </div>
      )}

      {/* Maintenance Logs */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-100">Maintenance Log</h2>
          <button
            onClick={() => setShowMaintenanceForm(!showMaintenanceForm)}
            className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-3 py-1.5 rounded-lg transition-colors"
          >
            + Add Entry
          </button>
        </div>

        {showMaintenanceForm && (
          <div className="bg-slate-900 rounded-xl p-5">
            <h3 className="text-sm font-medium text-slate-300 mb-4">New Maintenance Entry</h3>
            <ItemForm
              fields={maintenanceFields}
              onSubmit={handleAddLog}
              onCancel={() => setShowMaintenanceForm(false)}
              isLoading={addLogMutation.isPending}
              submitLabel="Add Entry"
            />
          </div>
        )}

        {maintenanceLogs && maintenanceLogs.length > 0 ? (
          <div className="space-y-2">
            {maintenanceLogs.map((log) => (
              <div key={log.id} className="bg-slate-800 rounded-lg p-4 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    {log.type}
                  </span>
                  <span className="text-xs text-slate-500">
                    {new Date(log.date).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm text-slate-200">{log.notes}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-500 text-sm">
            No maintenance records yet.
          </div>
        )}
      </div>

      {/* Delete confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-xl p-6 w-full max-w-sm">
            <h2 className="text-lg font-bold text-slate-100 mb-2">Delete Equipment?</h2>
            <p className="text-slate-400 text-sm mb-4">
              This will permanently delete "{equipment.name}". This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="flex-1 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-lg py-2.5 text-sm"
              >
                {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 font-semibold rounded-lg py-2.5 text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-400">{label}</span>
      <span className="text-slate-200">{typeof value === 'string' ? value : value}</span>
    </div>
  );
}
