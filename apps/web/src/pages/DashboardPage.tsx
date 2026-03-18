import { Link } from 'react-router';
import { useDashboard } from '../hooks/use-dashboard';

function StatCard({
  label,
  value,
  icon,
  iconBg,
  iconColor,
}: {
  label: string;
  value: number | undefined;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <div className="bg-slate-800 rounded-xl p-4 flex items-center gap-4">
      <div className={`${iconBg} ${iconColor} rounded-lg p-3 flex-shrink-0`}>
        {icon}
      </div>
      <div>
        <p className="text-slate-400 text-sm font-medium">{label}</p>
        <p className="text-slate-100 text-2xl font-bold">
          {value ?? <span className="text-slate-500">—</span>}
        </p>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-slate-800 rounded-xl p-4 flex items-center gap-4 animate-pulse">
      <div className="bg-slate-700 rounded-lg w-12 h-12 flex-shrink-0" />
      <div className="space-y-2 flex-1">
        <div className="bg-slate-700 rounded h-3 w-24" />
        <div className="bg-slate-700 rounded h-7 w-16" />
      </div>
    </div>
  );
}

function SkeletonList({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="bg-slate-700 rounded h-12" />
      ))}
    </div>
  );
}

function ComponentIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" />
    </svg>
  );
}

function ConsumableIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  );
}

function EquipmentIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  );
}

export default function DashboardPage() {
  const { data, isLoading, isError, error } = useDashboard();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Dashboard</h1>
        <p className="text-slate-400 text-sm mt-1">Overview of your Maker Lab inventory</p>
      </div>

      {/* Error banner */}
      {isError && (
        <div className="bg-red-900/40 border border-red-700 text-red-300 rounded-lg px-4 py-3 text-sm">
          Failed to load dashboard data: {error instanceof Error ? error.message : 'Unknown error'}
        </div>
      )}

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {isLoading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : (
          <>
            <StatCard
              label="Components"
              value={data?.counts.components}
              iconBg="bg-blue-900/50"
              iconColor="text-blue-400"
              icon={<ComponentIcon />}
            />
            <StatCard
              label="Consumables"
              value={data?.counts.consumables}
              iconBg="bg-amber-900/50"
              iconColor="text-amber-400"
              icon={<ConsumableIcon />}
            />
            <StatCard
              label="Equipment"
              value={data?.counts.equipment}
              iconBg="bg-green-900/50"
              iconColor="text-green-400"
              icon={<EquipmentIcon />}
            />
            <StatCard
              label="Low Stock"
              value={data?.lowStock.length}
              iconBg="bg-red-900/50"
              iconColor="text-red-400"
              icon={<AlertIcon />}
            />
          </>
        )}
      </div>

      {/* Two-column section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Low Stock Alerts */}
        <div className="bg-slate-800 rounded-xl p-5">
          <h2 className="text-slate-100 font-semibold text-base mb-4">Low Stock Alerts</h2>
          {isLoading ? (
            <SkeletonList rows={4} />
          ) : !data?.lowStock.length ? (
            <p className="text-slate-500 text-sm">No low stock items. All good!</p>
          ) : (
            <ul className="space-y-2">
              {data.lowStock.map((item) => {
                const isCritical = item.quantity < item.minQuantity * 0.5;
                const href = item.type === 'component'
                  ? `/components/${item.id}`
                  : `/consumables/${item.id}`;
                return (
                  <li key={item.id}>
                    <Link
                      to={href}
                      className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-slate-700 transition-colors group"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`text-xs font-medium px-1.5 py-0.5 rounded flex-shrink-0 ${
                            item.type === 'component'
                              ? 'bg-blue-900/60 text-blue-300'
                              : 'bg-amber-900/60 text-amber-300'
                          }`}
                        >
                          {item.type}
                        </span>
                        <span className="text-slate-200 text-sm truncate group-hover:text-white">
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                        <span
                          className={`text-xs font-semibold ${
                            isCritical ? 'text-red-400' : 'text-yellow-400'
                          }`}
                        >
                          {item.quantity}
                        </span>
                        <span className="text-slate-500 text-xs">/ {item.minQuantity}</span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Active Projects */}
        <div className="bg-slate-800 rounded-xl p-5">
          <h2 className="text-slate-100 font-semibold text-base mb-4">Active Projects</h2>
          {isLoading ? (
            <SkeletonList rows={4} />
          ) : !data?.activeProjects.length ? (
            <p className="text-slate-500 text-sm">No active projects at the moment.</p>
          ) : (
            <ul className="space-y-2">
              {data.activeProjects.map((project) => (
                <li key={project.id}>
                  <Link
                    to={`/projects/${project.id}`}
                    className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-slate-700 transition-colors group"
                  >
                    <span className="text-slate-200 text-sm truncate group-hover:text-white">
                      {project.name}
                    </span>
                    <StatusBadge status={project.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  let classes = 'bg-slate-700 text-slate-300';
  if (normalized === 'active' || normalized === 'in_progress') {
    classes = 'bg-green-900/60 text-green-300';
  } else if (normalized === 'planning') {
    classes = 'bg-blue-900/60 text-blue-300';
  } else if (normalized === 'on_hold' || normalized === 'paused') {
    classes = 'bg-yellow-900/60 text-yellow-300';
  } else if (normalized === 'completed') {
    classes = 'bg-slate-700 text-slate-400';
  }
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded flex-shrink-0 ml-2 ${classes}`}>
      {status}
    </span>
  );
}
