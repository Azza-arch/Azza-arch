// Prices the server trusts (sen). Must match CATALOG in denai/game/src/learn/shop.js (a unit test checks).
// Only DENAI Penuh is sold for money; characters and trails cost in-game permata (owner decision M10), so a claim
// for any other item is refused.
export const PRICES = { 'penuh': 1490 };
// Names stay for every item so older claims in the database still read well in reports.
export const NAMES = {
  'penuh': 'DENAI Penuh', 'watak-ungu': 'Watak Ungu', 'watak-merah': 'Watak Merah jambu', 'watak-kuning': 'Watak Kuning',
  'watak-krim': 'Watak Krim', 'jejak-bintang': 'Jejak bintang', 'jejak-gelembung': 'Jejak gelembung', 'jejak-api': 'Jejak api',
};
