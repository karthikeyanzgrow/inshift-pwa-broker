import { FormEvent, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { PhoneInput } from 'react-international-phone';
import 'react-international-phone/style.css';
import {
  ArrowLeft,
  ArrowRight,
  BadgePercent,
  Building2,
  CalendarClock,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  QrCode,
  Search,
  Send,
  Share2,
  ShieldCheck,
  Upload,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { BrokerProvider, useBroker } from './store/BrokerContext';
import { ADDONS_BY_KIND, PRODUCTS, calculateBrokerPlans } from './data/products';
import {
  BrokerQuote,
  ClientDoc,
  ClientType,
  LeadStage,
  ProductKind,
  RenewalStatus,
} from './types';

function BrokerAuth() {
  const { loginBroker, notify } = useBroker();
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [agency, setAgency] = useState('');
  const [jobCode, setJobCode] = useState('');
  const [step, setStep] = useState<'creds' | 'otp'>('creds');
  const [otp, setOtp] = useState('');

  const handleCreds = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      notify('Enter your broker email.');
      return;
    }
    if (authMode === 'signup') {
      if (!name.trim()) {
        notify('Enter your full name.');
        return;
      }
      if (jobCode.trim() !== '567890') {
        notify('Invalid Inshift Job Code. Contact your Inshift admin.');
        return;
      }
    }
    setStep('otp');
  };

  const handleOtp = (e: FormEvent) => {
    e.preventDefault();
    if (otp !== '123456') {
      notify('Invalid verification code.');
      return;
    }
    const displayName = name.trim() || email.split('@')[0];
    loginBroker({ name: displayName, email, agency });
    notify(`Welcome, ${displayName}!`);
  };

  return (
    <div className="auth-layout">
      <section className="auth-art">
        <div className="auth-art-top">
          <div className="brand">
            <img src="/assets/inshift-logo.png" alt="Inshift" style={{ height: 40, width: 'auto', filter: 'brightness(0) invert(1)' }} />
          </div>
        </div>
        <div className="art-copy">
          <span className="pill pill-light">
            <ShieldCheck size={13} /> Inshift Brokers · UAE
          </span>
          <h1>
            Sell smarter,
            <br />
            close faster.
          </h1>
          <p>
            Create Motor, Health, Travel &amp; Home quotes for walk-in or corporate clients, send
            1-tap payment links, and track renewals &amp; commissions.
          </p>
          <div className="art-stats">
            <div>
              <b>4 Lines</b>
              <span>Motor · Health · Travel · Home</span>
            </div>
            <div>
              <b>1-Tap</b>
              <span>Client payment links</span>
            </div>
          </div>
        </div>
        <div className="art-bottom">Inshift Partner Portal · UAE</div>
        <div className="orb orb-one" />
        <div className="orb orb-two" />
      </section>

      <section className="auth-form-wrap">
        <div className="auth-form">
          <div className="mobile-logo">
            <div className="brand">
              <img src="/assets/inshift-logo.png" alt="Inshift" style={{ height: 76, width: 'auto' }} />
            </div>
          </div>
          <span className="eyebrow">BROKER / AGENT ACCESS</span>
          <h2>
            {step === 'otp'
              ? 'Verify your session'
              : authMode === 'login'
              ? 'Log in to Broker Portal'
              : 'Create broker account'}
          </h2>
          <p className="muted">
            {step === 'otp'
              ? 'Enter the 6-digit verification code sent to your broker account.'
              : authMode === 'login'
              ? 'Access your client book, quote builder, and commission ledger.'
              : 'Register with your approved Inshift Job Code.'}
          </p>

          {step === 'creds' ? (
            <form onSubmit={handleCreds}>
              {authMode === 'signup' && (
                <>
                  <label>Broker Name</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" required />
                </>
              )}
              <label>Work Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@brokerage.ae" required />
              {authMode === 'signup' && (
                <>
                  <label>Brokerage / Agency</label>
                  <input value={agency} onChange={(e) => setAgency(e.target.value)} placeholder="e.g. Inshift Direct Brokerage" />
                  <label>Inshift Job Code</label>
                  <input value={jobCode} onChange={(e) => setJobCode(e.target.value)} placeholder="Enter 6-digit job code" required />
                </>
              )}
              <button className="primary full" style={{ marginTop: 18 }} type="submit">
                {authMode === 'login' ? 'Log in' : 'Create account'} <ArrowRight size={16} />
              </button>
              <div className="auth-foot">
                {authMode === 'login' ? (
                  <>
                    New Inshift broker?{' '}
                    <button type="button" className="text-btn" onClick={() => setAuthMode('signup')}>
                      Create broker account
                    </button>
                  </>
                ) : (
                  <>
                    Already registered?{' '}
                    <button type="button" className="text-btn" onClick={() => setAuthMode('login')}>
                      Log in
                    </button>
                  </>
                )}
              </div>
            </form>
          ) : (
            <form onSubmit={handleOtp}>
              <label>6-Digit Verification Code</label>
              <input
                maxLength={6}
                inputMode="numeric"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit code"
                required
              />
              <button className="primary full" style={{ marginTop: 18 }} type="submit">
                Verify &amp; Log in <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="outline-btn full"
                style={{ marginTop: 10 }}
                onClick={() => setStep('creds')}
              >
                Back
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

function ShareLinkModal({
  quote,
  onClose,
}: {
  quote: BrokerQuote;
  onClose: () => void;
}) {
  const { notify } = useBroker();
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
    quote.paymentUrl
  )}`;
  const waText = encodeURIComponent(
    `Hello ${quote.clientName},\n\nYour ${quote.productName} quote (${quote.insuredItem}) is ready from Inshift UAE.\nIndicative from ${quote.plans[0]?.price}.\n\nPay in 1 tap & get your instant digital policy:\n${quote.paymentUrl}`
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
        <h2>1-Tap Payment Link</h2>
        <p>
          Quote <b>{quote.id}</b> for <b>{quote.clientName}</b> ({quote.clientMobile})
        </p>

        <div className="modal-body" style={{ textAlign: 'center' }}>
          <img
            src={qrUrl}
            alt="Payment QR"
            style={{ width: 160, height: 160, borderRadius: 12, border: '1px solid #e2e8f0' }}
          />
          <div className="muted" style={{ fontSize: 12, margin: '6px 0 12px' }}>
            Walk-in client? Have them scan this QR code.
          </div>
          <input readOnly value={quote.paymentUrl} style={{ fontSize: 12, marginBottom: 12 }} />
          <div className="form-grid">
            <button
              className="outline-btn"
              onClick={() => {
                navigator.clipboard?.writeText(quote.paymentUrl);
                notify('Payment link copied!');
              }}
            >
              <Copy size={15} /> Copy Link
            </button>
            <a
              className="primary"
              style={{ textDecoration: 'none' }}
              href={`https://wa.me/${quote.clientMobile.replace(/\D/g, '')}?text=${waText}`}
              target="_blank"
              rel="noreferrer"
            >
              <Send size={15} /> WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardPage({ onShareQuote }: { onShareQuote: (q: BrokerQuote) => void }) {
  const navigate = useNavigate();
  const { broker, quotes, renewals, commissions } = useBroker();

  const totalGwp = commissions.reduce((s, c) => s + c.premiumAmount, 0);
  const totalCommission = commissions.reduce((s, c) => s + c.commissionAmount, 0);
  const paidQuotes = quotes.filter((q) => q.status === 'paid').length;
  const conversion = quotes.length ? Math.round((paidQuotes / quotes.length) * 100) : 0;
  const targetPct = broker.monthlyTarget ? Math.min(100, Math.round((totalGwp / broker.monthlyTarget) * 100)) : 0;

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">{broker.agency}</div>
          <h1>Broker Dashboard</h1>
          <p>Your real-time sales, quotes, and renewal pipeline.</p>
        </div>
      </div>

      <div className="welcome-banner">
        <div>
          <h2>Welcome, {broker.name}.</h2>
          <p>Create client quotes, send 1-tap payment links, and track commissions.</p>
          <button className="banner-btn" onClick={() => navigate('/quotes/new')}>
            New Client Quote <ArrowRight size={16} />
          </button>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon blue"><Wallet /></div>
          <span>Gross Written Premium</span>
          <b>AED {totalGwp.toLocaleString()}</b>
          <small>{commissions.length} policies issued</small>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber"><BadgePercent /></div>
          <span>Earned Commission ({Math.round(broker.commissionRate * 100)}%)</span>
          <b>AED {totalCommission.toLocaleString()}</b>
          <small>{quotes.length} quotes · {conversion}% paid</small>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple"><CalendarClock /></div>
          <span>Renewals Due (60d)</span>
          <b>{renewals.filter((r) => r.status !== 'Renewed').length.toString().padStart(2, '0')}</b>
          <small>{renewals.filter((r) => r.daysLeft <= 7).length} urgent</small>
        </div>
      </div>

      <div className="panel">
        <div className="row-between">
          <div>
            <b>Monthly GWP Target</b>
            <div className="muted">
              AED {totalGwp.toLocaleString()} of AED {broker.monthlyTarget.toLocaleString()}
            </div>
          </div>
          <span className="badge blue">{targetPct}% achieved</span>
        </div>
        <div className="progress-bar">
          <div style={{ width: `${targetPct}%` }} />
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="row-between" style={{ marginBottom: 10 }}>
            <b>Urgent Renewals</b>
            <button className="link-btn" onClick={() => navigate('/renewals')}>
              View all <ArrowRight size={14} />
            </button>
          </div>
          {renewals.length === 0 ? (
            <p className="muted">No policies due for renewal yet.</p>
          ) : (
            renewals.slice(0, 3).map((r) => (
              <div className="item-row" key={r.id}>
                <div>
                  <b>{r.clientName}</b>
                  <div className="muted">{r.productName} · {r.expiryDate}</div>
                </div>
                <span className={`badge ${r.daysLeft <= 7 ? 'red' : 'amber'}`}>{r.daysLeft}d left</span>
              </div>
            ))
          )}
        </div>

        <div className="panel">
          <div className="row-between" style={{ marginBottom: 10 }}>
            <b>Recent Payment Links</b>
            <button className="link-btn" onClick={() => navigate('/quotes')}>
              All quotes <ArrowRight size={14} />
            </button>
          </div>
          {quotes.length === 0 ? (
            <p className="muted">No quotes created yet. Click "New Client Quote" to generate a 1-tap payment link.</p>
          ) : (
            quotes.slice(0, 3).map((q) => (
              <div className="item-row" key={q.id}>
                <div>
                  <b>{q.clientName}</b>
                  <div className="muted">{q.productName} · {q.clientMobile}</div>
                </div>
                <button className="outline-btn" onClick={() => onShareQuote(q)}>
                  <Share2 size={14} /> Share
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}

const CAR_MODELS: Record<string, string[]> = {
  Toyota: ['Land Cruiser', 'Camry', 'Prado', 'RAV4', 'Corolla', 'Fortuner'],
  Nissan: ['Patrol', 'Altima', 'X-Trail', 'Kicks', 'Sunny'],
  Honda: ['Accord', 'Civic', 'CR-V', 'Pilot'],
  BMW: ['X5', '3 Series', '5 Series', 'X3', '7 Series'],
  'Mercedes-Benz': ['G-Class', 'E-Class', 'C-Class', 'GLE', 'S-Class'],
  'Land Rover': ['Defender', 'Range Rover', 'Range Rover Sport', 'Evoque'],
  Lexus: ['LX 600', 'RX 350', 'ES 350', 'IS 300'],
};

function QuoteBuilderPage({ onShareQuote }: { onShareQuote: (q: BrokerQuote) => void }) {
  const navigate = useNavigate();
  const { clients, createQuote, addClient, notify } = useBroker();

  const [clientType, setClientType] = useState<ClientType>('walkin');
  const [selectedClientId, setSelectedClientId] = useState('');
  const [clientName, setClientName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [clientMobile, setClientMobile] = useState('');
  const [emirate, setEmirate] = useState('Dubai');
  const [kind, setKind] = useState<ProductKind>('motor');
  const [carMake, setCarMake] = useState('Toyota');
  const [carModel, setCarModel] = useState('Land Cruiser');
  const [carYear, setCarYear] = useState('2025');
  const [insuredItem, setInsuredItem] = useState('');
  const [cover, setCover] = useState('Comprehensive');
  const [addons, setAddons] = useState<string[]>([]);
  const [fleetCount, setFleetCount] = useState(1);
  const [discountPct, setDiscountPct] = useState(0);

  const plans = useMemo(
    () => calculateBrokerPlans({ kind, cover, addons, discountPct, fleetCount }),
    [kind, cover, addons, discountPct, fleetCount]
  );

  const handleSelectExisting = (id: string) => {
    setSelectedClientId(id);
    const found = clients.find((c) => c.id === id);
    if (found) {
      setClientType(found.clientType);
      setClientName(found.name);
      setCompanyName(found.companyName || '');
      setClientMobile(found.mobile.replace('+971', ''));
      setEmirate(found.emirate);
    }
  };

  const submitQuote = (asDraft: boolean) => {
    const digits = clientMobile.replace(/\D/g, '');
    if (!clientName.trim() || digits.length < 8) {
      notify('Enter client name and a valid mobile number.');
      return;
    }
    const normalizedMobile = clientMobile.startsWith('+') ? clientMobile : `+${digits}`;
    let clientId = selectedClientId;
    if (!clientId) {
      const createdClient = addClient({
        name: clientName.trim(),
        clientType,
        companyName: clientType === 'corporate' ? companyName.trim() : undefined,
        mobile: normalizedMobile,
        email: '',
        emirate,
        leadStage: asDraft ? 'New Lead' : 'Quote Sent',
      });
      clientId = createdClient.id;
    }

    const product = PRODUCTS.find((p) => p.kind === kind)!;
    const finalInsuredItem =
      kind === 'motor'
        ? `${carMake} ${carModel} · ${carYear}`
        : insuredItem.trim() || product.name;
    const quote = createQuote({
      clientId,
      clientName: clientName.trim(),
      clientType,
      companyName: clientType === 'corporate' ? companyName.trim() : undefined,
      clientMobile: normalizedMobile,
      kind,
      productName: product.name,
      insuredItem: finalInsuredItem,
      emirate,
      cover,
      addons,
      discountPct,
      plans,
      premiumAmount: plans[1].priceNum,
      status: asDraft ? 'draft' : 'sent',
    });

    if (asDraft) {
      notify(`Draft quote ${quote.id} saved.`);
      navigate('/quotes');
    } else {
      notify(`1-Tap Payment Link generated for ${normalizedMobile}!`);
      onShareQuote(quote);
      navigate('/quotes');
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">QUOTE-ON-BEHALF</div>
          <h1>Generate Client Quote</h1>
          <p>Bind the client’s UAE mobile number so their policy auto-links when they log into Inshift.</p>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel form-panel">
          <div className="tabs">
            <button
              type="button"
              className={`tab ${clientType === 'walkin' ? 'active' : ''}`}
              onClick={() => {
                setClientType('walkin');
                setFleetCount(1);
              }}
            >
              Walk-in Individual
            </button>
            <button
              type="button"
              className={`tab ${clientType === 'corporate' ? 'active' : ''}`}
              onClick={() => setClientType('corporate')}
            >
              <Building2 size={14} /> Corporate / Fleet
            </button>
          </div>

          <label>Quick-select existing client (optional)</label>
          <select value={selectedClientId} onChange={(e) => handleSelectExisting(e.target.value)}>
            <option value="">-- New client --</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.mobile})
              </option>
            ))}
          </select>

          <div className="form-grid">
            <label>
              {clientType === 'corporate' ? 'Contact Person Name' : 'Client Full Name'}
              <input value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Full name" />
            </label>
            <label>
              Client Mobile Number
              <PhoneInput
                defaultCountry="ae"
                value={clientMobile}
                onChange={(phone) => setClientMobile(phone)}
              />
            </label>
          </div>

          {clientType === 'corporate' && (
            <div className="form-grid">
              <label>
                Company Name
                <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company LLC" />
              </label>
              <label>
                Fleet / Member Count
                <input type="number" min={1} max={100} value={fleetCount} onChange={(e) => setFleetCount(Number(e.target.value) || 1)} />
              </label>
            </div>
          )}

          <div className="form-grid">
            <label>
              Insurance Category
              <select
                value={kind}
                onChange={(e) => {
                  setKind(e.target.value as ProductKind);
                  setAddons([]);
                }}
              >
                {PRODUCTS.map((p) => (
                  <option key={p.kind} value={p.kind}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Emirate
              <select value={emirate} onChange={(e) => setEmirate(e.target.value)}>
                {['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah'].map((em) => (
                  <option key={em}>{em}</option>
                ))}
              </select>
            </label>
          </div>

          {kind === 'motor' ? (
            <div className="form-grid">
              <label>
                Make
                <select
                  value={carMake}
                  onChange={(e) => {
                    const m = e.target.value;
                    setCarMake(m);
                    setCarModel(CAR_MODELS[m]?.[0] || '');
                  }}
                >
                  {Object.keys(CAR_MODELS).map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </label>
              <label>
                Model
                <select value={carModel} onChange={(e) => setCarModel(e.target.value)}>
                  {(CAR_MODELS[carMake] || []).map((mod) => (
                    <option key={mod}>{mod}</option>
                  ))}
                </select>
              </label>
              <label>
                Year
                <select value={carYear} onChange={(e) => setCarYear(e.target.value)}>
                  {Array.from({ length: 11 }, (_, i) => String(2026 - i)).map((y) => (
                    <option key={y}>{y}</option>
                  ))}
                </select>
              </label>
            </div>
          ) : (
            <>
              <label>Insured Asset / Details</label>
              <input
                value={insuredItem}
                onChange={(e) => setInsuredItem(e.target.value)}
                placeholder="e.g. Individual · Enhanced"
              />
            </>
          )}

          <div className="form-grid">
            <label>
              Cover Level
              <select value={cover} onChange={(e) => setCover(e.target.value)}>
                <option>Comprehensive</option>
                {kind === 'motor' && <option>Third-party liability</option>}
                {kind !== 'motor' && <option>Standard</option>}
              </select>
            </label>
            <label>
              Broker Discount: <b>{discountPct}%</b>
              <input
                type="range"
                min={0}
                max={15}
                step={1}
                value={discountPct}
                onChange={(e) => setDiscountPct(Number(e.target.value))}
                style={{ padding: 0, border: 'none', accentColor: '#0f172a', marginTop: 10 }}
              />
            </label>
          </div>

          <label>Optional Add-ons</label>
          <div className="choice-list">
            {ADDONS_BY_KIND[kind].map((a) => {
              const checked = addons.includes(a.id);
              return (
                <label key={a.id} className={`choice ${checked ? 'selected' : ''}`} style={{ cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setAddons(checked ? addons.filter((x) => x !== a.id) : [...addons, a.id])
                    }
                  />
                  <div>
                    <b>{a.label}</b>
                    <small>+ AED {a.price}</small>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        <div className="panel">
          <span className="eyebrow">CLIENT COMPARISON PREVIEW</span>
          <h3 style={{ marginTop: 0 }}>Plans included in Payment Link</h3>
          <p className="muted">Your client can compare and choose any of these 3 plans on their 1-tap checkout link.</p>
          {plans.map((pl) => (
            <div className="item-row" key={pl.tier}>
              <div>
                <b>{pl.tier}</b> <span className="badge blue">{pl.tag}</span>
                <div className="muted">{pl.desc} · Deductible {pl.deductible}</div>
              </div>
              <b>{pl.price}</b>
            </div>
          ))}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 20 }}>
            <button className="primary full" onClick={() => submitQuote(false)}>
              <Link2 size={16} /> Generate 1-Tap Payment Link
            </button>
            <button className="outline-btn full" onClick={() => submitQuote(true)}>
              Save as Draft
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function QuotesListPage({ onShareQuote }: { onShareQuote: (q: BrokerQuote) => void }) {
  const navigate = useNavigate();
  const { quotes, updateQuoteStatus } = useBroker();
  const [filter, setFilter] = useState<'all' | BrokerQuote['status']>('all');

  const visible = quotes.filter((q) => filter === 'all' || q.status === filter);

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">QUOTES &amp; PAYMENT LINKS</div>
          <h1>Client Quotes</h1>
          <p>Track quote lifecycle from Draft → Sent → Paid.</p>
        </div>
        <button className="primary" onClick={() => navigate('/quotes/new')}>
          <Plus size={16} /> New Quote
        </button>
      </div>

      <div className="tabs">
        {(['all', 'draft', 'sent', 'paid', 'expired'] as const).map((f) => (
          <button key={f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="panel">
        {visible.length === 0 ? (
          <div className="empty-box">
            <div className="empty-box-icon"><FileText size={24} /></div>
            <b>No quotes found</b>
            <p>Create a client quote to generate a 1-tap payment link.</p>
            <button className="primary" style={{ marginTop: 8 }} onClick={() => navigate('/quotes/new')}>
              <Plus size={16} /> New Client Quote
            </button>
          </div>
        ) : (
          visible.map((q) => (
            <div className="item-row" key={q.id}>
              <div>
                <b>{q.clientName}</b> · <small className="muted">{q.id}</small>
                <div className="muted">{q.productName} ({q.insuredItem}) · {q.clientMobile}</div>
                <div className="muted" style={{ fontSize: 12 }}>
                  Indicative: <b>{q.plans[1]?.price}</b> · Expires {q.expiresAt}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className={`badge ${q.status === 'paid' ? 'green' : q.status === 'sent' ? 'blue' : q.status === 'expired' ? 'red' : 'gray'}`}>
                  {q.status.toUpperCase()}
                </span>
                <button className="outline-btn" onClick={() => onShareQuote(q)}>
                  <QrCode size={14} /> Link / QR
                </button>
                {q.status === 'draft' && (
                  <button className="primary" onClick={() => updateQuoteStatus(q.id, 'sent')}>
                    Mark Sent
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}

function ClientsPage() {
  const navigate = useNavigate();
  const { clients, addClient, notify } = useBroker();
  const [search, setSearch] = useState('');
  const [stage, setStage] = useState<'All' | LeadStage>('All');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [emirate, setEmirate] = useState('Dubai');

  const filtered = clients.filter((c) => {
    const matchStage = stage === 'All' || c.leadStage === stage;
    const q = search.toLowerCase();
    const matchText =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.mobile.includes(q) ||
      (c.companyName || '').toLowerCase().includes(q) ||
      (c.emiratesId || '').includes(q);
    return matchStage && matchText;
  });

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const digits = mobile.replace(/\D/g, '');
    if (!name.trim() || digits.length < 9) {
      notify('Enter client name and 9-digit UAE mobile.');
      return;
    }
    const created = addClient({
      name: name.trim(),
      clientType: 'walkin',
      mobile: `+971${digits}`,
      email: email.trim(),
      emirate,
      leadStage: 'New Lead',
    });
    setShowAdd(false);
    setName('');
    setMobile('');
    setEmail('');
    notify(`Client ${created.name} added.`);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">CLIENT BOOK &amp; LEADS</div>
          <h1>Clients</h1>
          <p>Manage your policyholders, prospects, and KYC documents.</p>
        </div>
        <button className="primary" onClick={() => setShowAdd(!showAdd)}>
          <UserPlus size={16} /> Add Client
        </button>
      </div>

      {showAdd && (
        <form className="panel form-panel" onSubmit={handleAdd}>
          <b>New Client</b>
          <div className="form-grid">
            <input placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <input placeholder="9-digit Mobile (e.g. 501234567)" value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 9))} required />
            <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <select value={emirate} onChange={(e) => setEmirate(e.target.value)}>
              {['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman'].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <button className="primary" style={{ marginTop: 12 }} type="submit">
            Save Client
          </button>
        </form>
      )}

      <div className="searchbar">
        <Search size={18} />
        <input
          placeholder="Search name, mobile, Emirates ID, company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="tabs">
        {(['All', 'New Lead', 'Quote Sent', 'Converted', 'Lost'] as const).map((s) => (
          <button key={s} className={`tab ${stage === s ? 'active' : ''}`} onClick={() => setStage(s)}>
            {s}
          </button>
        ))}
      </div>

      <div className="panel">
        {filtered.length === 0 ? (
          <div className="empty-box">
            <div className="empty-box-icon"><Users size={24} /></div>
            <b>No clients yet</b>
            <p>Add a client or generate a quote to populate your client book.</p>
            <button className="primary" style={{ marginTop: 8 }} onClick={() => setShowAdd(true)}>
              <UserPlus size={16} /> Add Client
            </button>
          </div>
        ) : (
          filtered.map((c) => (
            <div className="item-row" key={c.id}>
              <div>
                <b>{c.name}</b> · <small className="muted">{c.mobile}</small>
                <div className="muted">
                  {c.emirate} · {c.documents.length} document(s) · {c.activities.length} note(s)
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className={`badge ${c.leadStage === 'Converted' ? 'green' : c.leadStage === 'Lost' ? 'red' : 'blue'}`}>
                  {c.leadStage}
                </span>
                <button className="outline-btn" onClick={() => navigate(`/clients/${c.id}`)}>
                  Open 360°
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}

function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { clients, quotes, updateClientStage, addClientDoc, addClientActivity, notify } = useBroker();
  const client = clients.find((c) => c.id === id);

  const [docType, setDocType] = useState<ClientDoc['type']>('Emirates ID');
  const [docExpiry, setDocExpiry] = useState('2027-12-31');
  const [actChannel, setActChannel] = useState<'Call' | 'WhatsApp' | 'Email' | 'In-Person'>('WhatsApp');
  const [actNote, setActNote] = useState('');

  if (!client) return <div className="panel">Client not found.</div>;

  const clientQuotes = quotes.filter((q) => q.clientId === client.id || q.clientMobile === client.mobile);

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">CLIENT 360° · {client.id}</div>
          <h1>{client.name}</h1>
          <p>{client.mobile} · {client.emirate}</p>
        </div>
        <button className="outline-btn" onClick={() => navigate('/clients')}>
          <ArrowLeft size={15} /> All Clients
        </button>
      </div>

      <div className="panel row-between">
        <div>
          <b>Lead / Conversion Stage</b>
          <div className="muted">Track prospect progress</div>
        </div>
        <select
          style={{ width: 'auto', minWidth: 160 }}
          value={client.leadStage}
          onChange={(e) => {
            updateClientStage(client.id, e.target.value as LeadStage);
            notify('Lead stage updated.');
          }}
        >
          {(['New Lead', 'Quote Sent', 'Converted', 'Lost'] as LeadStage[]).map((st) => (
            <option key={st}>{st}</option>
          ))}
        </select>
      </div>

      <div className="grid-2">
        <div className="panel">
          <b>KYC &amp; Vehicle Document Vault</b>
          <div className="form-grid" style={{ marginTop: 10 }}>
            <select value={docType} onChange={(e) => setDocType(e.target.value as ClientDoc['type'])}>
              <option>Emirates ID</option>
              <option>Mulkiya</option>
              <option>Driving License</option>
              <option>Trade License</option>
            </select>
            <input type="date" value={docExpiry} onChange={(e) => setDocExpiry(e.target.value)} />
          </div>
          <input
            id="cli-doc-up"
            type="file"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                addClientDoc(client.id, { name: f.name, type: docType, expiryDate: docExpiry });
                notify(`${docType} uploaded.`);
              }
            }}
          />
          <button
            className="outline-btn full"
            style={{ marginTop: 10 }}
            onClick={() => document.getElementById('cli-doc-up')?.click()}
          >
            <Upload size={15} /> Upload Client Document
          </button>

          <div style={{ marginTop: 14 }}>
            {client.documents.map((d) => (
              <div className="item-row" key={d.id}>
                <div>
                  <b>{d.name}</b>
                  <div className="muted">{d.type} {d.expiryDate ? `· Expires ${d.expiryDate}` : ''}</div>
                </div>
                <span className="badge green">Stored</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <b>Follow-up &amp; Activity Log</b>
          <div className="form-grid" style={{ marginTop: 10 }}>
            <select value={actChannel} onChange={(e) => setActChannel(e.target.value as any)}>
              <option>WhatsApp</option>
              <option>Call</option>
              <option>Email</option>
              <option>In-Person</option>
            </select>
            <input
              placeholder="Log call or WhatsApp note..."
              value={actNote}
              onChange={(e) => setActNote(e.target.value)}
            />
          </div>
          <button
            className="primary full"
            style={{ marginTop: 10 }}
            onClick={() => {
              if (!actNote.trim()) return;
              addClientActivity(client.id, { channel: actChannel, note: actNote.trim() });
              setActNote('');
              notify('Activity logged.');
            }}
          >
            <MessageSquare size={15} /> Add Activity Note
          </button>

          <div style={{ marginTop: 14 }}>
            {client.activities.map((a) => (
              <div className="item-row" key={a.id}>
                <div>
                  <b>{a.channel}</b> · <small className="muted">{a.date}</small>
                  <div className="muted">{a.note}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel">
        <b>Quotes for {client.name}</b>
        {clientQuotes.length === 0 ? (
          <p className="muted">No quotes generated yet.</p>
        ) : (
          clientQuotes.map((q) => (
            <div className="item-row" key={q.id}>
              <div><b>{q.id}</b> · {q.productName} ({q.insuredItem})</div>
              <span className="badge blue">{q.status.toUpperCase()}</span>
            </div>
          ))
        )}
      </div>
    </>
  );
}

function RenewalsPage({ onShareQuote }: { onShareQuote: (q: BrokerQuote) => void }) {
  const { renewals, updateRenewalStatus, createQuote, notify } = useBroker();
  const [bucket, setBucket] = useState<'all' | '7d' | '30d' | '60d' | 'lapsed'>('all');

  const visible = renewals.filter((r) => {
    if (bucket === '7d') return r.daysLeft >= 0 && r.daysLeft <= 7;
    if (bucket === '30d') return r.daysLeft > 7 && r.daysLeft <= 30;
    if (bucket === '60d') return r.daysLeft > 30 && r.daysLeft <= 60;
    if (bucket === 'lapsed') return r.daysLeft < 0;
    return true;
  });

  const handleOneTapRenewalLink = (r: typeof renewals[0]) => {
    const kind: ProductKind = r.productName.toLowerCase().includes('health')
      ? 'health'
      : r.productName.toLowerCase().includes('home')
      ? 'home'
      : 'motor';
    const plans = calculateBrokerPlans({ kind, cover: 'Comprehensive', addons: [], discountPct: 5 });
    const q = createQuote({
      clientName: r.clientName,
      clientType: 'walkin',
      clientMobile: r.clientMobile,
      kind,
      productName: `${r.productName} (Renewal)`,
      insuredItem: r.insuredItem,
      emirate: r.emirate,
      cover: 'Comprehensive',
      addons: [],
      discountPct: 5,
      plans,
      premiumAmount: r.currentPremium,
      status: 'sent',
    });
    updateRenewalStatus(r.id, 'Quote Sent');
    notify(`Renewal payment link generated for ${r.clientName}!`);
    onShareQuote(q);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">RETENTION ENGINE</div>
          <h1>Renewal Pipeline</h1>
          <p>Follow up on expiring policies and send 1-tap renewal payment links.</p>
        </div>
      </div>

      <div className="tabs">
        {[
          ['all', 'All'],
          ['7d', 'Due ≤ 7 Days'],
          ['30d', 'Due ≤ 30 Days'],
          ['60d', 'Due ≤ 60 Days'],
          ['lapsed', 'Lapsed'],
        ].map(([k, lbl]) => (
          <button key={k} className={`tab ${bucket === k ? 'active' : ''}`} onClick={() => setBucket(k as any)}>
            {lbl}
          </button>
        ))}
      </div>

      <div className="panel">
        {visible.length === 0 ? (
          <div className="empty-box">
            <div className="empty-box-icon"><CalendarClock size={24} /></div>
            <b>No renewals in this bucket</b>
            <p>Policies expiring within 60 days will appear here automatically.</p>
          </div>
        ) : (
          visible.map((r) => (
            <div className="item-row" key={r.id}>
              <div>
                <b>{r.clientName}</b> · <small className="muted">{r.policyId}</small>
                <div className="muted">{r.productName} ({r.insuredItem}) · Expires <b>{r.expiryDate}</b></div>
                <div className="muted">Current Premium: AED {r.currentPremium.toLocaleString()}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <select
                  style={{ width: 'auto' }}
                  value={r.status}
                  onChange={(e) => updateRenewalStatus(r.id, e.target.value as RenewalStatus)}
                >
                  {(['Pending', 'Contacted', 'Quote Sent', 'Renewed', 'Churned'] as RenewalStatus[]).map((st) => (
                    <option key={st}>{st}</option>
                  ))}
                </select>
                <button className="primary" onClick={() => handleOneTapRenewalLink(r)}>
                  <Link2 size={14} /> 1-Tap Renewal Link
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}

function CommissionsPage() {
  const { broker, commissions, notify } = useBroker();
  const totalGwp = commissions.reduce((s, c) => s + c.premiumAmount, 0);
  const totalComm = commissions.reduce((s, c) => s + c.commissionAmount, 0);
  const paidComm = commissions.filter((c) => c.status === 'Paid').reduce((s, c) => s + c.commissionAmount, 0);
  const pendingComm = totalComm - paidComm;

  const downloadStatement = () => {
    const rows = commissions
      .map(
        (c) =>
          `<tr><td>${c.date}</td><td>${c.policyId}</td><td>${c.clientName}</td><td>AED ${c.premiumAmount.toLocaleString()}</td><td>${c.rate}%</td><td>AED ${c.commissionAmount.toLocaleString()}</td><td>${c.status}</td></tr>`
      )
      .join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"/><title>Commission Statement</title><style>body{font-family:sans-serif;padding:32px;max-width:820px;margin:auto}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{padding:10px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:13px}</style></head><body><h2>Inshift Brokers · Commission Statement</h2><p>${broker.name} (${broker.id}) · ${broker.agency}</p><p><b>Total GWP:</b> AED ${totalGwp.toLocaleString()} · <b>Total Commission:</b> AED ${totalComm.toLocaleString()}</p><table><thead><tr><th>Date</th><th>Policy</th><th>Client</th><th>Premium</th><th>Rate</th><th>Commission</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Inshift-Commission-Statement-${broker.id}.html`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Commission statement downloaded.');
  };

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">SALES &amp; PAYOUTS</div>
          <h1>Commissions</h1>
          <p>Track policies sold, GWP, and commission settlements.</p>
        </div>
        <button className="primary" onClick={downloadStatement} disabled={commissions.length === 0}>
          <Download size={16} /> Download Statement
        </button>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon blue"><Wallet /></div>
          <span>Total GWP</span>
          <b>AED {totalGwp.toLocaleString()}</b>
          <small>{commissions.length} policies</small>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber"><BadgePercent /></div>
          <span>Total Commission</span>
          <b>AED {totalComm.toLocaleString()}</b>
          <small>{Math.round(broker.commissionRate * 100)}% tier</small>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple"><CheckCircle2 /></div>
          <span>Paid / Pending</span>
          <b>AED {paidComm.toLocaleString()}</b>
          <small>AED {pendingComm.toLocaleString()} pending</small>
        </div>
      </div>

      <div className="panel">
        <b>Commission Ledger</b>
        {commissions.length === 0 ? (
          <div className="empty-box">
            <div className="empty-box-icon"><BadgePercent size={24} /></div>
            <b>No commissions earned yet</b>
            <p>Once a client pays via your 1-tap payment link, your commission appears here.</p>
          </div>
        ) : (
          commissions.map((c) => (
            <div className="item-row" key={c.id}>
              <div>
                <b>{c.policyId}</b> · {c.clientName}
                <div className="muted">{c.product} · {c.date}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <b>+ AED {c.commissionAmount.toLocaleString()}</b>{' '}
                <span className={`badge ${c.status === 'Paid' ? 'green' : 'amber'}`}>{c.status}</span>
                <div className="muted" style={{ fontSize: 12 }}>
                  {c.rate}% of AED {c.premiumAmount.toLocaleString()}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}

function BrokerProfilePage() {
  const { broker, logoutBroker } = useBroker();
  const initials = broker.name.trim().charAt(0).toUpperCase() || 'B';

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">BROKER ACCOUNT</div>
          <h1>My profile</h1>
          <p>Your Inshift partner credentials and commission tier.</p>
        </div>
      </div>

      <div className="profile-card">
        <div className="avatar">{initials}</div>
        <div className="grow">
          <h2>{broker.name}</h2>
          <p>{broker.email} · {broker.agency}</p>
          <span className="status active">Approved Inshift Broker</span>
        </div>
      </div>

      <div className="panel detail-list">
        <div className="aside-line"><span>Broker ID</span><b>{broker.id}</b></div>
        <div className="aside-line"><span>Agency</span><b>{broker.agency}</b></div>
        <div className="aside-line"><span>Commission Tier</span><b>{Math.round(broker.commissionRate * 100)}%</b></div>
        <div className="aside-line"><span>Monthly GWP Target</span><b>AED {broker.monthlyTarget.toLocaleString()}</b></div>
      </div>

      <button className="logout" onClick={logoutBroker}>
        <LogOut size={17} /> Log out
      </button>
    </>
  );
}

function BrokerShell() {
  const { authed, broker, logoutBroker, toast } = useBroker();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [shareQuote, setShareQuote] = useState<BrokerQuote | null>(null);

  if (!authed) {
    return (
      <>
        <BrokerAuth />
        {toast && (
          <div className="toast">
            <CheckCircle2 size={17} />
            {toast}
          </div>
        )}
      </>
    );
  }

  const nav = [
    ['/home', 'Dashboard', LayoutDashboard],
    ['/quotes/new', 'New Quote', Plus],
    ['/quotes', 'Quotes & Links', FileText],
    ['/clients', 'Client Book', Users],
    ['/renewals', 'Renewals', CalendarClock],
    ['/commissions', 'Commissions', BadgePercent],
  ] as const;

  const isActive = (p: string) =>
    p === '/quotes'
      ? location.pathname === '/quotes'
      : location.pathname === p || location.pathname.startsWith(p + '/');

  const initials = broker.name.trim().charAt(0).toUpperCase() || 'B';

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'show' : ''}`}>
        <div className="side-brand">
          <div className="brand">
            <img src="/assets/inshift-logo.png" alt="Inshift" style={{ height: 36, width: 'auto' }} />
          </div>
          <button className="close-menu" onClick={() => setMenuOpen(false)} aria-label="Close">
            <X />
          </button>
        </div>
        <div className="side-label">BROKER PORTAL</div>
        <nav>
          {nav.map(([path, label, Icon]) => (
            <button
              key={path}
              className={isActive(path) ? 'active' : ''}
              onClick={() => {
                navigate(path);
                setMenuOpen(false);
              }}
            >
              <Icon size={19} />
              {label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="side-user">
            <div className="avatar small-avatar">{initials}</div>
            <div className="grow">
              <b>{broker.name}</b>
              <small>{broker.id}</small>
            </div>
            <button onClick={() => { navigate('/profile'); setMenuOpen(false); }} aria-label="My profile" title="My profile">
              <Users size={17} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <Menu />
          </button>
          <div className="breadcrumbs">
            <img src="/assets/inshift-logo.png" alt="Inshift" style={{ height: 54, width: 'auto', display: 'block' }} />
          </div>
          <div className="top-actions">
            <button className="top-avatar" onClick={() => navigate('/profile')} title="My profile">
              {initials}
            </button>
          </div>
        </header>

        <div className="page-content">
          <Routes>
            <Route path="/home" element={<DashboardPage onShareQuote={setShareQuote} />} />
            <Route path="/quotes/new" element={<QuoteBuilderPage onShareQuote={setShareQuote} />} />
            <Route path="/quotes" element={<QuotesListPage onShareQuote={setShareQuote} />} />
            <Route path="/clients" element={<ClientsPage />} />
            <Route path="/clients/:id" element={<ClientDetailPage />} />
            <Route path="/renewals" element={<RenewalsPage onShareQuote={setShareQuote} />} />
            <Route path="/commissions" element={<CommissionsPage />} />
            <Route path="/profile" element={<BrokerProfilePage />} />
            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
          <footer className="app-footer">
            <span>© 2026 Inshift Brokers. All rights reserved.</span>
            <span>UAE Partner Portal</span>
          </footer>
        </div>
      </main>

      <nav className="mobile-bottom-nav" aria-label="Main navigation">
        <button className={isActive('/home') ? 'active' : ''} onClick={() => navigate('/home')}>
          <LayoutDashboard size={19} />
          <span>Home</span>
        </button>
        <button className={isActive('/quotes/new') ? 'active' : ''} onClick={() => navigate('/quotes/new')}>
          <Plus size={19} />
          <span>Quote</span>
        </button>
        <button className={isActive('/clients') ? 'active' : ''} onClick={() => navigate('/clients')}>
          <Users size={19} />
          <span>Clients</span>
        </button>
        <button className={isActive('/renewals') ? 'active' : ''} onClick={() => navigate('/renewals')}>
          <CalendarClock size={19} />
          <span>Renewals</span>
        </button>
        <button className={isActive('/commissions') ? 'active' : ''} onClick={() => navigate('/commissions')}>
          <Wallet size={19} />
          <span>Payouts</span>
        </button>
      </nav>

      {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} />}
      {shareQuote && <ShareLinkModal quote={shareQuote} onClose={() => setShareQuote(null)} />}
      {toast && (
        <div className="toast">
          <CheckCircle2 size={17} />
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrokerProvider>
      <BrokerShell />
    </BrokerProvider>
  );
}
