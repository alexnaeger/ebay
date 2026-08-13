import { FormEvent, useState } from "react";
import { Gauge, Search, ShieldCheck, Sparkles, Truck } from "lucide-react";

interface HomePageProps {
  onSearch: (query: string) => void;
  onNavigate: (page: string, productId?: string) => void;
}

const EXAMPLE_SEARCHES = [
  "iPhone 13 128GB",
  "Gaming-Laptop RTX 4060",
  "Mechanische Tastatur",
  "Rennrad 56cm",
  "Kaffeevollautomat",
];

const FEATURES = [
  {
    icon: Sparkles,
    title: "KI-Analyse statt Ranking",
    text: "Ein Sprachmodell bewertet Angebote nach Preis-Leistung, Zustand, Versand und Verkäufer – nicht nur nach Preis oder Neuheit.",
  },
  {
    icon: Truck,
    title: "Versand & Zustand im Blick",
    text: "Versandkosten und Artikelzustand werden mit eingerechnet, damit der günstigste Preis nicht am Ende teurer ist.",
  },
  {
    icon: ShieldCheck,
    title: "Verkäuferbewertung zählt",
    text: "Angebote mit schlechter Verkäuferhistorie werden niedriger gewichtet, auch wenn der Preis verlockend ist.",
  },
  {
    icon: Gauge,
    title: "Direkt zu eBay",
    text: "Jedes Angebot bleibt ein echtes eBay-Angebot. Wir kaufen nicht für dich – der Kauf findet immer bei eBay statt.",
  },
];

export default function HomePage({ onSearch, onNavigate }: HomePageProps) {
  const [value, setValue] = useState("");

  const submitSearch = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    onSearch(trimmed);
    onNavigate("search");
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    submitSearch(value);
  };

  return (
    <main>
      <section className="bg-gradient-to-b from-brand-50 to-white px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
            <Sparkles className="h-3.5 w-3.5" />
            KI-gestützter Preisvergleich
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Die beste Wahl auf eBay finden –{" "}
            <span className="text-brand-600">ohne selbst zu vergleichen</span>
          </h1>
          <p className="mt-4 text-base text-slate-600 sm:text-lg">
            SmartFind durchsucht eBay-Angebote und lässt eine KI Preis, Zustand,
            Versandkosten und Verkäuferbewertung gegeneinander abwägen. Du bekommst
            eine kuratierte Auswahl statt hunderter Ergebnisse – der Kauf passiert
            danach ganz normal bei eBay.
          </p>

          <form onSubmit={handleSubmit} className="mx-auto mt-8 max-w-xl">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                value={value}
                onChange={(event) => setValue(event.target.value)}
                type="text"
                autoFocus
                placeholder="z.B. „iPhone 13 128GB“"
                className="w-full rounded-full border border-slate-200 bg-white py-3.5 pl-12 pr-32 text-sm shadow-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 sm:text-base"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                Suchen
              </button>
            </div>
          </form>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {EXAMPLE_SEARCHES.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => submitSearch(example)}
                className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-brand-300 hover:text-brand-700"
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-slate-200 p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-500">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-slate-100 bg-slate-50 px-4 py-8 sm:px-6">
        <p className="mx-auto max-w-3xl text-center text-xs leading-relaxed text-slate-500">
          SmartFind ist ein unabhängiges Vergleichs- und Empfehlungstool und Teil des
          eBay-Partner-Netzwerks (ePN). Wir sind kein eigenständiger Marktplatz und
          verkaufen nichts selbst – jeder Kauf findet direkt bei eBay statt. Für
          Käufe, die über unsere Links zustande kommen, erhalten wir ggf. eine
          Provision. Für dich entstehen dadurch keine Mehrkosten.
        </p>
      </section>
    </main>
  );
}
