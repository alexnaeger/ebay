import { Sparkles, Star, Truck } from "lucide-react";
import type { RankedItem } from "../types";

function formatPrice(price?: { value: string; currency: string }): string {
  if (!price) return "Preis auf Anfrage";
  const amount = Number(price.value);
  const formatted = Number.isFinite(amount)
    ? amount.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : price.value;
  const symbol = price.currency === "EUR" ? "€" : price.currency;
  return `${formatted} ${symbol}`;
}

function formatShipping(item: RankedItem): string {
  const option = item.shippingOptions?.[0];
  const cost = option?.shippingCost?.value;
  if (cost === undefined) return "Versand unbekannt";
  const amount = Number(cost);
  if (amount === 0) return "Kostenloser Versand";
  return `+ ${amount.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} € Versand`;
}

interface ResultCardProps {
  item: RankedItem;
  onOpenDetail: (itemId: string) => void;
}

export default function ResultCard({ item, onOpenDetail }: ResultCardProps) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <button
        type="button"
        onClick={() => onOpenDetail(item.itemId)}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-slate-100 text-left"
      >
        {item.image?.imageUrl ? (
          <img
            src={item.image.imageUrl}
            alt={item.title}
            className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-400">
            Kein Bild
          </div>
        )}
        {item.aiScore !== undefined && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-1 text-xs font-semibold text-white shadow">
            <Sparkles className="h-3.5 w-3.5" />
            KI-Score {Math.round(item.aiScore)}
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <button
          type="button"
          onClick={() => onOpenDetail(item.itemId)}
          className="line-clamp-2 text-left text-sm font-medium text-slate-800 hover:text-brand-600"
        >
          {item.title}
        </button>

        {item.aiReasoning && (
          <p className="line-clamp-2 text-xs text-slate-500">{item.aiReasoning}</p>
        )}

        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <div className="text-lg font-bold text-slate-900">{formatPrice(item.price)}</div>
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <Truck className="h-3.5 w-3.5" />
              {formatShipping(item)}
            </div>
          </div>

          {item.seller?.feedbackPercentage && (
            <div className="flex items-center gap-1 text-xs font-medium text-amber-600">
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              {item.seller.feedbackPercentage}%
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(item.itemId)}
          className="mt-2 w-full rounded-lg border border-brand-600 py-2 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
        >
          Details ansehen
        </button>
      </div>
    </div>
  );
}
