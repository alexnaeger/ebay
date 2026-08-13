/**
 * Typische Zubehoer-Begriffe, die bei eBay-Textsuchen nach einem Hauptprodukt
 * (z.B. "iphone") haeufig mitgeliefert werden, obwohl nur das Zubehoer und
 * nicht das Produkt selbst gemeint ist.
 */
const ACCESSORY_KEYWORDS = [
  "hülle",
  "huelle",
  "schutzhülle",
  "schutzhuelle",
  "handyhülle",
  "handyhuelle",
  "case",
  "cover",
  "flip case",
  "bookcase",
  "schutzfolie",
  "panzerglas",
  "displayschutz",
  "screen protector",
  "tempered glass",
  "ladekabel",
  "ladegerät",
  "ladegeraet",
  "netzteil",
  "charger",
  "charging cable",
  "usb-kabel",
  "usb kabel",
  "lightning kabel",
  "adapter",
  "halterung",
  "holder",
  "ständer",
  "staender",
  "dockingstation",
  "docking station",
  "tasche",
  "sleeve",
  "aufkleber",
  "sticker",
  "skin",
  "ersatzteil",
  "ersatzakku",
  "spare part",
  "replacement part",
  "akku für",
  "akku fuer",
  "battery for",
  "display für",
  "display fuer",
  "kamera-linse",
  "kameralinse",
  "camera lens protector",
  "reparatur-kit",
  "reparatur kit",
  "repair kit",
];

/**
 * Filtert offensichtliches Zubehoer aus einer Trefferliste heraus, greift
 * aber NICHT, wenn die Suchanfrage selbst nach solchem Zubehoer fragt
 * (z.B. "iphone huelle" soll weiterhin Huellen zeigen).
 *
 * Dies ist eine schnelle, LLM-unabhaengige Zusatzschicht neben der
 * KI-geschaetzten Preisspanne (siehe priceRangeInference.ts).
 */
export function filterOutAccessories<T extends { title: string }>(
  query: string,
  items: T[],
): T[] {
  const queryLower = query.toLowerCase();
  const queryWantsAccessory = ACCESSORY_KEYWORDS.some((keyword) =>
    queryLower.includes(keyword),
  );
  if (queryWantsAccessory) return items;

  return items.filter((item) => {
    const titleLower = item.title.toLowerCase();
    return !ACCESSORY_KEYWORDS.some((keyword) => titleLower.includes(keyword));
  });
}
