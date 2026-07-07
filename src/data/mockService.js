/**
 * Mock data service
 * -----------------
 * A drop-in stand-in for a real analytics API. Every function returns a Promise
 * and simulates network latency, so swapping in `fetch()` later is a one-line
 * change per method — the component layer never assumes the data is local.
 *
 * The dataset is generated deterministically from a fixed seed, so charts and
 * tables look identical on every reload and every machine (handy for demos,
 * screenshots and snapshot tests).
 *
 * To go live, implement the same signatures against your backend, e.g.:
 *
 *   export async function getUsers(params) {
 *     const res = await fetch(`/api/users?${new URLSearchParams(params)}`);
 *     if (!res.ok) throw new Error(`Users request failed: ${res.status}`);
 *     return res.json();
 *   }
 */

const LATENCY_MS = 260;

/* ---- Deterministic PRNG (mulberry32) ---- */
function createRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function randInt(rng, min, max) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

/* ---- Reference lists ---- */
const FIRST_NAMES = [
  'Ada', 'Grace', 'Alan', 'Katherine', 'Linus', 'Radia', 'Margaret', 'Dennis',
  'Barbara', 'Tim', 'Hedy', 'Guido', 'Anita', 'Ken', 'Shafi', 'Vint', 'Sophie',
  'Marcus', 'Priya', 'Diego', 'Yuki', 'Amara', 'Noah', 'Lena', 'Omar', 'Freya',
  'Mateo', 'Ingrid', 'Ravi', 'Chloe', 'Tomas', 'Nadia',
];
const LAST_NAMES = [
  'Lovelace', 'Hopper', 'Turing', 'Johnson', 'Torvalds', 'Perlman', 'Hamilton',
  'Ritchie', 'Liskov', 'Berners-Lee', 'Lamarr', 'Rossum', 'Borg', 'Thompson',
  'Goldwasser', 'Cerf', 'Nakamura', 'Okafor', 'Silva', 'Andersen', 'Costa',
  'Haddad', 'Novak', 'Fischer', 'Moreau', 'Reyes', 'Bianchi', 'Larsson',
];
const PLANS = ['Free', 'Pro', 'Business', 'Enterprise'];
const STATUSES = ['active', 'invited', 'suspended'];
const COUNTRIES = [
  { code: 'US', name: 'United States' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'DE', name: 'Germany' },
  { code: 'IN', name: 'India' },
  { code: 'BR', name: 'Brazil' },
  { code: 'JP', name: 'Japan' },
  { code: 'CA', name: 'Canada' },
  { code: 'AU', name: 'Australia' },
];

/* ---- Cached, lazily-built dataset ---- */
let _users = null;

function buildUsers(count = 176) {
  const rng = createRng(0x51ed5eed);
  const usedNames = new Set();
  const users = [];
  const now = Date.parse('2026-07-01T00:00:00Z');

  for (let i = 0; i < count; i += 1) {
    let first;
    let last;
    let name;
    // Avoid duplicate display names for a cleaner table.
    do {
      first = pick(rng, FIRST_NAMES);
      last = pick(rng, LAST_NAMES);
      name = `${first} ${last}`;
    } while (usedNames.has(name) && usedNames.size < FIRST_NAMES.length * LAST_NAMES.length);
    usedNames.add(name);

    const country = pick(rng, COUNTRIES);
    const plan = weightedPlan(rng);
    const status = weightedStatus(rng);
    const joinedDaysAgo = randInt(rng, 1, 720);
    const lastActiveDaysAgo = status === 'active' ? randInt(rng, 0, 20) : randInt(rng, 10, 180);

    users.push({
      id: `usr_${(1000 + i).toString(36)}`,
      name,
      email: `${first}.${last}`
        .toLowerCase()
        .replace(/[^a-z.]/g, '') + `@example.com`,
      plan,
      status,
      country: country.name,
      countryCode: country.code,
      mrr: plan === 'Free' ? 0 : planPrice(plan) * randInt(rng, 1, 6),
      sessions: randInt(rng, 3, 480),
      joinedAt: new Date(now - joinedDaysAgo * 86400000).toISOString(),
      lastActiveAt: new Date(now - lastActiveDaysAgo * 86400000).toISOString(),
    });
  }
  return users;
}

function weightedPlan(rng) {
  const r = rng();
  if (r < 0.46) return 'Free';
  if (r < 0.76) return 'Pro';
  if (r < 0.93) return 'Business';
  return 'Enterprise';
}

function weightedStatus(rng) {
  const r = rng();
  if (r < 0.78) return 'active';
  if (r < 0.93) return 'invited';
  return 'suspended';
}

