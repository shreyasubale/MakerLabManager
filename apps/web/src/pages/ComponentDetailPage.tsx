import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import { useComponent, useUpdateComponent, useAdjustStock, useDeleteComponent } from '../hooks/use-components';
import type { Component } from '../hooks/use-components';
import StockAdjuster from '../components/StockAdjuster';
import ItemForm from '../components/ItemForm';

const componentFields = [
  { name: 'name', label: 'Name', required: true },
  { name: 'value', label: 'Value', placeholder: 'e.g. 10kΩ' },
  { name: 'package', label: 'Package', placeholder: 'e.g. SMD0805' },
  { name: 'minQuantity', label: 'Min Quantity', type: 'number' as const },
  { name: 'datasheetUrl', label: 'Datasheet URL', type: 'url' as const },
  { name: 'supplierPartNo', label: 'Supplier Part No.' },
];

export default function ComponentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: component, isLoading, error } = useComponent(id!);
  const updateMutation = useUpdateComponent(id!);
  const adjustMutation = useAdjustStock(id!);
  const deleteMutation = useDeleteComponent(id!);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (isLoading) {
    return <div className="space-y-4"><div className="bg-slate-800 rounded-lg h-48 animate-pulse" /></div>;
  }

  if (error || !component) {
    return (
      <div className="space-y-4">
        <Link to="/components" className="text-blue-400 hover:text-blue-300 text-sm">← Back to Components</Link>
        <div className="bg-red-900/30 border border-red-800 rounded-lg p-4 text-red-300">
          Component not found.
        </div>
      </div>
    );
  }

  function handleUpdate(data: Record<string, unknown>) {
    updateMutation.mutate(data as Partial<Component>, {
      onSuccess: () => setEditing(false),
    });
  }

  function handleDelete() {
    deleteMutation.mutate(undefined, {
      onSuccess: () => navigate('/components'),
    });
  }

  function handleAdjust(amount: number, reason?: string) {
    adjustMutation.mutate({ quantity: amount, reason });
  }

  const isLow = component.minQuantity != null && component.quantity <= component.minQuantity;

  return (
    <div className="space-y-6 max-w-3xl">
      <Link to="/components" className="text-blue-400 hover:text-blue-300 text-sm">← Back to Components</Link>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">{component.name}</h1>
          {component.value && <p className="text-slate-400 mt-1">{component.value}</p>}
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
            fields={componentFields}
            initialData={component as unknown as Record<string, unknown>}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(false)}
            isLoading={updateMutation.isPending}
          />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {/* Info card */}
          <div className="bg-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-medium text-slate-400 uppercase tracking-wider">Details</h2>
            <div className="space-y-2 text-sm">
              <InfoRow label="Quantity" value={
                <span className={isLow ? 'text-red-400 font-semibold' : 'text-slate-100 font-semibold'}>
                  {component.quantity} {isLow && '⚠ Low'}
                </span>
              } />
              {component.minQuantity != null && <InfoRow label="Min Quantity" value={String(component.minQuantity)} />}
              {component.package && <InfoRow label="Package" value={component.package} />}
              {component.supplierPartNo && <InfoRow label="Part No." value={component.supplierPartNo} />}
              {component.datasheetUrl && (
                <InfoRow label="Datasheet" value={
                  <a href={component.datasheetUrl} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300">
                    View Datasheet ↗
                  </a>
                } />
              )}
              <InfoRow label="Added" value={new Date(component.createdAt).toLocaleDateString()} />
            </div>
          </div>

          {/* Stock adjuster */}
          <StockAdjuster
            currentQuantity={component.quantity}
            onAdjust={handleAdjust}
            isLoading={adjustMutation.isPending}
          />
        </div>
      )}

      {/* Delete confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-xl p-6 w-full max-w-sm">
            <h2 className="text-lg font-bold text-slate-100 mb-2">Delete Component?</h2>
            <p className="text-slate-400 text-sm mb-4">
              This will permanently delete "{component.name}". This cannot be undone.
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
