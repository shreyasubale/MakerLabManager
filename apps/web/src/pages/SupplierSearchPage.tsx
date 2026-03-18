import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useSupplierSearch, useSuppliers } from '../hooks/use-suppliers';
import type { SupplierProduct } from '../hooks/use-suppliers';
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

function ProductCard({
  product,
  onAddToInventory,
}: {
  product: SupplierProduct;
  onAddToInventory: (product: SupplierProduct) => void;
}) {
  return (
    <div className="bg-slate-800 rounded-xl overflow-hidden flex flex-col hover:bg-slate-750 transition-colors border border-slate-700">
      {/* Product image */}
      <div className="h-40 bg-slate-700 flex items-center justify-center overflow-hidden">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-contain p-2"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <div className="text-slate-500 text-xs">No image</div>
        )}
      </div>

      {/* Product info */}
      <div className="p-4 flex flex-col flex-1 gap-2">
        <h3 className="text-slate-100 font-medium text-sm leading-snug line-clamp-2">
          {product.name}
        </h3>

        {product.description && (
          <p className="text-slate-400 text-xs line-clamp-2">{product.description}</p>
        )}

        <div className="flex items-center justify-between mt-auto pt-2">
          <span className="text-green-400 font-bold text-base">
            {product.price > 0 ? `₹${product.price.toLocaleString('en-IN')}` : 'Price N/A'}
          </span>
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              product.availability
                ? 'bg-green-900/50 text-green-400 border border-green-800'
                : 'bg-red-900/50 text-red-400 border border-red-800'
            }`}
          >
            {product.availability ? 'In Stock' : 'Out of Stock'}
          </span>
        </div>

        {product.partNumber && (
          <p className="text-slate-500 text-xs">Part: {product.partNumber}</p>
        )}

        {/* Actions */}
        <div className="flex gap-2 mt-2">
          <a
            href={product.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 text-center bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs font-medium py-2 rounded-lg transition-colors"
          >
            View on Robu.in
          </a>
          <button
            onClick={() => onAddToInventory(product)}
            className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 rounded-lg transition-colors"
          >
            Add to Inventory
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SupplierSearchPage() {
  const [inputValue, setInputValue] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState('robu');
  const [addingProduct, setAddingProduct] = useState<SupplierProduct | null>(null);

  const { data: suppliersData } = useSuppliers();
  const { data: results, isLoading, error, isFetching } = useSupplierSearch(searchQuery, selectedSupplier);
  const createMutation = useCreateComponent();
  const navigate = useNavigate();

  const suppliers = suppliersData?.suppliers ?? ['robu'];

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearchQuery(inputValue.trim());
  }

  function handleAddToInventory(product: SupplierProduct) {
    setAddingProduct(product);
  }

  function handleCreateComponent(data: Record<string, unknown>) {
    createMutation.mutate(data as Parameters<typeof createMutation.mutate>[0], {
      onSuccess: () => {
        setAddingProduct(null);
        navigate('/components');
      },
    });
  }

  const initialFormData = addingProduct
    ? {
        name: addingProduct.name,
        value: addingProduct.description || '',
        datasheetUrl: addingProduct.url,
        supplierPartNo: addingProduct.partNumber ?? '',
        quantity: 1,
      }
    : {};

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Supplier Search</h1>
        <p className="text-slate-400 text-sm mt-1">
          Search products from suppliers and add them directly to your inventory.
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
        <select
          value={selectedSupplier}
          onChange={(e) => setSelectedSupplier(e.target.value)}
          className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {suppliers.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={!inputValue.trim()}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition-colors"
        >
          Search
        </button>
      </form>

      {/* Loading state */}
      {(isLoading || isFetching) && searchQuery && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="bg-slate-800 rounded-xl h-72 animate-pulse" />
          ))}
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="bg-red-900/30 border border-red-800 rounded-lg p-4 text-red-300 text-sm">
          Failed to fetch results. The supplier site may be unavailable.
        </div>
      )}

      {/* Results */}
      {results && !isFetching && (
        <>
          <p className="text-slate-500 text-sm">
            {results.length} result{results.length !== 1 ? 's' : ''} for &ldquo;{searchQuery}&rdquo;
            {' '}on <span className="text-slate-300 font-medium">{selectedSupplier}</span>
          </p>

          {results.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <p className="text-lg mb-1">No products found.</p>
              <p className="text-sm">Try a different search term.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {results.map((product, idx) => (
                <ProductCard
                  key={`${product.url}-${idx}`}
                  product={product}
                  onAddToInventory={handleAddToInventory}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Empty state before search */}
      {!searchQuery && !isLoading && (
        <div className="text-center py-20 text-slate-500">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-lg font-medium text-slate-400">Search Robu.in</p>
          <p className="text-sm mt-1">
            Enter a product name or keyword above to find components.
          </p>
        </div>
      )}

      {/* Add to Inventory modal */}
      {addingProduct && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto border border-slate-700">
            <h2 className="text-lg font-bold text-slate-100 mb-1">Add to Inventory</h2>
            <p className="text-slate-400 text-sm mb-4">
              Pre-filled from supplier data. Edit as needed.
            </p>
            <ItemForm
              fields={componentFields}
              initialData={initialFormData}
              onSubmit={handleCreateComponent}
              onCancel={() => setAddingProduct(null)}
              isLoading={createMutation.isPending}
              submitLabel="Add Component"
            />
          </div>
        </div>
      )}
    </div>
  );
}
