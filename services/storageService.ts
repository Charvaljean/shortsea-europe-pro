
import { User, ActivityLog, AdvisoryRequest, MarketRateEntry, Ship, Offer, Message, Shipowner, MarketReport } from "../types";

// CONSTANT STORAGE KEYS - STRIKT MARITIEM PROTOCOL
const USERS_KEY = 'shortsea_users';
const ACTIVITY_KEY = 'shortsea_activity';
const ADVISORIES_KEY = 'shortsea_advisories';
const MARKET_DATA_KEY = 'shortsea_pro_data'; 
const SHIPS_KEY = 'shortsea_ships';
const SHIPOWNERS_KEY = 'shortsea_shipowners';
const OFFERS_KEY = 'shortsea_offers';
const MESSAGES_KEY = 'shortsea_messages';
const BUNKERS_KEY = 'shortsea_bunker_entries';
const QUICK_SCANS_KEY = 'shortsea_quick_scans';
const GUEST_SCANS_PENDING = 'shortsea_pending_scans';
const GUEST_MSGS_PENDING = 'shortsea_pending_msgs';
const GLOBAL_MARKET_REPORT_KEY = 'shortsea_market_report';

const BASELINE_REPORT: MarketReport = {
  lastUpdated: new Date().toLocaleDateString('nl-NL'),
  generalAdvisory: "Market activity is steady across North European corridors. Charterers are advised to monitor vessel availability in the Baltic region.",
  generalAdvisoryEn: "Market activity is steady across North European corridors. Charterers are advised to monitor vessel availability in the Baltic region.",
  generalAdvisoryNl: "Marktactiviteit is stabiel in de Noord-Europese corridors. Charterers wordt geadviseerd om de beschikbaarheid van schepen in de Baltische regio te monitoren.",
  shortseaIndex: 3100,
  shortseaChange: "+0.2%",
  regions: [
    { id: 'baltic', name: 'Baltic Sea', trend: 'stable', iconKey: 'globe', freightIndex: 3150, change: '0%', vesselsAvailable: '14 Coasters Spot', avgFreight: '€24.50', highlights: ['Ice restrictions monitoring active in Kemi.', 'Baltic grain export exposure increasing.'] },
    { id: 'northsea', name: 'North Sea / UKC', trend: 'stable', iconKey: 'globe', freightIndex: 2900, change: '0%', vesselsAvailable: '8 Coasters Spot', avgFreight: '€18.20', highlights: ['Port congestion alerts for major UKC hubs.', 'Steel coil demand validation stable.'] },
    { id: 'med', name: 'Mediterranean Sea', trend: 'firm', iconKey: 'globe', freightIndex: 2750, change: '+1.2%', vesselsAvailable: '6 Coasters Spot', avgFreight: '€21.10', highlights: ['High activity levels in East Med ports.', 'Bunker exposure monitoring for Algeciras.'] },
    { id: 'blacksea', name: 'Black Sea', trend: 'soft', iconKey: 'globe', freightIndex: 3400, change: '-0.5%', vesselsAvailable: '4 Coasters Spot', avgFreight: '€32.00', highlights: ['Risk premiums and insurance validation required.', 'Operational stability monitoring for Constanta.'] }
  ],
  bunkers: [
    { port: 'Rotterdam', price: 585, change: -2 },
    { port: 'Algeciras', price: 615, change: 5 },
    { port: 'Gdynia', price: 630, change: 0 }
  ],
  commodities: [
    { name: 'Wheat', status: 'HIGH', desc: 'Baltic exports peaking, increasing demand for 3000dwt units.' },
    { name: 'Steel Coils', status: 'STABLE', desc: 'UKC imports consistent, no immediate rate fluctuations.' }
  ],
  macroDrivers: [],
  freightHistory: [
    { month: 'Oct', index: 3050 }, { month: 'Nov', index: 3080 }, { month: 'Dec', index: 3100 }
  ],
  portVolumes: [],
  cargoDistribution: [
    { type: 'Bulk', percentage: 45 }, { type: 'Breakbulk', percentage: 25 }, { type: 'Container', percentage: 20 }, { type: 'Project', percentage: 10 }
  ]
};

