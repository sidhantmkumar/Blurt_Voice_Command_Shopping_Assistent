/**
 * Price calculation utility for standard and metric unit groceries in Indian Rupees (₹)
 */

export function calculateItemTotal(estimatedPrice: number, quantity: number, unit: string): number {
  const normUnit = (unit || '').toLowerCase().trim();

  // If unit is in grams (e.g. 250g, 500g, 100g)
  if (normUnit === 'g' || normUnit === 'gm' || normUnit === 'gms' || normUnit === 'gram' || normUnit === 'grams') {
    // If estimatedPrice is large (e.g. >= 20), it represents price per kg or standard 250g pack price
    // In our catalog:
    // Paneer estimatedPrice is ~440/kg (or 110 for 250g)
    // If price is in standard pack format (e.g. 110 for 250g block = ~0.44/g):
    if (estimatedPrice >= 200) {
      // price is per kg (1000g)
      return Math.round((quantity / 1000) * estimatedPrice);
    } else if (estimatedPrice >= 20) {
      // price is per ~200g or 250g standard pack (approx ₹0.45/g)
      return Math.max(10, Math.round((quantity / 250) * estimatedPrice));
    } else {
      // price is already per gram
      return Math.round(quantity * estimatedPrice);
    }
  }

  // If unit is in ml (e.g. 500ml, 250ml)
  if (normUnit === 'ml' || normUnit === 'milliliter') {
    if (estimatedPrice >= 20) {
      // price is per Liter (1000ml)
      return Math.round((quantity / 1000) * estimatedPrice);
    } else {
      return Math.round(quantity * estimatedPrice);
    }
  }

  // Standard discrete units: kg, L, loaf, dozen, pack, packet, tub, box, bag, pc
  return Math.round(quantity * estimatedPrice);
}

export function formatRateDisplay(estimatedPrice: number, unit: string): string {
  const normUnit = (unit || '').toLowerCase().trim();

  if (normUnit === 'g' || normUnit === 'gm' || normUnit === 'gram' || normUnit === 'grams') {
    if (estimatedPrice >= 200) {
      return `₹${estimatedPrice}/kg`;
    } else if (estimatedPrice >= 20) {
      return `₹${estimatedPrice}/250g`;
    } else {
      return `₹${estimatedPrice}/g`;
    }
  }

  if (normUnit === 'ml') {
    return `₹${estimatedPrice}/L`;
  }

  return `₹${estimatedPrice}/${unit}`;
}
