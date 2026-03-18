import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import {
  useProject,
  useUpdateProject,
  useDeleteProject,
  useLinkItem,
  useUnlinkItem,
} from '../hooks/use-projects';
import type { Project } from '../hooks/use-projects';
import ItemForm from '../components/ItemForm';

const STATUS_BADGE: Record<Project['status'], string> = {
  idea: 'bg-slate-700 text-slate-300',
  active: 'bg-green-900/60 text-green-300',
  paused: 'bg-yellow-900/60 text-yellow-300',
  completed: 'bg-blue-900/60 text-blue-300',
  archived: 'bg-gray-800 text-gray-400',
};

const ITEM_TYPE_BADGE: Record<string, string> = {
  component: 'bg-blue-900/50 text-blue-300',
  consumable: 'bg-orange-900/50 text-orange-300',
  equipment: 'bg-purple-900/50 text-purple-300',
};

const ITEM_TYPE_PATH: Record<string, string> = {
  component: '/components',
  consumable: '/consumables',
  equipment: '/equipment',
};

const projectEditFields = [
  { name: 'name', label: 'Name', required: true },
  { name: 'description', label: 'Description' },
  {
    name: 'status',
    label: 'Status',
    type: 'select' as const,
    options: [
      { value: 'idea', label: 'Idea' },
      { value: 'active', label: 'Active' },
      { value: 'paused', label: 'Paused' },
      { value: 'completed', label: 'Completed' },
      { value: 'archived', label: 'Archived' },
    ],
  },
  { name: 'startDate', label: 'Start Date', placeholder: 'YYYY-MM-DD' },
  { name: 'notes', label: 'Notes' },
];

