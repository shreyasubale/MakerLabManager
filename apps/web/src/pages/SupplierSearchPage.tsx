import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useMutation } from '@tanstack/react-query';
import { api } from '../lib/api';
import ItemForm from '../components/ItemForm';
import { useCreateComponent } from '../hooks/use-components';

const componentFields = [
  { name: 'name', label: 'Name', required: true, placeholder: 'e.g. Arduino Uno R3' },
  { name: 'value', label: 'Value / Description', placeholder: 'e.g. 5V, 16MHz' },
  { name: 'quantity', label: 'Quantity', type: 'number' as const },
  { name: 'minQuantity', label: 'Min Quantity (low stock alert)', type: 'number' as const },
  { name: 'datasheetUrl', label: 'Product URL', type: 'url' as const, placeholder: 'https://...' },
  { name: 'supplierPartNo', label: 'Supplier Part No.', placeholder: 'e.g. ARD-UNO-R3' },
];

interface SearchUrl {
  supplier: string;
  url: string;
}

const SUPPLIER_INFO: Record<string, { label: string; color: string; description: string }> = {
  robu: {
    label: 'Robu.in',
    color: 'bg-orange-600',
    description: 'Popular Indian electronics supplier with Arduino, sensors, and robotics parts',
  },
  electronicscomp: {
    label: 'Electronicscomp',
    color: 'bg-blue-600',
    description: 'Indian supplier for electronic components, dev boards, and modules',
  },
};

export default function SupplierSearchPage() {
  const [inputValue, setInputValue] = useState('');
  const [searchUrls, setSearchUrls] = useState<SearchUrl[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const createMutation = useCreateComponent();
  const navigate = useNavigate();

  const searchMutation = useMutation({
    mutationFn: (query: string) =>
      api.get<{ searchUrls: SearchUrl[] }>(`/suppliers/search?q=${encodeURIComponent(query)}`),
    onSuccess: (data) => setSearchUrls(data.searchUrls),
  });

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = inputValue.trim();
    if (q) searchMutation.mutate(q);
  }

  function handleCreateComponent(data: Record<string, unknown>) {
    createMutation.mutate(data as Parameters<typeof createMutation.mutate>[0], {
      onSuccess: () => {
        setShowAddForm(false);
        navigate('/components');
      },
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Supplier Search</h1>
        <p className="text-slate-400 text-sm mt-1">
          Search Indian electronics suppliers — opens their site in a new tab. Then add items to your inventory manually.
        </p>
      </div>

      {/* Search form */}
      <form onSubmit={handleSearch} className="flex gap-3 flex-wrap">
        <input
          type="text"
          placeholder="Search for components, modules, sensors..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          className="flex-1 min-w-[200px] bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          disabled={!inputValue.trim() || searchMutation.isPending}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition-colors"
        >
          {searchMutation.isPending ? 'Searching…' : 'Search'}
        </button>
      </form>

      {/* Search results — supplier links */}
      {searchUrls.length > 0 && (
        <div className="space-y-3">
          <p className="text-slate-400 text-sm">
            Open search results on supplier websites for "<span className="text-slate-200 font-medium">{inputValue}</span>":
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {searchUrls.map((s) => {
              const info = SUPPLIER_INFO[s.supplier] ?? {
                label: s.supplier,
                color: 'bg-slate-600',
                description: '',
              };
              return (
                <a
                  key={s.supplier}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block bg-slate-800 border border-slate-700 rounded-xl p-5 hover:border-indigo-500 hover:bg-slate-800/80 transition-all group"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`${info.color} text-white text-xs font-bold px-2.5 py-1 rounded-md`}>
                      {info.label}
                    </span>
                    <span className="text-slate-500 text-xs group-hover:text-indigo-400 transition-colors">
                      Opens in new tab ↗
                    </span>
                  </div>
                  <p className="text-slate-300 text-sm">{info.description}</p>
                </a>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick add section */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-slate-100 font-semibold">Found something? Add it to inventory</h2>
            <p className="text-slate-400 text-sm mt-0.5">
              After browsing a supplier, manually add the component here.
            </p>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            {showAddForm ? 'Cancel' : '+ Add Component'}
          </button>
        </div>

        {showAddForm && (
          <div className="mt-4 bg-slate-900 rounded-lg p-5">
            <ItemForm
              fields={componentFields}
              onSubmit={handleCreateComponent}
              onCancel={() => setShowAddForm(false)}
              isLoading={createMutation.isPending}
              submitLabel="Add to Inventory"
            />
          </div>
        )}
      </div>

      {/* Empty state */}
      {searchUrls.length === 0 && !searchMutation.isPending && (
        <div className="text-center py-16 text-slate-500">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-lg font-medium text-slate-400">Search Indian Suppliers</p>
          <p className="text-sm mt-1">
            Enter a part name above to get direct links to Robu.in and Electronicscomp.
          </p>
        </div>
      )}
    </div>
  );
}
