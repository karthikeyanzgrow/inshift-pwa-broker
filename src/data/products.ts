import { CalculatedPlan, ProductKind } from '../types';

export interface ProductMeta {
  kind: ProductKind;
  name: string;
  desc: string;
}

export const PRODUCTS: ProductMeta[] = [
  { kind: 'motor', name: 'Motor insurance', desc: 'Comprehensive & third-party vehicle cover.' },
  { kind: 'health', name: 'Health insurance', desc: 'Individual, family & corporate medical cover.' },
  { kind: 'travel', name: 'Travel insurance', desc: 'Single & multi-trip worldwide protection.' },
  { kind: 'home', name: 'Home insurance', desc: 'Villa & apartment contents and building cover.' },
];

export const ADDONS_BY_KIND: Record<ProductKind, { id: string; label: string; price: number }[]> = {
  motor: [
    { id: 'roadside', label: '24/7 Roadside Assistance', price: 180 },
    { id: 'gcc', label: 'GCC Cover Extension', price: 250 },
    { id: 'agency', label: 'Agency Repair Guarantee', price: 420 },
  ],
  health: [
    { id: 'dental', label: 'Dental & Optical Care', price: 380 },
    { id: 'maternity', label: 'Enhanced Maternity', price: 650 },
  ],
  travel: [
    { id: 'winter', label: 'Adventure & Winter Sports', price: 95 },
    { id: 'baggage', label: 'Extra Baggage & Delay', price: 65 },
  ],
  home: [
    { id: 'accidental', label: 'Accidental Damage Cover', price: 150 },
    { id: 'valuables', label: 'High-Value Jewellery & Tech', price: 220 },
  ],
};

export function calculateBrokerPlans(params: {
  kind: ProductKind;
  cover: string;
  addons: string[];
  discountPct: number;
  fleetCount?: number;
}): CalculatedPlan[] {
  const { kind, cover, addons, discountPct, fleetCount = 1 } = params;
  let base = kind === 'motor' ? 2100 : kind === 'health' ? 1650 : kind === 'travel' ? 140 : 480;
  if (kind === 'motor' && cover === 'Third-party liability') base = 850;
  const count = Math.max(1, fleetCount);
  const addonTotal = addons.reduce((sum, id) => {
    const found = ADDONS_BY_KIND[kind].find((a) => a.id === id);
    return sum + (found ? found.price : 0);
  }, 0);

  const applyDiscount = (val: number) => Math.round(val * (1 - Math.min(15, Math.max(0, discountPct)) / 100));
  const e = applyDiscount((base + addonTotal) * count);
  const en = applyDiscount((Math.round(base * 1.3) + addonTotal) * count);
  const pr = applyDiscount((Math.round(base * 1.72) + addonTotal) * count);

  return [
    { tier: 'Essential', tag: 'Value choice', desc: 'Core protection with essential benefits.', priceNum: e, price: `AED ${e.toLocaleString()}`, deductible: kind === 'motor' ? 'AED 1,000' : 'AED 250' },
    { tier: 'Enhanced', tag: 'Recommended', desc: 'Additional benefits and higher limits.', priceNum: en, price: `AED ${en.toLocaleString()}`, deductible: kind === 'motor' ? 'AED 500' : 'AED 100' },
    { tier: 'Premium', tag: 'More cover', desc: 'Broader protection and VIP services.', priceNum: pr, price: `AED ${pr.toLocaleString()}`, deductible: 'AED 0' },
  ];
}
