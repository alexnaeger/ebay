/** Spiegelt die Typen des Backends (backend/src/ebay/types.ts, ranking/aiRanker.ts). */

export interface EbayPrice {
  value: string;
  currency: string;
}

export interface EbayShippingOption {
  shippingCost?: EbayPrice;
  type?: string;
}

export interface EbaySeller {
  username?: string;
  feedbackPercentage?: string;
  feedbackScore?: number;
}

export interface RankedItem {
  itemId: string;
  title: string;
  itemWebUrl: string;
  affiliateUrl: string;
  price?: EbayPrice;
  shippingOptions?: EbayShippingOption[];
  seller?: EbaySeller;
  condition?: string;
  image?: { imageUrl: string };
  buyingOptions?: string[];
  aiScore?: number;
  aiReasoning?: string;
}

export interface SearchResponse {
  query: string;
  total: number;
  fromCache: boolean;
  items: RankedItem[];
  appliedPriceRange?: { minPrice?: number; maxPrice?: number };
}

export interface SearchFilters {
  minPrice?: number;
  maxPrice?: number;
  condition?: "NEW" | "USED" | "REFURBISHED" | "ALL";
  freeShippingOnly?: boolean;
  sort?: "price" | "-price" | "newlyListed" | "endingSoonest";
}
