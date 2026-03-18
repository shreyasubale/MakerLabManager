import { useState } from 'react';
import { Link } from 'react-router';
import { useComponents, useCreateComponent } from '../hooks/use-components';
import type { Component } from '../hooks/use-components';
import ItemForm from '../components/ItemForm';

const componentFields = [
  { name: 'name', label: 'Name', required: true, placeholder: 'e.g. 10kΩ Resistor' },
  { name: 'value', label: 'Value', placeholder: 'e.g. 10kΩ, 100µF' },
  { name: 'package', label: 'Package', placeholder: 'e.g. SMD0805, DIP-8' },
  { name: 'quantity', label: 'Quantity', type: 'number' as const },
  { name: 'minQuantity', label: 'Min Quantity (low stock alert)', type: 'number' as const },
  { name: 'datasheetUrl', label: 'Datasheet URL', type: 'url' as const, placeholder: 'https://...' },
  { name: 'supplierPartNo', label: 'Supplier Part No.', placeholder: 'e.g. ROB-12345' },
];

export default function ComponentsPage() {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [showLowStock, setShowLowStock] = useState(false);
  const { data: components, isLoading, error } = useComponents(showLowStock ? { lowStock: true } : undefined);
  const createMutation = useCreateComponent();

  const filtered = components?.filter((c) =>
    search
      ? c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.value?.toLowerCase().includes(search.toLowerCase()) ||
        c.supplierPartNo?.toLowerCase().includes(search.toLowerCase())
      : true
  );

  function handleCreate(data: Record<string, unknown>) {
    createMutation.mutate(data as Partial<Component>, {
      onSuccess: () => setShowForm(false),
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-100">Components</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          + Add Component
        </button>
      </div>

      {/* Search and filters */}
      <div className="flex gap-3 flex-wrap">
        <input
          type="text"
          placeholder="Search components..."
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
            <h2 className="text-lg font-bold text-slate-100 mb-4">Add Component</h2>
            <ItemForm
              fields={componentFields}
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
          Failed to load components: {(error as Error).message}
        </div>
      )}

      {/* Components list */}
      {filtered && (
        <>
          <p className="text-slate-500 text-sm">{filtered.length} component{filtered.length !== 1 ? 's' : ''}</p>

          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-400 text-left border-b border-slate-800">
                  <th className="pb-2 font-medium">Name</th>
                  <th className="pb-2 font-medium">Value</th>
                  <th className="pb-2 font-medium">Package</th>
                  <th className="pb-2 font-medium text-right">Qty</th>
                  <th className="pb-2 font-medium">Part No.</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} className="border-b border-slate-800/50 hover:bg-slate-800/50 transition-colors">
                    <td className="py-3">
                      <Link to={`/components/${c.id}`} className="text-blue-400 hover:text-blue-300 font-medium">
                        {c.name}
                      </Link>
                    </td>
                    <td className="py-3 text-slate-300">{c.value || '—'}</td>
                    <td className="py-3 text-slate-400">{c.package || '—'}</td>
                    <td className={`py-3 text-right font-semibold ${
                      c.minQuantity && c.quantity <= c.minQuantity ? 'text-red-400' : 'text-slate-100'
                    }`}>
                      {c.quantity}
                      {c.minQuantity && c.quantity <= c.minQuantity && (
                        <span className="ml-1 text-xs">⚠</span>
                      )}
                    </td>
                    <td className="py-3 text-slate-500">{c.supplierPartNo || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-2">
            {filtered.map((c) => (
              <Link
                key={c.id}
                to={`/components/${c.id}`}
                className="block bg-slate-800 rounded-lg p-3 hover:bg-slate-750 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="text-slate-100 font-medium">{c.name}</div>
                    {c.value && <div className="text-slate-400 text-xs mt-0.5">{c.value}</div>}
                  </div>
                  <div className={`text-lg font-bold ${
                    c.minQuantity && c.quantity <= c.minQuantity ? 'text-red-400' : 'text-slate-100'
                  }`}>
                    {c.quantity}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-12 text-slate-500">
              {search ? 'No components match your search.' : 'No components yet. Add your first one!'}
            </div>
          )}
        </>
      )}
    </div>
  );
}
