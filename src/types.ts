export type ProductKind = 'motor' | 'health' | 'travel' | 'home';
export type ClientType = 'walkin' | 'corporate';
export type LeadStage = 'New Lead' | 'Quote Sent' | 'Converted' | 'Lost';
export type QuoteStatus = 'draft' | 'sent' | 'paid' | 'expired';
export type RenewalBucket = '7d' | '30d' | '60d' | 'lapsed';
export type RenewalStatus = 'Pending' | 'Contacted' | 'Quote Sent' | 'Renewed' | 'Churned';

export interface BrokerProfile {
  id: string;
  name: string;
  email: string;
  mobile: string;
  agency: string;
  commissionRate: number; // e.g. 0.12 for 12%
  monthlyTarget: number; // AED
}

export interface ClientDoc {
  id: string;
  name: string;
  type: 'Emirates ID' | 'Mulkiya' | 'Driving License' | 'Trade License' | 'Other';
  expiryDate?: string;
  uploadedAt: string;
}

export interface ClientActivity {
  id: string;
  date: string;
  channel: 'Call' | 'WhatsApp' | 'Email' | 'In-Person';
  note: string;
}

export interface ClientRecord {
  id: string;
  name: string;
  clientType: ClientType;
  companyName?: string;
  tradeLicense?: string;
  mobile: string;
  email: string;
  emirate: string;
  emiratesId?: string;
  leadStage: LeadStage;
  documents: ClientDoc[];
  activities: ClientActivity[];
  createdAt: string;
}

export interface CalculatedPlan {
  tier: 'Essential' | 'Enhanced' | 'Premium';
  tag: string;
  desc: string;
  priceNum: number;
  price: string;
  deductible: string;
}

export interface BrokerQuote {
  id: string;
  brokerId: string;
  clientId?: string;
  clientName: string;
  clientType: ClientType;
  companyName?: string;
  clientMobile: string;
  kind: ProductKind;
  productName: string;
  insuredItem: string;
  emirate: string;
  cover: string;
  addons: string[];
  discountPct: number;
  plans: CalculatedPlan[];
  premiumAmount: number;
  commissionRate: number;
  status: QuoteStatus;
  paymentUrl: string;
  createdAt: string;
  expiresAt: string;
  openedAt?: string;
  paidAt?: string;
  policyId?: string;
}

export interface RenewalRecord {
  id: string;
  policyId: string;
  clientName: string;
  clientMobile: string;
  productName: string;
  insuredItem: string;
  emirate: string;
  expiryDate: string;
  daysLeft: number;
  currentPremium: number;
  status: RenewalStatus;
  churnReason?: string;
  renewalQuoteId?: string;
}

export interface CommissionRecord {
  id: string;
  policyId: string;
  clientName: string;
  clientMobile: string;
  product: string;
  kind: ProductKind;
  premiumAmount: number;
  rate: number;
  commissionAmount: number;
  status: 'Pending' | 'Approved' | 'Paid';
  date: string;
}
