import { useState } from 'react';

interface StockAdjusterProps {
  currentQuantity: number;
  unit?: string;
  onAdjust: (amount: number, reason?: string) => void;
  isLoading?: boolean;
}

export default function StockAdjuster({
  currentQuantity,
  unit,
  onAdjust,
  isLoading = false,
}: StockAdjusterProps) {
  const [amount, setAmount] = useState(1);
  const [reason, setReason] = useState('');
  const [mode, setMode] = useState<'add' | 'remove'>('add');

  const signedAmount = mode === 'add' ? amount : -amount;
  const resultingQuantity = currentQuantity + signedAmount;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (amount <= 0) return;
    onAdjust(signedAmount, reason.trim() || undefined);
    setReason('');
  }

  function incrementAmount() {
    setAmount((a) => a + 1);
  }

  function decrementAmount() {
    setAmount((a) => Math.max(1, a - 1));
  }

  return (
    <div className="bg-slate-800 rounded-xl p-5 space-y-4">
      <h3 className="text-slate-100 font-semibold text-base">Adjust Stock</h3>

      {/* Current quantity display */}
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold text-slate-100">{currentQuantity}</span>
        {unit && <span className="text-slate-400 text-sm">{unit}</span>}
        <span className="text-slate-500 text-sm ml-1">current</span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Add / Remove toggle */}
        <div className="flex rounded-lg overflow-hidden border border-slate-700 w-fit">
          <button
            type="button"
            onClick={() => setMode('add')}
            className={`px-4 py-1.5 text-sm font-medium transition-colors ${
              mode === 'add'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            Add
          </button>
          <button
            type="button"
            onClick={() => setMode('remove')}
            className={`px-4 py-1.5 text-sm font-medium transition-colors ${
              mode === 'remove'
                ? 'bg-red-600 text-white'
                : 'bg-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            Remove
          </button>
        </div>

        {/* Amount stepper */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={decrementAmount}
            className="w-11 h-11 rounded-full bg-slate-700 hover:bg-slate-600 text-slate-200 text-xl font-bold flex items-center justify-center transition-colors flex-shrink-0"
            aria-label="Decrease amount"
          >
            −
          </button>
          <input
            type="number"
            min={1}
            value={amount}
            onChange={(e) => setAmount(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-20 text-center bg-slate-700 border border-slate-600 rounded-lg px-2 py-2 text-slate-100 text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="button"
            onClick={incrementAmount}
            className="w-11 h-11 rounded-full bg-slate-700 hover:bg-slate-600 text-slate-200 text-xl font-bold flex items-center justify-center transition-colors flex-shrink-0"
            aria-label="Increase amount"
          >
            +
          </button>

          {/* Preview */}
          <div className="ml-2 text-sm text-slate-400">
            <span className="text-slate-300 font-medium">{currentQuantity}</span>
            <span className="mx-1">→</span>
            <span
              className={`font-semibold ${
                resultingQuantity < 0
                  ? 'text-red-400'
                  : resultingQuantity < currentQuantity
                  ? 'text-yellow-400'
                  : 'text-green-400'
              }`}
            >
              {resultingQuantity}
            </span>
            {unit && <span className="ml-1">{unit}</span>}
          </div>
        </div>

        {/* Reason */}
        <input
          type="text"
          placeholder="Reason (optional)"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading || amount <= 0}
          className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg py-2.5 text-sm transition-colors"
        >
          {isLoading ? 'Adjusting…' : 'Adjust Stock'}
        </button>
      </form>
    </div>
  );
}
