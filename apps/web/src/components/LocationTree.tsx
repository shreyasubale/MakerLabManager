import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { Location } from '../hooks/use-locations';

const TYPE_ICONS: Record<Location['type'], string> = {
  room: '📍',
  shelf: '📦',
  bin: '🗃️',
  drawer: '🗄️',
  custom: '📌',
};

interface LocationTreeNodeProps {
  location: Location;
  depth: number;
  selectedIds?: Set<string>;
  onToggleSelect?: (id: string) => void;
}

function LocationTreeNode({ location, depth, selectedIds, onToggleSelect }: LocationTreeNodeProps) {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(depth === 0);
  const hasChildren = location.children && location.children.length > 0;

  return (
    <div>
      <div
        className="flex items-center gap-1 py-1.5 px-2 rounded-lg hover:bg-slate-800 transition-colors group"
        style={{ paddingLeft: `${depth * 20 + 8}px` }}
      >
        {/* Expand/collapse toggle */}
        <button
          onClick={() => setExpanded((e) => !e)}
          className={`w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-300 transition-colors flex-shrink-0 ${
            !hasChildren ? 'invisible' : ''
          }`}
          aria-label={expanded ? 'Collapse' : 'Expand'}
        >
          {expanded ? '▾' : '▸'}
        </button>

        {/* Selection checkbox */}
        {onToggleSelect && (
          <input
            type="checkbox"
            checked={selectedIds?.has(location.id) ?? false}
            onChange={() => onToggleSelect(location.id)}
            className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-blue-500 flex-shrink-0"
            onClick={(e) => e.stopPropagation()}
          />
        )}

        {/* Type icon */}
        <span className="text-base flex-shrink-0" title={location.type}>
          {TYPE_ICONS[location.type]}
        </span>

        {/* Name — navigates on click */}
        <button
          onClick={() => navigate(`/locations/${location.id}`)}
          className="text-sm text-slate-200 hover:text-blue-400 transition-colors text-left truncate font-medium"
        >
          {location.name}
        </button>

        {/* Type badge */}
        <span className="ml-auto text-xs text-slate-500 px-1.5 py-0.5 bg-slate-800 rounded opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          {location.type}
        </span>
      </div>

      {/* Children */}
      {expanded && hasChildren && (
        <div>
          {location.children!.map((child) => (
            <LocationTreeNode
              key={child.id}
              location={child}
              depth={depth + 1}
              selectedIds={selectedIds}
              onToggleSelect={onToggleSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export interface LocationTreeProps {
  locations: Location[];
  selectedIds?: Set<string>;
  onToggleSelect?: (id: string) => void;
}

export default function LocationTree({ locations, selectedIds, onToggleSelect }: LocationTreeProps) {
  if (locations.length === 0) {
    return (
      <div className="text-center py-12 text-slate-500">
        No locations yet. Add your first one!
      </div>
    );
  }

  return (
    <div className="space-y-0.5">
      {locations.map((loc) => (
        <LocationTreeNode
          key={loc.id}
          location={loc}
          depth={0}
          selectedIds={selectedIds}
          onToggleSelect={onToggleSelect}
        />
      ))}
    </div>
  );
}