function planPrice(plan) {
  return { Free: 0, Pro: 29, Business: 99, Enterprise: 499 }[plan] ?? 0;
}

function allUsers() {
  if (!_users) _users = buildUsers();
  return _users;
}

function delay(value, ms = LATENCY_MS) {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

/* ---- Public API ---- */

/**
 * Headline KPIs for the current period, with period-over-period deltas
 * (expressed as ratios, e.g. 0.124 = +12.4%).
 * @returns {Promise<Array<{id:string,label:string,value:number,delta:number,format:string,series:number[]}>>}
 */
export function getKpis() {
  const users = allUsers();
  const rng = createRng(0xa17c0de);
  const activeUsers = users.filter((u) => u.status === 'active').length;
  const mrr = users.reduce((sum, u) => sum + u.mrr, 0);

  const spark = (base, volatility) =>
    Array.from({ length: 12 }, (_, i) => {
      const trend = base * (0.82 + (i / 11) * 0.3);
      return Math.round(trend * (1 + (rng() - 0.5) * volatility));
    });

  return delay([
    {
      id: 'revenue',
      label: 'Monthly recurring revenue',
      value: mrr,
      delta: 0.124,
      format: 'currency',
      series: spark(mrr / 12, 0.12),
    },
    {
      id: 'users',
      label: 'Active users',
      value: activeUsers,
      delta: 0.083,
      format: 'number',
      series: spark(activeUsers / 12, 0.16),
    },
    {
      id: 'conversion',
      label: 'Trial conversion',
      value: 0.412,
      delta: 0.021,
      format: 'percent',
      series: spark(40, 0.08),
    },
    {
      id: 'churn',
      label: 'Monthly churn',
      value: 0.027,
      delta: -0.006,
      format: 'percent',
      series: spark(3, 0.2),
    },
  ]);
}

/**
 * 12-month revenue vs. expenses time series.
 * @returns {Promise<Array<{month:string,revenue:number,expenses:number}>>}
 */
export function getRevenueSeries() {
  const rng = createRng(0xbeefcafe);
  const months = [
    'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan',
    'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul',
  ];
  let revenue = 68000;
  let expenses = 41000;
  return delay(
    months.map((month) => {
      revenue = Math.round(revenue * (1.02 + rng() * 0.09));
      expenses = Math.round(expenses * (1.01 + rng() * 0.06));
      return { month, revenue, expenses };
    })
  );
}

/**
 * Traffic by acquisition channel for the last 7 days.
 * @returns {Promise<Array<{day:string,organic:number,referral:number,social:number,paid:number}>>}
 */
export function getTrafficSeries() {
  const rng = createRng(0x1337c0de);
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return delay(
    days.map((day, i) => {
      const weekend = i >= 5 ? 0.7 : 1;
      return {
        day,
        organic: Math.round((1800 + rng() * 900) * weekend),
        referral: Math.round((640 + rng() * 380) * weekend),
        social: Math.round((520 + rng() * 460) * weekend),
        paid: Math.round((300 + rng() * 260) * weekend),
      };
    })
  );
}

/**
 * User distribution across subscription plans.
 * @returns {Promise<Array<{name:string,value:number}>>}
 */
export function getPlanBreakdown() {
  const users = allUsers();
  const counts = PLANS.map((plan) => ({
    name: plan,
    value: users.filter((u) => u.plan === plan).length,
  }));
  return delay(counts);
}

/**
 * The full users collection (unpaged). The <DataTable /> handles search / sort /
 * pagination client-side; a real API would accept those as query params and
 * return a paged envelope instead.
 * @returns {Promise<Array<object>>}
 */
export function getUsers() {
  return delay(allUsers().map((u) => ({ ...u })));
}

/** Column metadata describing the users table. */
export const USER_COLUMNS = [
  { key: 'name', label: 'User', sortable: true, searchable: true, type: 'user' },
  { key: 'plan', label: 'Plan', sortable: true, searchable: true, type: 'badge' },
  { key: 'status', label: 'Status', sortable: true, searchable: true, type: 'status' },
  { key: 'country', label: 'Country', sortable: true, searchable: true, type: 'text' },
  { key: 'mrr', label: 'MRR', sortable: true, searchable: false, type: 'currency', align: 'right' },
  { key: 'sessions', label: 'Sessions', sortable: true, searchable: false, type: 'number', align: 'right' },
  { key: 'lastActiveAt', label: 'Last active', sortable: true, searchable: false, type: 'relative', align: 'right' },
];

export const PLANS_LIST = PLANS;
export const STATUS_LIST = STATUSES;
