import { useState } from 'react';
import { Link } from 'react-router';
import { useProjects, useCreateProject } from '../hooks/use-projects';
import type { Project } from '../hooks/use-projects';
import ItemForm from '../components/ItemForm';

const STATUS_TABS: Array<{ label: string; value: string | undefined }> = [
  { label: 'All', value: undefined },
  { label: 'Idea', value: 'idea' },
  { label: 'Active', value: 'active' },
  { label: 'Paused', value: 'paused' },
  { label: 'Completed', value: 'completed' },
  { label: 'Archived', value: 'archived' },
];

const STATUS_BADGE: Record<Project['status'], string> = {
  idea: 'bg-slate-700 text-slate-300',
  active: 'bg-green-900/60 text-green-300',
  paused: 'bg-yellow-900/60 text-yellow-300',
  completed: 'bg-blue-900/60 text-blue-300',
  archived: 'bg-gray-800 text-gray-400',
};

const projectFields = [
  { name: 'name', label: 'Name', required: true, placeholder: 'e.g. LED Matrix Clock' },
  { name: 'description', label: 'Description', placeholder: 'Short description…' },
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
  { name: 'startDate', label: 'Start Date', type: 'text' as const, placeholder: 'YYYY-MM-DD' },
  { name: 'notes', label: 'Notes', placeholder: 'Any additional notes…' },
];

export default function ProjectsPage() {
  const [showForm, setShowForm] = useState(false);
  const [activeStatus, setActiveStatus] = useState<string | undefined>(undefined);
  const { data: projects, isLoading, error } = useProjects(activeStatus ? { status: activeStatus } : undefined);
  const createMutation = useCreateProject();

  function handleCreate(data: Record<string, unknown>) {
    createMutation.mutate(data as Partial<Project>, {
      onSuccess: () => setShowForm(false),
    });
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-100">Projects</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          + New Project
        </button>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-1 flex-wrap">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.label}
            onClick={() => setActiveStatus(tab.value)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              activeStatus === tab.value
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* New Project modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-slate-100 mb-4">New Project</h2>
            <ItemForm
              fields={projectFields}
              onSubmit={handleCreate}
              onCancel={() => setShowForm(false)}
              isLoading={createMutation.isPending}
              submitLabel="Create"
            />
          </div>
        </div>
      )}

      {/* Loading skeleton */}
      {isLoading && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-slate-800 rounded-lg h-28 animate-pulse" />
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-900/30 border border-red-800 rounded-lg p-4 text-red-300 text-sm">
          Failed to load projects: {(error as Error).message}
        </div>
      )}

      {/* Project cards */}
      {projects && (
        <>
          <p className="text-slate-500 text-sm">
            {projects.length} project{projects.length !== 1 ? 's' : ''}
          </p>

          {projects.length === 0 && (
            <div className="text-center py-12 text-slate-500">
              No projects{activeStatus ? ` with status "${activeStatus}"` : ''}. Create your first one!
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <Link
                key={p.id}
                to={`/projects/${p.id}`}
                className="block bg-slate-800 rounded-xl p-4 hover:bg-slate-750 border border-slate-700 hover:border-slate-600 transition-colors"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h2 className="text-slate-100 font-semibold leading-snug">{p.name}</h2>
                  <span className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_BADGE[p.status]}`}>
                    {p.status}
                  </span>
                </div>
                {p.description && (
                  <p className="text-slate-400 text-sm line-clamp-2">{p.description}</p>
                )}
                {p.startDate && (
                  <p className="text-slate-500 text-xs mt-2">Started {p.startDate}</p>
                )}
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
