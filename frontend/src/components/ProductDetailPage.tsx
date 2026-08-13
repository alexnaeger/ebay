import { ArrowLeft, ExternalLink, ShieldCheck, Sparkles, Star, Truck } from "lucide-react";
import type { RankedItem } from "../types";

interface ProductDetailPageProps {
  productId: string;
  items: RankedItem[];
  onNavigate: (page: string, productId?: string) => void;
}

function formatPrice(price?: { value: string; currency: string }): string {
  if (!price) return "Preis auf Anfrage";
  const amount = Number(price.value);
  const formatted = Number.isFinite(amount)
    ? amount.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : price.value;
  const symbol = price.currency === "EUR" ? "€" : price.currency;
  return `${formatted} ${symbol}`;
}

export default function ProductDetailPage({ productId, items, onNavigate }: ProductDetailPageProps) {
  const item = items.find((candidate) => candidate.itemId === productId);

  if (!item) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <p className="text-sm text-slate-500">
          Dieses Angebot ist nicht mehr verfügbar (z.B. nach einem Seiten-Reload).
          Bitte starte die Suche erneut.
        </p>
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Zur Startseite
        </button>
      </main>
    );
  }

  const shippingOption = item.shippingOptions?.[0];
  const shippingCost = Number(shippingOption?.shippingCost?.value ?? NaN);
  const shippingLabel = Number.isFinite(shippingCost)
    ? shippingCost === 0
      ? "Kostenloser Versand"
      : `${shippingCost.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} € Versand`
    : "Versandkosten unbekannt";

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <button
        type="button"
        onClick={() => onNavigate("search")}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Zurück zu den Ergebnissen
      </button>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
          {item.image?.imageUrl ? (
            <img
              src={item.image.imageUrl}
              alt={item.title}
              className="aspect-square w-full object-contain"
            />
          ) : (
            <div className="flex aspect-square items-center justify-center text-slate-400">
              Kein Bild verfügbar
            </div>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <div>
            {item.condition && (
              <span className="inline-block rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {item.condition}
              </span>
            )}
            <h1 className="mt-2 text-xl font-bold leading-snug text-slate-900 sm:text-2xl">
              {item.title}
            </h1>
          </div>

          {item.aiReasoning && (
            <div className="flex gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-4">
              <Sparkles className="h-5 w-5 shrink-0 text-brand-600" />
              <div>
                <p className="text-sm font-semibold text-brand-800">
                  Warum SmartFind dieses Angebot empfiehlt
                  {item.aiScore !== undefined && ` (Score ${Math.round(item.aiScore)}/100)`}
                </p>
                <p className="mt-1 text-sm text-brand-700">{item.aiReasoning}</p>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 p-4">
            <div className="text-3xl font-extrabold text-slate-900">
              {formatPrice(item.price)}
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
              <Truck className="h-4 w-4" />
              {shippingLabel}
            </div>
          </div>

          {item.seller && (
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 p-4 text-sm">
              <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="font-medium text-slate-800">{item.seller.username ?? "Verkäufer"}</p>
                {item.seller.feedbackPercentage && (
                  <p className="flex items-center gap-1 text-slate-500">
                    <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                    {item.seller.feedbackPercentage}% positive Bewertungen
                    {item.seller.feedbackScore !== undefined &&
                      ` · ${item.seller.feedbackScore} Bewertungen`}
                  </p>
                )}
              </div>
            </div>
          )}

          <a
            href={item.affiliateUrl}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-6 py-3.5 text-base font-semibold text-white shadow transition hover:bg-brand-700"
          >
            Bei eBay ansehen
            <ExternalLink className="h-4.5 w-4.5" />
          </a>
          <p className="text-center text-xs text-slate-400">
            Öffnet eBay in einem neuen Tab. Der Kauf findet vollständig bei eBay
            statt. Für Käufe über diesen Link erhalten wir ggf. eine Provision –
            für dich entstehen keine Mehrkosten.
          </p>
        </div>
      </div>
    </main>
  );
}