export const seedDatabase = () => {
  if (!localStorage.getItem(USERS_KEY)) {
    const admin: User = {
      id: 'admin_1', 
      email: 'admin@shortsea.com',
      name: 'Admin HQ', 
      company: 'Shortsea Europe HQ',
      role: 'admin', 
      joinedAt: new Date().toISOString(), 
      emailVerified: true, 
      status: 'active',
      password: 'admin123'
    };
    localStorage.setItem(USERS_KEY, JSON.stringify([admin]));
  }
  if (!localStorage.getItem(MARKET_DATA_KEY)) localStorage.setItem(MARKET_DATA_KEY, JSON.stringify([]));
  if (!localStorage.getItem(SHIPS_KEY)) localStorage.setItem(SHIPS_KEY, JSON.stringify([]));
  if (!localStorage.getItem(SHIPOWNERS_KEY)) localStorage.setItem(SHIPOWNERS_KEY, JSON.stringify([]));
  if (!localStorage.getItem(GLOBAL_MARKET_REPORT_KEY)) {
    localStorage.setItem(GLOBAL_MARKET_REPORT_KEY, JSON.stringify(BASELINE_REPORT));
  }
};

const getData = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

const setData = <T>(key: string, data: T[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const storageService = {
  getUsers: (): User[] => getData(USERS_KEY),
  saveUser: (data: Partial<User>, pass: string): User => {
    const users = getData<User>(USERS_KEY);
    const newUser: User = {
      id: 'u_' + Math.random().toString(36).substr(2, 9),
      email: data.email!,
      name: data.name!,
      company: data.company!,
      role: 'user',
      joinedAt: new Date().toISOString(),
      emailVerified: false,
      verificationCode: Math.floor(100000 + Math.random() * 900000).toString(),
      status: 'active',
      subscriptionPlan: 'free',
      password: pass,
      ...data
    };
    users.push(newUser);
    setData(USERS_KEY, users);
    return newUser;
  },
  loginUser: (email: string, pass: string): { user?: User, error?: string } => {
    const users = getData<User>(USERS_KEY);
    const user = users.find(u => u.email === email);
    if (!user) return { error: 'not_found' };
    if (email === 'admin@shortsea.com' && pass === 'admin123') return { user };
    if (user.password && user.password !== pass) return { error: 'invalid_password' };
    if (!user.emailVerified) return { error: 'unverified' };
    return { user };
  },
  verifyUserEmail: (email: string, code: string): boolean => {
    const users = getData<User>(USERS_KEY);
    const user = users.find(u => u.email === email);
    if (user && user.verificationCode === code) {
      user.emailVerified = true;
      setData(USERS_KEY, users);
      return true;
    }
    return false;
  },
  resendVerificationCode: (email: string): string | null => {
    const users = getData<User>(USERS_KEY);
    const user = users.find(u => u.email === email);
    if (user) {
      user.verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
      setData(USERS_KEY, users);
      return user.verificationCode;
    }
    return null;
  },
  toggleUserStatus: (id: string) => {
    const users = getData<User>(USERS_KEY);
    const user = users.find(u => u.id === id);
    if (user) {
      user.status = user.status === 'suspended' ? 'active' : 'suspended';
      setData(USERS_KEY, users);
    }
  },
  updateUserSubscription: (id: string, plan: 'free' | 'pro' | 'enterprise'): boolean => {
    const users = getData<User>(USERS_KEY);
    const user = users.find(u => u.id === id);
    if (user) {
      user.subscriptionPlan = plan;
      setData(USERS_KEY, users);
      return true;
    }
    return false;
  },
  logActivity: (userId: string, userName: string, action: string, details: string, data?: any) => {
    const logs = getData<ActivityLog>(ACTIVITY_KEY);
    logs.unshift({ id: 'log_' + Date.now(), userId, userName, action, details, timestamp: new Date().toISOString(), data });
    setData(ACTIVITY_KEY, logs.slice(0, 100));
  },
  getUsageCount: (userId?: string): number => {
    const logs = getData<ActivityLog>(ACTIVITY_KEY);
    return logs.filter(l => l.userId === (userId || 'guest') && (l.action === 'QUOTE_CALCULATION' || l.action === 'TOOL_USAGE')).length;
  },
  checkTrialStatus: (user: User) => {
    const joined = new Date(user.joinedAt).getTime();
    const now = Date.now();
    const daysLeft = Math.max(0, 7 - Math.floor((now - joined) / (1000 * 60 * 60 * 24)));
    return { expired: daysLeft <= 0, daysLeft };
  },
  getMarketRates: (): MarketRateEntry[] => getData(MARKET_DATA_KEY),
  addMarketRate: (rate: any) => {
    const rates = getData<MarketRateEntry>(MARKET_DATA_KEY);
    rates.unshift({ id: 'mr_' + Date.now(), ...rate });
    setData(MARKET_DATA_KEY, rates);
  },
  updateMarketRate: (id: string, data: any) => {
    const rates = getData<MarketRateEntry>(MARKET_DATA_KEY);
    const idx = rates.findIndex(r => r.id === id);
    if (idx !== -1) { rates[idx] = { ...rates[idx], ...data }; setData(MARKET_DATA_KEY, rates); }
  },
  deleteMarketRate: (id: string) => setData(MARKET_DATA_KEY, getData<MarketRateEntry>(MARKET_DATA_KEY).filter(r => r.id !== id)),
  restoreMarketRates: (newData: any[]) => setData(MARKET_DATA_KEY, newData),
  getFleet: (): Ship[] => getData(SHIPS_KEY),
  addVessel: (v: any) => {
    const ships = getData<Ship>(SHIPS_KEY);
    ships.push({ id: 'v_' + Date.now(), ...v });
    setData(SHIPS_KEY, ships);
  },
  deleteVessel: (id: string) => setData(SHIPS_KEY, getData<Ship>(SHIPS_KEY).filter(s => s.id !== id)),
  getShipowners: (): Shipowner[] => getData(SHIPOWNERS_KEY),
  deleteShipowner: (id: string) => setData(SHIPOWNERS_KEY, getData<Shipowner>(SHIPOWNERS_KEY).filter(s => s.id !== id)),
  getOffers: (): Offer[] => getData(OFFERS_KEY),
  createOffer: (data: any) => {
    const offers = getData<Offer>(OFFERS_KEY);
    offers.unshift({ id: 'off_' + Date.now(), status: 'OPEN', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), correspondence: [], ...data });
    setData(OFFERS_KEY, offers);
  },
  addOfferMessage: (offerId: string, msg: any) => {
    const offers = getData<Offer>(OFFERS_KEY);
    const off = offers.find(o => o.id === offerId);
    if (off) { off.correspondence.push(msg); off.updatedAt = new Date().toISOString(); setData(OFFERS_KEY, offers); }
  },
  getAdvisories: (): AdvisoryRequest[] => getData(ADVISORIES_KEY),
  saveAdvisory: (req: AdvisoryRequest) => {
    const advs = getData<AdvisoryRequest>(ADVISORIES_KEY);
    advs.unshift(req);
    setData(ADVISORIES_KEY, advs);
  },
  updateAdvisory: (id: string, text: string) => {
    const advs = getData<AdvisoryRequest>(ADVISORIES_KEY);
    const adv = advs.find(a => a.id === id);
    if (adv) { adv.finalAdvice = text; adv.status = 'RELEASED'; setData(ADVISORIES_KEY, advs); }
  },
  updateAdvisoryDraft: (id: string, proAiDraft: string) => {
    const advs = getData<AdvisoryRequest>(ADVISORIES_KEY);
    const adv = advs.find(a => a.id === id);
    if (adv) { adv.proAiDraft = proAiDraft; setData(ADVISORIES_KEY, advs); }
  },
  deleteAdvisory: (id: string) => setData(ADVISORIES_KEY, getData<AdvisoryRequest>(ADVISORIES_KEY).filter(a => a.id !== id)),
  getQuickScans: (): any[] => getData(QUICK_SCANS_KEY),
  saveQuickScan: (scan: any) => {
    const scans = getData<any>(QUICK_SCANS_KEY);
    const newScan = { id: 'qs_' + Date.now(), timestamp: new Date().toISOString(), ...scan };
    scans.unshift(newScan);
    setData(QUICK_SCANS_KEY, scans);
    if (scan.userId === 'guest') {
        const pending = JSON.parse(localStorage.getItem(GUEST_SCANS_PENDING) || '[]');
        pending.push(newScan.id);
        localStorage.setItem(GUEST_SCANS_PENDING, JSON.stringify(pending));
    }
  },
  deleteQuickScan: (id: string) => setData(QUICK_SCANS_KEY, getData<any>(QUICK_SCANS_KEY).filter(s => s.id !== id)),
  getMessages: (): Message[] => getData(MESSAGES_KEY),
  sendMessage: (fromAdmin: boolean, userId: string, content: string, options: any = {}) => {
    const msgs = getData<Message>(MESSAGES_KEY);
    const newMsg = { id: 'msg_' + Date.now(), fromAdmin, userId, content, timestamp: new Date().toISOString(), read: false, ...options };
    msgs.unshift(newMsg);
    setData(MESSAGES_KEY, msgs);
    if (userId === 'guest') {
        const pending = JSON.parse(localStorage.getItem(GUEST_MSGS_PENDING) || '[]');
        pending.push(newMsg.id);
        localStorage.setItem(GUEST_MSGS_PENDING, JSON.stringify(pending));
    }
  },
  deleteMessage: (id: string) => setData(MESSAGES_KEY, getData<Message>(MESSAGES_KEY).filter(m => m.id !== id)),
  getBunkerEntries: (): any[] => {
    const data = getData<any>(BUNKERS_KEY);
    return data.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },
  saveBunkerEntry: (entry: any) => {
    const entries = getData<any>(BUNKERS_KEY);
    if (entry.id) {
      const idx = entries.findIndex((e: any) => e.id === entry.id);
      if (idx !== -1) entries[idx] = entry;
    } else {
      entries.unshift({ id: 'be_' + Date.now(), createdAt: new Date().toISOString(), ...entry });
    }
    setData(BUNKERS_KEY, entries);
  },
  deleteBunkerEntry: (id: string) => setData(BUNKERS_KEY, getData<any>(BUNKERS_KEY).filter((e: any) => e.id !== id)),
  getGlobalMarketReport: (): MarketReport | null => {
      try {
          const stored = localStorage.getItem(GLOBAL_MARKET_REPORT_KEY);
          if (!stored) return null;
          const report = JSON.parse(stored);
          if (report && Array.isArray(report.regions)) return report;
          return null;
      } catch (e) { return null; }
  },
  saveGlobalMarketReport: (report: MarketReport) => {
      localStorage.setItem(GLOBAL_MARKET_REPORT_KEY, JSON.stringify(report));
  },
  claimGuestData: (userId: string, userName: string, userCompany: string) => {
    const scanIds = JSON.parse(localStorage.getItem(GUEST_SCANS_PENDING) || '[]');
    const msgIds = JSON.parse(localStorage.getItem(GUEST_MSGS_PENDING) || '[]');
    if (scanIds.length > 0) {
        const scans = getData<any>(QUICK_SCANS_KEY);
        let updated = false;
        scans.forEach((s: any) => { if (scanIds.includes(s.id)) { s.userId = userId; s.userName = userName; s.userCompany = userCompany; updated = true; } });
        if (updated) setData(QUICK_SCANS_KEY, scans);
        localStorage.removeItem(GUEST_SCANS_PENDING);
    }
    if (msgIds.length > 0) {
        const msgs = getData<Message>(MESSAGES_KEY);
        let updated = false;
        msgs.forEach((m: any) => { if (msgIds.includes(m.id)) { m.userId = userId; updated = true; } });
        if (updated) setData(MESSAGES_KEY, msgs);
        localStorage.removeItem(GUEST_MSGS_PENDING);
    }
  }
};
