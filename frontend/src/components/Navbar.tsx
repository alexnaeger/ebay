import { Search, Sparkles } from "lucide-react";
import { FormEvent, useState } from "react";

interface NavbarProps {
  searchQuery: string;
  onSearch: (query: string) => void;
  onNavigate: (page: string, productId?: string) => void;
}

export default function Navbar({ searchQuery, onSearch, onNavigate }: NavbarProps) {
  const [value, setValue] = useState(searchQuery);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onSearch(trimmed);
    onNavigate("search");
  };

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="flex shrink-0 items-center gap-1.5 text-lg font-extrabold tracking-tight text-slate-900"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Sparkles className="h-4.5 w-4.5" />
          </span>
          SmartFind
        </button>

        <form onSubmit={handleSubmit} className="flex flex-1 items-center">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
            <input
              value={value}
              onChange={(event) => setValue(event.target.value)}
              type="text"
              placeholder="Wonach suchst du? z.B. „iPhone 13 128GB“"
              className="w-full rounded-full border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
            />
          </div>
          <button
            type="submit"
            className="ml-2 shrink-0 rounded-full bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Suchen
          </button>
        </form>
      </div>
      <div className="border-t border-slate-100 bg-slate-50 py-1.5 text-center text-[11px] text-slate-500">
        Unabhängiges Vergleichs-Tool · KI-kuratierte Angebote von eBay · Werbung/Affiliate-Links
      </div>
    </header>
  );
}
