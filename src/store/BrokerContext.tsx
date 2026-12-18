import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  BrokerProfile,
  BrokerQuote,
  ClientActivity,
  ClientDoc,
  ClientRecord,
  CommissionRecord,
  LeadStage,
  RenewalRecord,
  RenewalStatus,
} from '../types';

const STORAGE_KEY = 'inshift_brokers_real_v1';
const CUSTOMER_APP_URL = 'https://inshift-pwa-live.vercel.app';

interface BrokerState {
  authed: boolean;
  broker: BrokerProfile;
  clients: ClientRecord[];
  quotes: BrokerQuote[];
  renewals: RenewalRecord[];
  commissions: CommissionRecord[];
}

function loadInitial(): BrokerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as BrokerState;
  } catch {
    // ignore
  }
  return {
    authed: false,
    broker: {
      id: 'BRK-DXB-001',
      name: '',
      email: '',
      mobile: '',
      agency: 'Inshift Direct Brokerage UAE',
      commissionRate: 0.12,
      monthlyTarget: 50000,
    },
    clients: [],
    quotes: [],
    renewals: [],
    commissions: [],
  };
}

interface BrokerContextValue extends BrokerState {
  toast: string;
  notify: (msg: string) => void;
  loginBroker: (params: { name: string; email: string; agency?: string }) => void;
  logoutBroker: () => void;
  addClient: (c: Omit<ClientRecord, 'id' | 'documents' | 'activities' | 'createdAt'>) => ClientRecord;
  updateClientStage: (clientId: string, stage: LeadStage) => void;
  addClientDoc: (clientId: string, doc: Omit<ClientDoc, 'id' | 'uploadedAt'>) => void;
  addClientActivity: (clientId: string, act: Omit<ClientActivity, 'id' | 'date'>) => void;
  createQuote: (q: Omit<BrokerQuote, 'id' | 'brokerId' | 'paymentUrl' | 'createdAt' | 'expiresAt' | 'commissionRate'>) => BrokerQuote;
  updateQuoteStatus: (quoteId: string, status: BrokerQuote['status']) => void;
  updateRenewalStatus: (renewalId: string, status: RenewalStatus, churnReason?: string) => void;
  syncFromServer: () => Promise<void>;
}

const BrokerContext = createContext<BrokerContextValue | null>(null);

export function BrokerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<BrokerState>(loadInitial);
  const [toast, setToast] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3200);
  };

  const syncFromServer = async () => {
    try {
      const r = await fetch(`/api/broker/overview?brokerId=${encodeURIComponent(state.broker.id)}`);
      if (!r.ok) return;
      const data = await r.json();
      if (data.offlineMode) return;
      setState((s) => ({
        ...s,
        clients: Array.isArray(data.clients) ? data.clients : s.clients,
        quotes: Array.isArray(data.quotes) ? data.quotes : s.quotes,
        commissions: Array.isArray(data.commissions) ? data.commissions : s.commissions,
        renewals: Array.isArray(data.renewals) ? data.renewals : s.renewals,
      }));
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (state.authed) syncFromServer();
  }, [state.authed]);

  const loginBroker: BrokerContextValue['loginBroker'] = ({ name, email, agency }) => {
    const cleanEmail = email.trim().toLowerCase();
    const brokerId = `BRK-${cleanEmail.replace(/[^a-z0-9]/g, '').slice(0, 8).toUpperCase() || '001'}`;
    setState((s) => ({
      ...s,
      authed: true,
      broker: {
        ...s.broker,
        id: brokerId,
        name: name.trim(),
        email: cleanEmail,
        agency: agency?.trim() || 'Inshift Direct Brokerage UAE',
      },
    }));
  };

  const logoutBroker = () => {
    setState((s) => ({ ...s, authed: false }));
  };

  const addClient: BrokerContextValue['addClient'] = (c) => {
    const newClient: ClientRecord = {
      ...c,
      id: `CLI-${Date.now().toString().slice(-5)}`,
      documents: [],
      activities: [],
      createdAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    };
    setState((s) => ({ ...s, clients: [newClient, ...s.clients] }));
    fetch('/api/broker/client', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brokerId: state.broker.id, client: newClient }),
    }).catch(() => {});
    return newClient;
  };

  const updateClientStage = (clientId: string, leadStage: LeadStage) => {
    setState((s) => ({
      ...s,
      clients: s.clients.map((c) => (c.id === clientId ? { ...c, leadStage } : c)),
    }));
  };

  const addClientDoc = (clientId: string, doc: Omit<ClientDoc, 'id' | 'uploadedAt'>) => {
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const newDoc: ClientDoc = { ...doc, id: `D-${Date.now()}`, uploadedAt: today };
    setState((s) => ({
      ...s,
      clients: s.clients.map((c) =>
        c.id === clientId ? { ...c, documents: [newDoc, ...c.documents] } : c
      ),
    }));
  };

  const addClientActivity = (clientId: string, act: Omit<ClientActivity, 'id' | 'date'>) => {
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const newAct: ClientActivity = { ...act, id: `A-${Date.now()}`, date: today };
    setState((s) => ({
      ...s,
      clients: s.clients.map((c) =>
        c.id === clientId ? { ...c, activities: [newAct, ...c.activities] } : c
      ),
    }));
  };

  const createQuote: BrokerContextValue['createQuote'] = (q) => {
    const id = `QT-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 899)}`;
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const exp = new Date(Date.now() + 7 * 24 * 3600 * 1000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const quote: BrokerQuote = {
      ...q,
      id,
      brokerId: state.broker.id,
      commissionRate: state.broker.commissionRate,
      paymentUrl: `${CUSTOMER_APP_URL}/pay/${id}`,
      createdAt: today,
      expiresAt: exp,
    };
    setState((s) => ({
      ...s,
      quotes: [quote, ...s.quotes],
      clients: q.clientId
        ? s.clients.map((c) => (c.id === q.clientId && c.leadStage === 'New Lead' ? { ...c, leadStage: 'Quote Sent' } : c))
        : s.clients,
    }));
    fetch('/api/broker/quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brokerId: state.broker.id, quote }),
    }).catch(() => {});
    return quote;
  };

  const updateQuoteStatus = (quoteId: string, status: BrokerQuote['status']) => {
    setState((s) => ({
      ...s,
      quotes: s.quotes.map((q) => (q.id === quoteId ? { ...q, status } : q)),
    }));
  };

  const updateRenewalStatus = (renewalId: string, status: RenewalStatus, churnReason?: string) => {
    setState((s) => ({
      ...s,
      renewals: s.renewals.map((r) =>
        r.id === renewalId ? { ...r, status, churnReason: churnReason || r.churnReason } : r
      ),
    }));
  };

  return (
    <BrokerContext.Provider
      value={{
        ...state,
        toast,
        notify,
        loginBroker,
        logoutBroker,
        addClient,
        updateClientStage,
        addClientDoc,
        addClientActivity,
        createQuote,
        updateQuoteStatus,
        updateRenewalStatus,
        syncFromServer,
      }}
    >
      {children}
    </BrokerContext.Provider>
  );
}

export function useBroker() {
  const ctx = useContext(BrokerContext);
  if (!ctx) throw new Error('useBroker must be used within BrokerProvider');
  return ctx;
}