const addItemFields = [
  {
    name: 'itemType',
    label: 'Item Type',
    type: 'select' as const,
    required: true,
    options: [
      { value: 'component', label: 'Component' },
      { value: 'consumable', label: 'Consumable' },
      { value: 'equipment', label: 'Equipment' },
    ],
  },
  { name: 'itemId', label: 'Item ID', required: true, placeholder: 'Paste the item UUID here' },
  { name: 'quantityUsed', label: 'Quantity Used', type: 'number' as const, placeholder: 'optional' },
];

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: project, isLoading, error } = useProject(id!);
  const updateMutation = useUpdateProject(id!);
  const deleteMutation = useDeleteProject(id!);
  const linkMutation = useLinkItem(id!);
  const unlinkMutation = useUnlinkItem(id!);

  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showAddItem, setShowAddItem] = useState(false);
  const [confirmUnlinkId, setConfirmUnlinkId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg h-8 w-32 animate-pulse" />
        <div className="bg-slate-800 rounded-lg h-48 animate-pulse" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="space-y-4">
        <Link to="/projects" className="text-blue-400 hover:text-blue-300 text-sm">
          ← Back to Projects
        </Link>
        <div className="bg-red-900/30 border border-red-800 rounded-lg p-4 text-red-300">
          Project not found.
        </div>
      </div>
    );
  }

  function handleUpdate(data: Record<string, unknown>) {
    updateMutation.mutate(data as Partial<Project>, {
      onSuccess: () => setEditing(false),
    });
  }

  function handleDelete() {
    deleteMutation.mutate(undefined, {
      onSuccess: () => navigate('/projects'),
    });
  }

  function handleAddItem(data: Record<string, unknown>) {
    const payload = {
      itemType: data.itemType as string,
      itemId: data.itemId as string,
      quantityUsed: data.quantityUsed ? Number(data.quantityUsed) : null,
    };
    linkMutation.mutate(payload, {
      onSuccess: () => setShowAddItem(false),
    });
  }

  function handleUnlink(linkId: string) {
    unlinkMutation.mutate(linkId, {
      onSuccess: () => setConfirmUnlinkId(null),
    });
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <Link to="/projects" className="text-blue-400 hover:text-blue-300 text-sm">
        ← Back to Projects
      </Link>

      {/* Title row */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-2xl font-bold text-slate-100">{project.name}</h1>
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_BADGE[project.status]}`}>
            {project.status}
          </span>
        </div>
        <div className="flex gap-2 shrink-0">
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

      {/* Edit form */}
      {editing ? (
        <div className="bg-slate-900 rounded-xl p-6">
          <ItemForm
            fields={projectEditFields}
            initialData={project as unknown as Record<string, unknown>}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(false)}
            isLoading={updateMutation.isPending}
          />
        </div>
      ) : (
        <>
          {/* Info card */}
          <div className="bg-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-medium text-slate-400 uppercase tracking-wider">Details</h2>
            <div className="space-y-2 text-sm">
              {project.description && (
                <InfoRow label="Description" value={project.description} />
              )}
              {project.startDate && (
                <InfoRow label="Start Date" value={project.startDate} />
              )}
              <InfoRow label="Created" value={new Date(project.createdAt).toLocaleDateString()} />
              <InfoRow label="Updated" value={new Date(project.updatedAt).toLocaleDateString()} />
            </div>
          </div>

          {/* Notes section */}
          {project.notes && (
            <div className="bg-slate-800 rounded-xl p-5">
              <h2 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-2">Notes</h2>
              <p className="text-slate-300 text-sm whitespace-pre-wrap">{project.notes}</p>
            </div>
          )}
        </>
      )}

      {/* BOM section */}
      <div className="bg-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-slate-400 uppercase tracking-wider">
            Bill of Materials ({project.items.length})
          </h2>
          <button
            onClick={() => setShowAddItem(true)}
            className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
          >
            + Add Item
          </button>
        </div>

        {project.items.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-6">
            No items linked yet. Click "Add Item" to link a component, consumable, or piece of equipment.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-400 text-left border-b border-slate-700">
                  <th className="pb-2 font-medium">Type</th>
                  <th className="pb-2 font-medium">Item ID</th>
                  <th className="pb-2 font-medium text-right">Qty Used</th>
                  <th className="pb-2 font-medium">Added</th>
                  <th className="pb-2" />
                </tr>
              </thead>
              <tbody>
                {project.items.map((item) => (
                  <tr key={item.id} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                    <td className="py-3">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${ITEM_TYPE_BADGE[item.itemType] ?? 'bg-slate-700 text-slate-300'}`}>
                        {item.itemType}
                      </span>
                    </td>
                    <td className="py-3">
                      <Link
                        to={`${ITEM_TYPE_PATH[item.itemType] ?? ''}/${item.itemId}`}
                        className="text-blue-400 hover:text-blue-300 font-mono text-xs"
                      >
                        {item.itemId}
                      </Link>
                    </td>
                    <td className="py-3 text-right text-slate-300">
                      {item.quantityUsed ?? '—'}
                    </td>
                    <td className="py-3 text-slate-500 text-xs">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => setConfirmUnlinkId(item.id)}
                        className="text-red-400 hover:text-red-300 text-xs px-2 py-1 rounded transition-colors"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Item modal */}
      {showAddItem && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-bold text-slate-100 mb-4">Add Item to BOM</h2>
            <ItemForm
              fields={addItemFields}
              onSubmit={handleAddItem}
              onCancel={() => setShowAddItem(false)}
              isLoading={linkMutation.isPending}
              submitLabel="Add"
            />
          </div>
        </div>
      )}

      {/* Confirm unlink modal */}
      {confirmUnlinkId && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-xl p-6 w-full max-w-sm">
            <h2 className="text-lg font-bold text-slate-100 mb-2">Remove Item?</h2>
            <p className="text-slate-400 text-sm mb-4">
              This will unlink the item from this project. The item itself will not be deleted.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => handleUnlink(confirmUnlinkId)}
                disabled={unlinkMutation.isPending}
                className="flex-1 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-semibold rounded-lg py-2.5 text-sm"
              >
                {unlinkMutation.isPending ? 'Removing…' : 'Remove'}
              </button>
              <button
                onClick={() => setConfirmUnlinkId(null)}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 font-semibold rounded-lg py-2.5 text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm delete modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-xl p-6 w-full max-w-sm">
            <h2 className="text-lg font-bold text-slate-100 mb-2">Delete Project?</h2>
            <p className="text-slate-400 text-sm mb-4">
              This will permanently delete "{project.name}" and all its item links. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="flex-1 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-semibold rounded-lg py-2.5 text-sm"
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
    <div className="flex justify-between gap-4">
      <span className="text-slate-400 shrink-0">{label}</span>
      <span className="text-slate-200 text-right">{value}</span>
    </div>
  );
}
