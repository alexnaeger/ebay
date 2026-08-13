/** Antwortformat des eBay OAuth2 Token-Endpunkts (Client-Credentials-Flow). */
export interface EbayTokenResponse {
  access_token: string;
  expires_in: number; // Sekunden
  token_type: string;
}

/** Ausschnitt der relevanten Felder aus item_summary/search (Browse API). */
export interface EbayItemSummary {
  itemId: string;
  title: string;
  itemWebUrl: string;
  price?: { value: string; currency: string };
  shippingOptions?: Array<{
    shippingCost?: { value: string; currency: string };
    type?: string;
  }>;
  seller?: {
    username?: string;
    feedbackPercentage?: string;
    feedbackScore?: number;
  };
  condition?: string;
  conditionId?: string;
  itemLocation?: { country?: string; postalCode?: string };
  image?: { imageUrl: string };
  additionalImages?: Array<{ imageUrl: string }>;
  itemAffiliateWebUrl?: string; // von eBay ggf. bereits vorbereiteter Affiliate-Link
  buyingOptions?: string[];
  itemEndDate?: string;
}

export interface EbaySearchResponse {
  total?: number;
  itemSummaries?: EbayItemSummary[];
  warnings?: Array<{ message: string }>;
}

/** Parameter, die das Frontend fuer eine Produktsuche uebergeben kann. */
export interface SearchParams {
  query: string;
  categoryIds?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: "NEW" | "USED" | "REFURBISHED" | "ALL";
  freeShippingOnly?: boolean;
  sort?: "price" | "-price" | "newlyListed" | "distance" | "endingSoonest";
  limit?: number;
  offset?: number;
}

/** Angereichertes Item, wie es an das Frontend geht (inkl. Affiliate-Link, spaeter + KI-Score). */
export interface EnrichedItem extends EbayItemSummary {
  affiliateUrl: string;
}
