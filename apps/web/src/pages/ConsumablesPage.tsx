import { useState } from 'react';
import { Link } from 'react-router';
import { useConsumables, useCreateConsumable } from '../hooks/use-consumables';
import type { Consumable } from '../hooks/use-consumables';
import ItemForm from '../components/ItemForm';

const consumableFields = [
  { name: 'name', label: 'Name', required: true, placeholder: 'e.g. PLA Filament' },
  { name: 'unit', label: 'Unit', required: true, placeholder: 'e.g. grams, meters, ml' },
  { name: 'quantity', label: 'Quantity', type: 'number' as const },
  { name: 'minQuantity', label: 'Min Quantity (low stock alert)', type: 'number' as const },
  { name: 'notes', label: 'Notes', placeholder: 'Optional notes' },
];

export default function ConsumablesPage() {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [showLowStock, setShowLowStock] = useState(false);
  const { data: consumables, isLoading, error } = useConsumables(showLowStock ? { lowStock: true } : undefined);
  const createMutation = useCreateConsumable();

  const filtered = consumables?.filter((c) =>
    search
      ? c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.unit?.toLowerCase().includes(search.toLowerCase())
      : true
  );

  function handleCreate(data: Record<string, unknown>) {
    createMutation.mutate(data as Partial<Consumable>, {
      onSuccess: () => setShowForm(false),
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-100">Consumables</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          + Add Consumable
        </button>
      </div>

      {/* Search and filters */}
      <div className="flex gap-3 flex-wrap">
        <input
          type="text"
          placeholder="Search consumables..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[200px] bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={() => setShowLowStock(!showLowStock)}
          className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            showLowStock
              ? 'bg-red-600 text-white'
              : 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700'
          }`}
        >
          Low Stock
        </button>
      </div>

      {/* Add form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-slate-100 mb-4">Add Consumable</h2>
            <ItemForm
              fields={consumableFields}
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
          Failed to load consumables: {(error as Error).message}
        </div>
      )}

      {/* Consumables list */}
      {filtered && (
        <>
          <p className="text-slate-500 text-sm">{filtered.length} consumable{filtered.length !== 1 ? 's' : ''}</p>

          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-400 text-left border-b border-slate-800">
                  <th className="pb-2 font-medium">Name</th>
                  <th className="pb-2 font-medium text-right">Quantity</th>
                  <th className="pb-2 font-medium">Unit</th>
                  <th className="pb-2 font-medium">Stock</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const isLow = c.minQuantity != null && c.quantity <= c.minQuantity;
                  return (
                    <tr key={c.id} className="border-b border-slate-800/50 hover:bg-slate-800/50 transition-colors">
                      <td className="py-3">
                        <Link to={`/consumables/${c.id}`} className="text-blue-400 hover:text-blue-300 font-medium">
                          {c.name}
                        </Link>
                      </td>
                      <td className={`py-3 text-right font-semibold ${isLow ? 'text-red-400' : 'text-slate-100'}`}>
                        {c.quantity}
                      </td>
                      <td className="py-3 text-slate-400">{c.unit}</td>
                      <td className="py-3">
                        {isLow ? (
                          <span className="inline-flex items-center gap-1 text-xs text-red-400 bg-red-900/30 border border-red-800/50 rounded-full px-2 py-0.5">
                            ⚠ Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-xs text-green-400 bg-green-900/30 border border-green-800/50 rounded-full px-2 py-0.5">
                            OK
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-2">
            {filtered.map((c) => {
              const isLow = c.minQuantity != null && c.quantity <= c.minQuantity;
              return (
                <Link
                  key={c.id}
                  to={`/consumables/${c.id}`}
                  className="block bg-slate-800 rounded-lg p-3 hover:bg-slate-750 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-slate-100 font-medium">{c.name}</div>
                      <div className="text-slate-400 text-xs mt-0.5">{c.unit}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <div className={`text-lg font-bold ${isLow ? 'text-red-400' : 'text-slate-100'}`}>
                        {c.quantity}
                      </div>
                      {isLow && (
                        <span className="text-xs text-red-400">⚠ Low</span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-12 text-slate-500">
              {search ? 'No consumables match your search.' : 'No consumables yet. Add your first one!'}
            </div>
          )}
        </>
      )}
    </div>
  );
}
