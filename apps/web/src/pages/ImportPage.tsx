import { useState, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { api } from '../lib/api';

type ImportType = 'component' | 'consumable' | 'equipment' | 'location';

interface PreviewRow {
  row: number;
  data: Record<string, string>;
  valid: boolean;
  errors: string[];
}

interface PreviewResult {
  rows: PreviewRow[];
  validCount: number;
  errorCount: number;
  total: number;
}

interface ImportResult {
  imported: number;
  errors: string[];
}

interface JsonImportResult {
  imported: Record<string, number>;
}

const IMPORT_TYPES: { value: ImportType; label: string; color: string }[] = [
  { value: 'component', label: 'Component', color: 'blue' },
  { value: 'consumable', label: 'Consumable', color: 'amber' },
  { value: 'equipment', label: 'Equipment', color: 'green' },
  { value: 'location', label: 'Location', color: 'purple' },
];

function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

function downloadBlob(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function ImportPage() {
  const [selectedType, setSelectedType] = useState<ImportType>('component');
  const [csvContents, setCsvContents] = useState<string | null>(null);
  const [csvFileName, setCsvFileName] = useState<string>('');
  const [previewResult, setPreviewResult] = useState<PreviewResult | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const [exportLoading, setExportLoading] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [jsonImportSuccess, setJsonImportSuccess] = useState<string | null>(null);

  const csvInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  // Preview mutation
  const previewMutation = useMutation({
    mutationFn: (vars: { csv: string; type: ImportType }) =>
      api.post<PreviewResult>('/import/csv', { csv: vars.csv, type: vars.type, preview: true }),
    onSuccess: (data) => {
      setPreviewResult(data);
      setImportSuccess(null);
    },
  });

  // Import mutation
  const importMutation = useMutation({
    mutationFn: (vars: { csv: string; type: ImportType }) =>
      api.post<ImportResult>('/import/csv', { csv: vars.csv, type: vars.type, preview: false }),
    onSuccess: (data) => {
      setImportSuccess(`Successfully imported ${data.imported} ${selectedType}${data.imported !== 1 ? 's' : ''}.`);
      setPreviewResult(null);
      setCsvContents(null);
      setCsvFileName('');
      if (csvInputRef.current) csvInputRef.current.value = '';
    },
  });

  // JSON import mutation
  const jsonImportMutation = useMutation({
    mutationFn: (data: unknown) =>
      api.post<JsonImportResult>('/import/json', data),
    onSuccess: (data) => {
      const parts = Object.entries(data.imported)
        .map(([k, v]) => `${v} ${k}`)
        .join(', ');
      setJsonImportSuccess(`Backup imported: ${parts || 'no items'}.`);
    },
  });

  async function handleCsvFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportSuccess(null);
    setPreviewResult(null);
    try {
      const text = await readFileAsText(file);
      setCsvContents(text);
      setCsvFileName(file.name);
      previewMutation.mutate({ csv: text, type: selectedType });
    } catch {
      setCsvContents(null);
      setCsvFileName('');
    }
  }

  function handleTypeChange(type: ImportType) {
    setSelectedType(type);
    setPreviewResult(null);
    setImportSuccess(null);
    setCsvContents(null);
    setCsvFileName('');
    if (csvInputRef.current) csvInputRef.current.value = '';
  }

  function handleImport() {
    if (!csvContents) return;
    importMutation.mutate({ csv: csvContents, type: selectedType });
  }

  async function handleExportAll() {
    setExportLoading(true);
    setExportError(null);
    try {
      const data = await fetch('/api/v1/export').then(async (res) => {
        if (!res.ok) throw new Error('Export failed');
        return res.json();
      });
      const json = JSON.stringify(data, null, 2);
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      downloadBlob(json, `makerlab-backup-${timestamp}.json`, 'application/json');
    } catch (err) {
      setExportError((err as Error).message ?? 'Export failed');
    } finally {
      setExportLoading(false);
    }
  }

  async function handleJsonFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setJsonImportSuccess(null);
    try {
      const text = await readFileAsText(file);
      const parsed = JSON.parse(text);
      jsonImportMutation.mutate(parsed);
    } catch {
      jsonImportMutation.reset();
    }
    if (jsonInputRef.current) jsonInputRef.current.value = '';
  }

  const hasValidRows = previewResult && previewResult.validCount > 0;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Import / Export</h1>
        <p className="text-slate-400 text-sm mt-1">Import inventory from CSV or manage full backups</p>
      </div>

      {/* Step 1: Type selection */}
      <div className="bg-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <span className="bg-blue-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0">1</span>
          <h2 className="text-slate-100 font-semibold">Select Import Type</h2>
        </div>
        <div className="flex gap-2 flex-wrap">
          {IMPORT_TYPES.map((t) => {
            const isSelected = selectedType === t.value;
            const colorMap: Record<string, string> = {
              blue: isSelected
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-slate-900 text-slate-400 border-slate-700 hover:border-blue-500 hover:text-blue-400',
              amber: isSelected
                ? 'bg-amber-600 text-white border-amber-600'
                : 'bg-slate-900 text-slate-400 border-slate-700 hover:border-amber-500 hover:text-amber-400',
              green: isSelected
                ? 'bg-green-600 text-white border-green-600'
                : 'bg-slate-900 text-slate-400 border-slate-700 hover:border-green-500 hover:text-green-400',
              purple: isSelected
                ? 'bg-purple-600 text-white border-purple-600'
                : 'bg-slate-900 text-slate-400 border-slate-700 hover:border-purple-500 hover:text-purple-400',
            };
            return (
              <button
                key={t.value}
                onClick={() => handleTypeChange(t.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${colorMap[t.color]}`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Template download */}
      <div className="bg-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <span className="bg-blue-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0">2</span>
          <h2 className="text-slate-100 font-semibold">Download Template</h2>
        </div>
        <p className="text-slate-400 text-sm">
          Download a CSV template for the selected type, fill it in, then upload it below.
        </p>
        <div className="flex flex-wrap gap-3">
          {IMPORT_TYPES.map((t) => (
            <a
              key={t.value}
              href={`/api/v1/import/templates/${t.value}`}
              download
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                selectedType === t.value
                  ? 'bg-slate-700 text-slate-100 border-slate-500'
                  : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-200 hover:border-slate-500'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              {t.label} template
            </a>
          ))}
        </div>
      </div>

      {/* Step 3: CSV Upload */}
      <div className="bg-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <span className="bg-blue-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0">3</span>
          <h2 className="text-slate-100 font-semibold">Upload CSV File</h2>
        </div>
        <div className="flex flex-col gap-3">
          <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-slate-600 rounded-xl cursor-pointer hover:border-blue-500 hover:bg-slate-700/30 transition-colors">
            <div className="flex flex-col items-center gap-1 text-center px-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              {csvFileName ? (
                <span className="text-sm text-blue-400 font-medium">{csvFileName}</span>
              ) : (
                <>
                  <span className="text-sm text-slate-400">Click to select a CSV file</span>
                  <span className="text-xs text-slate-500">Importing as: <span className="text-slate-300 capitalize">{selectedType}</span></span>
                </>
              )}
            </div>
            <input
              ref={csvInputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleCsvFileChange}
            />
          </label>

          {previewMutation.isPending && (
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <svg className="animate-spin w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Parsing CSV...
            </div>
          )}

          {previewMutation.isError && (
            <div className="bg-red-900/30 border border-red-800 rounded-lg p-3 text-red-300 text-sm">
              Preview failed: {(previewMutation.error as Error).message}
            </div>
          )}
        </div>
      </div>

      {/* Step 4: Preview table */}
      {previewResult && (
        <div className="bg-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <span className="bg-blue-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0">4</span>
            <h2 className="text-slate-100 font-semibold">Preview</h2>
          </div>

          {/* Summary */}
          <div className="flex gap-4 flex-wrap">
            <div className="flex items-center gap-2 bg-green-900/30 border border-green-800 rounded-lg px-3 py-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-green-300 text-sm font-medium">{previewResult.validCount} valid row{previewResult.validCount !== 1 ? 's' : ''}</span>
            </div>
            {previewResult.errorCount > 0 && (
              <div className="flex items-center gap-2 bg-red-900/30 border border-red-800 rounded-lg px-3 py-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span className="text-red-300 text-sm font-medium">{previewResult.errorCount} error{previewResult.errorCount !== 1 ? 's' : ''}</span>
              </div>
            )}
            <div className="flex items-center gap-2 bg-slate-700 rounded-lg px-3 py-2">
              <span className="text-slate-300 text-sm">{previewResult.total} total row{previewResult.total !== 1 ? 's' : ''}</span>
            </div>
          </div>

          {/* Table */}
          {previewResult.rows.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-slate-700">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-900 text-slate-400 text-left">
                    <th className="px-3 py-2 font-medium w-12">Row</th>
                    {Object.keys(previewResult.rows[0].data).map((col) => (
                      <th key={col} className="px-3 py-2 font-medium">{col}</th>
                    ))}
                    <th className="px-3 py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {previewResult.rows.map((row) => (
                    <tr
                      key={row.row}
                      className={`border-t border-slate-700 ${
                        row.valid ? 'hover:bg-slate-700/30' : 'bg-red-900/20 hover:bg-red-900/30'
                      } transition-colors`}
                    >
                      <td className="px-3 py-2 text-slate-500">{row.row}</td>
                      {Object.values(row.data).map((val, i) => (
                        <td key={i} className={`px-3 py-2 ${row.valid ? 'text-slate-200' : 'text-red-200'}`}>
                          {val || <span className="text-slate-600">—</span>}
                        </td>
                      ))}
                      <td className="px-3 py-2">
                        {row.valid ? (
                          <span className="text-green-400 text-xs font-medium">Valid</span>
                        ) : (
                          <span className="text-red-400 text-xs font-medium" title={row.errors.join('; ')}>
                            {row.errors[0]}
                            {row.errors.length > 1 && ` (+${row.errors.length - 1} more)`}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Import button */}
          <div className="flex items-center gap-4 pt-2">
            <button
              onClick={handleImport}
              disabled={!hasValidRows || importMutation.isPending}
              className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
                hasValidRows && !importMutation.isPending
                  ? 'bg-green-600 hover:bg-green-500 text-white'
                  : 'bg-slate-700 text-slate-500 cursor-not-allowed'
              }`}
            >
              {importMutation.isPending && (
                <svg className="animate-spin w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
              )}
              {importMutation.isPending ? 'Importing...' : `Import ${previewResult.validCount} row${previewResult.validCount !== 1 ? 's' : ''}`}
            </button>
            {!hasValidRows && (
              <span className="text-slate-500 text-sm">No valid rows to import</span>
            )}
          </div>

          {importMutation.isError && (
            <div className="bg-red-900/30 border border-red-800 rounded-lg p-3 text-red-300 text-sm">
              Import failed: {(importMutation.error as Error).message}
            </div>
          )}
        </div>
      )}

      {/* Success message */}
      {importSuccess && (
        <div className="bg-green-900/30 border border-green-800 rounded-lg p-4 flex items-center gap-3">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-green-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-green-300 text-sm font-medium">{importSuccess}</span>
        </div>
      )}

      {/* JSON Backup section */}
      <div className="bg-slate-800 rounded-xl p-5 space-y-5">
        <div>
          <h2 className="text-slate-100 font-semibold text-base">JSON Backup</h2>
          <p className="text-slate-400 text-sm mt-1">Export or restore a full backup of all your data</p>
        </div>

        {/* Export */}
        <div className="space-y-2">
          <h3 className="text-slate-300 text-sm font-medium">Export All Data</h3>
          <p className="text-slate-500 text-xs">Downloads a complete JSON backup of all components, consumables, equipment, locations, and projects.</p>
          <button
            onClick={handleExportAll}
            disabled={exportLoading}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
              exportLoading
                ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                : 'bg-slate-700 hover:bg-slate-600 text-slate-100 border border-slate-600'
            }`}
          >
            {exportLoading ? (
              <svg className="animate-spin w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            )}
            {exportLoading ? 'Exporting...' : 'Export All Data'}
          </button>
          {exportError && (
            <p className="text-red-400 text-sm">{exportError}</p>
          )}
        </div>

        <div className="border-t border-slate-700" />

        {/* Import backup */}
        <div className="space-y-2">
          <h3 className="text-slate-300 text-sm font-medium">Import Backup</h3>
          <p className="text-slate-500 text-xs">Restore from a previously exported JSON backup file. This will add records to your existing data.</p>
          <label className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold cursor-pointer transition-colors border ${
            jsonImportMutation.isPending
              ? 'bg-slate-700 text-slate-500 border-slate-600 cursor-not-allowed pointer-events-none'
              : 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600'
          }`}>
            {jsonImportMutation.isPending ? (
              <svg className="animate-spin w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4 4l4-4m0 0l4-4m-4 4V4" />
              </svg>
            )}
            {jsonImportMutation.isPending ? 'Importing...' : 'Choose Backup File'}
            <input
              ref={jsonInputRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleJsonFileChange}
              disabled={jsonImportMutation.isPending}
            />
          </label>

          {jsonImportMutation.isError && (
            <p className="text-red-400 text-sm">
              Import failed: {(jsonImportMutation.error as Error).message}
            </p>
          )}
          {jsonImportSuccess && (
            <div className="flex items-center gap-2 text-green-300 text-sm">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {jsonImportSuccess}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
