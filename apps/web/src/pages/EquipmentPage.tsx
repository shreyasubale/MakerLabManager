import { useState } from 'react';
import { Link } from 'react-router';
import { useEquipment, useCreateEquipment } from '../hooks/use-equipment';
import type { Equipment } from '../hooks/use-equipment';
import ItemForm from '../components/ItemForm';

const statusOptions = [
  { value: 'available', label: 'Available' },
  { value: 'in_use', label: 'In Use' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'broken', label: 'Broken' },
];

const equipmentFields = [
  { name: 'name', label: 'Name', required: true, placeholder: 'e.g. 3D Printer' },
  { name: 'description', label: 'Description', placeholder: 'Brief description' },
  {
    name: 'status',
    label: 'Status',
    type: 'select' as const,
    options: statusOptions,
  },
  { name: 'manufacturer', label: 'Manufacturer', placeholder: 'e.g. Prusa' },
  { name: 'model', label: 'Model', placeholder: 'e.g. MK4' },
  { name: 'purchaseDate', label: 'Purchase Date', placeholder: 'YYYY-MM-DD' },
  { name: 'notes', label: 'Notes', placeholder: 'Optional notes' },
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
    <span className={`inline-flex items-center text-xs border rounded-full px-2 py-0.5 ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

export default function EquipmentPage() {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const { data: equipment, isLoading, error } = useEquipment(statusFilter ? { status: statusFilter } : undefined);
  const createMutation = useCreateEquipment();

  const filtered = equipment?.filter((e) =>
    search
      ? e.name.toLowerCase().includes(search.toLowerCase()) ||
        e.manufacturer?.toLowerCase().includes(search.toLowerCase()) ||
        e.model?.toLowerCase().includes(search.toLowerCase())
      : true
  );

  function handleCreate(data: Record<string, unknown>) {
    createMutation.mutate(data as Partial<Equipment>, {
      onSuccess: () => setShowForm(false),
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-100">Equipment</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          + Add Equipment
        </button>
      </div>

      {/* Search and filters */}
      <div className="flex gap-3 flex-wrap">
        <input
          type="text"
          placeholder="Search equipment..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[200px] bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Statuses</option>
          {statusOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      {/* Add form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-slate-100 mb-4">Add Equipment</h2>
            <ItemForm
              fields={equipmentFields}
              onSubmit={handleCreate}
              onCancel={() => setShowForm(false)}
              isLoading={createMutation.isPending}
              submitLabel="Create"
            />
          </div>
        </div>
      )}

      {/* Loading / Error */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-slate-800 rounded-lg h-16 animate-pulse" />
          ))}
        </div>
      )}

      {error && (
        <div className="bg-red-900/30 border border-red-800 rounded-lg p-4 text-red-300 text-sm">
          Failed to load equipment: {(error as Error).message}
        </div>
      )}

      {/* Equipment list */}
      {filtered && (
        <>
          <p className="text-slate-500 text-sm">{filtered.length} item{filtered.length !== 1 ? 's' : ''}</p>

          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-400 text-left border-b border-slate-800">
                  <th className="pb-2 font-medium">Name</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium">Manufacturer</th>
                  <th className="pb-2 font-medium">Model</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr key={e.id} className="border-b border-slate-800/50 hover:bg-slate-800/50 transition-colors">
                    <td className="py-3">
                      <Link to={`/equipment/${e.id}`} className="text-blue-400 hover:text-blue-300 font-medium">
                        {e.name}
                      </Link>
                    </td>
                    <td className="py-3">
                      <StatusBadge status={e.status} />
                    </td>
                    <td className="py-3 text-slate-300">{e.manufacturer || '—'}</td>
                    <td className="py-3 text-slate-400">{e.model || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-2">
            {filtered.map((e) => (
              <Link
                key={e.id}
                to={`/equipment/${e.id}`}
                className="block bg-slate-800 rounded-lg p-3 hover:bg-slate-750 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="text-slate-100 font-medium">{e.name}</div>
                    {e.manufacturer && (
                      <div className="text-slate-400 text-xs mt-0.5">{e.manufacturer}{e.model ? ` · ${e.model}` : ''}</div>
                    )}
                  </div>
                  <StatusBadge status={e.status} />
                </div>
              </Link>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-12 text-slate-500">
              {search || statusFilter ? 'No equipment matches your search.' : 'No equipment yet. Add your first one!'}
            </div>
          )}
        </>
      )}
    </div>
  );
}
