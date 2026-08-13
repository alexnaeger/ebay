import { useEffect, useState } from "react";
import { AlertTriangle, Loader2, SlidersHorizontal } from "lucide-react";
import { ApiError, fetchSearchResults } from "../api/client";
import type { RankedItem, SearchFilters } from "../types";
import ResultCard from "./ResultCard";

interface SearchPageProps {
  query: string;
  onNavigate: (page: string, productId?: string) => void;
  onResults: (items: RankedItem[]) => void;
}

const CONDITION_OPTIONS: Array<{ value: SearchFilters["condition"]; label: string }> = [
  { value: "ALL", label: "Alle Zustände" },
  { value: "NEW", label: "Neu" },
  { value: "USED", label: "Gebraucht" },
  { value: "REFURBISHED", label: "Generalüberholt" },
];

const SORT_OPTIONS: Array<{ value: SearchFilters["sort"]; label: string }> = [
  { value: undefined, label: "KI-Empfehlung" },
  { value: "price", label: "Preis aufsteigend" },
  { value: "-price", label: "Preis absteigend" },
  { value: "newlyListed", label: "Neu eingestellt" },
  { value: "endingSoonest", label: "Endet bald" },
];

export default function SearchPage({ query, onNavigate, onResults }: SearchPageProps) {
  const [items, setItems] = useState<RankedItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<SearchFilters>({});
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (!query) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchSearchResults(query, filters)
      .then((response) => {
        if (cancelled) return;
        setItems(response.items);
        onResults(response.items);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof ApiError
            ? err.message
            : "Die Suche konnte nicht durchgeführt werden. Läuft das Backend?",
        );
        setItems([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, filters]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Ergebnisse für „{query}“
          </h1>
          <p className="text-sm text-slate-500">
            KI-kuratierte Auswahl von eBay-Angeboten – sortiert nach Gesamtwert, nicht nur Preis.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowFilters((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-600 hover:border-brand-300 hover:text-brand-700"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filter
        </button>
      </div>

      {showFilters && (
        <div className="mb-6 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            Zustand
            <select
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              value={filters.condition ?? "ALL"}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  condition: event.target.value as SearchFilters["condition"],
                }))
              }
            >
              {CONDITION_OPTIONS.map((option) => (
                <option key={option.label} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            Preis von (€)
            <input
              type="number"
              min={0}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              value={filters.minPrice ?? ""}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  minPrice: event.target.value ? Number(event.target.value) : undefined,
                }))
              }
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            Preis bis (€)
            <input
              type="number"
              min={0}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              value={filters.maxPrice ?? ""}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  maxPrice: event.target.value ? Number(event.target.value) : undefined,
                }))
              }
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            Sortierung
            <select
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              value={filters.sort ?? ""}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  sort: (event.target.value || undefined) as SearchFilters["sort"],
                }))
              }
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.label} value={option.value ?? ""}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-600 sm:col-span-2 lg:col-span-4">
            <input
              type="checkbox"
              checked={filters.freeShippingOnly ?? false}
              onChange={(event) =>
                setFilters((prev) => ({ ...prev, freeShippingOnly: event.target.checked }))
              }
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            Nur kostenloser Versand
          </label>
        </div>
      )}

      {loading && (
        <div className="flex flex-col items-center justify-center gap-3 py-24 text-slate-500">
          <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
          <p className="text-sm">KI analysiert eBay-Angebote …</p>
        </div>
      )}

      {!loading && error && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-100 bg-red-50 py-16 text-center text-red-700">
          <AlertTriangle className="h-8 w-8" />
          <p className="max-w-md text-sm">{error}</p>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="py-24 text-center text-sm text-slate-500">
          Keine Angebote gefunden. Versuch es mit einem anderen Suchbegriff.
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <ResultCard
              key={item.itemId}
              item={item}
              onOpenDetail={(itemId) => onNavigate("product", itemId)}
            />
          ))}
        </div>
      )}
    </main>
  );
}
