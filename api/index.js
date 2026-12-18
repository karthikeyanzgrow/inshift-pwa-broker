import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const nowIso = () => new Date().toISOString();
const id = (p) => `${p}${crypto.randomBytes(6).toString('hex').toUpperCase()}`;

function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export default async function handler(req, res) {
  try {
    const supabase = getSupabase();
    const url = new URL(req.url || '/', `https://${req.headers.host || 'localhost'}`);
    const path = url.pathname;
    const b = req.body && typeof req.body === 'object' ? req.body : {};
    const brokerId = String(url.searchParams.get('brokerId') || b.brokerId || 'BRK-DXB-001');

    if (req.method === 'GET' && path === '/api/health') {
      return res.status(200).json({ ok: true, app: 'inshift-brokers', supabase: !!supabase });
    }

    if (!supabase) {
      return res.status(200).json({ ok: true, offlineMode: true });
    }

    if (req.method === 'GET' && path === '/api/broker/overview') {
      const [{ data: clients }, { data: quotes }, { data: commissions }] = await Promise.all([
        supabase.from('broker_clients').select('data_json').eq('broker_id', brokerId).order('updated_at', { ascending: false }),
        supabase.from('broker_quotes').select('status, data_json').eq('broker_id', brokerId).order('updated_at', { ascending: false }),
        supabase.from('broker_commissions').select('data_json').eq('broker_id', brokerId).order('updated_at', { ascending: false }),
      ]);
      return res.status(200).json({
        clients: (clients || []).map((r) => JSON.parse(r.data_json)),
        quotes: (quotes || []).map((r) => ({ ...JSON.parse(r.data_json), status: r.status })),
        commissions: (commissions || []).map((r) => JSON.parse(r.data_json)),
      });
    }

    if (req.method === 'POST' && path === '/api/broker/client') {
      const client = b.client;
      if (!client?.id) return res.status(400).json({ error: 'Missing client payload.' });
      await supabase.from('broker_clients').upsert({
        id: client.id,
        broker_id: brokerId,
        client_mobile: client.mobile,
        data_json: JSON.stringify(client),
        updated_at: nowIso(),
      });
      return res.status(200).json({ ok: true, client });
    }

    if (req.method === 'POST' && path === '/api/broker/quote') {
      const quote = b.quote;
      if (!quote?.id) return res.status(400).json({ error: 'Missing quote payload.' });
      await supabase.from('broker_quotes').upsert({
        id: quote.id,
        broker_id: brokerId,
        client_mobile: quote.clientMobile,
        status: quote.status || 'sent',
        data_json: JSON.stringify(quote),
        updated_at: nowIso(),
      });
      return res.status(200).json({ ok: true, quote });
    }

    return res.status(404).json({ error: 'Not found' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error' });
  }
}
