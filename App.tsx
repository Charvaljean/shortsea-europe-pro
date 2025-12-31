import React, { useState, createContext, useContext, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';

import { Ship, Menu, X, Globe, UserCircle, ChevronDown, MapPin, Phone, Mail } from 'lucide-react';

import { NAV_ITEMS, TRANSLATIONS } from './constants';
import { Language } from './types';

import { AuthProvider, useAuth } from './context/AuthContext';

import Home from './pages/Home';
import Services from './pages/Services';
import MarketInsights from './pages/MarketInsights';
import HowItWorks from './pages/HowItWorks';
import Contact from './pages/Contact';
import RequestOffer from './pages/RequestOffer';
import Pricing from './pages/Pricing';
import About from './pages/About';
import Tools from './pages/Tools';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import CookieSettings from './pages/CookieSettings';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import EUCompliance from './pages/EUCompliance';

import ProtectedRoute from './components/ProtectedRoute';
import ProRoute from './components/ProRoute';


// ---------------- LANGUAGE CONTEXT ----------------

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof TRANSLATIONS['en'];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
};


// ---------------- SCROLL TO TOP ----------------

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};


// ---------------- HEADER ----------------

const Header: React.FC<{ mobileMenuOpen: boolean, setMobileMenuOpen: (v: boolean) => void }> = ({ mobileMenuOpen, setMobileMenuOpen }) => {
  const { language, setLanguage, t } = useLanguage();
  const { user, isAuthenticated, logout, isAdmin } = useAuth();
  const location = useLocation();
  const [servicesOpen, setServicesOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md shadow-sm border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">

          {/* LOGO */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="p-2 bg-blue-600 rounded-lg text-white transition-transform hover:scale-105">
              <Ship size={24} />
            </div>
            <div className="font-semibold text-lg tracking-wide text-slate-800 uppercase">
              SHORTSEA <span className="text-blue-600">EUROPE</span>
            </div>
          </Link>

          {/* DESKTOP NAV */}
          <nav className="hidden md:flex space-x-8">
            <Link to="/" className={`text-sm font-semibold uppercase tracking-widest ${location.pathname === '/' ? 'text-blue-600' : 'text-slate-500'}`}>Home</Link>

            <div className="relative group" onMouseEnter={() => setServicesOpen(true)} onMouseLeave={() => setServicesOpen(false)}>
              <button className={`flex items-center gap-1 text-sm font-semibold uppercase tracking-widest border-none bg-transparent cursor-pointer ${location.pathname === '/services' ? 'text-blue-600' : 'text-slate-500'}`}>
                {t.footerServices} <ChevronDown size={14}/>
              </button>

              {servicesOpen && (
                <div className="absolute top-full left-0 w-64 bg-white shadow-2xl rounded-xl border border-gray-100 py-2 animate-fade-in">
                  <Link to="/services" className="block px-4 py-3 text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-blue-600">{t.service1Title}</Link>
                  <Link to="/services" className="block px-4 py-3 text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-blue-600">{t.service2Title}</Link>
                  <Link to="/services" className="block px-4 py-3 text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-blue-600">{t.service3Title}</Link>
                  <Link to="/services" className="block px-4 py-3 text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-blue-600">{t.service5Title}</Link>
                </div>
              )}
            </div>

            <Link to="/insights" className={`text-sm font-semibold uppercase tracking-widest ${location.pathname === '/insights' ? 'text-blue-600' : 'text-slate-500'}`}>Chartering Advisory</Link>

            <Link to="/tools" className={`text-sm font-semibold uppercase tracking-widest ${location.pathname === '/tools' ? 'text-blue-600' : 'text-slate-500'}`}>Tools</Link>

            <Link to="/pricing" className={`text-sm font-semibold uppercase tracking-widest ${location.pathname === '/pricing' ? 'text-blue-600' : 'text-slate-500'}`}>Pricing</Link>
          </nav>

          {/* RIGHT SIDE */}
          <div className="hidden md:flex items-center space-x-6">
            <button onClick={() => setLanguage(language === 'en' ? 'nl' : 'en')} className="flex items-center space-x-1 text-[10px] font-bold text-slate-400 bg-transparent border-none cursor-pointer uppercase tracking-tighter">
              <Globe size={14} /><span>{language.toUpperCase()}</span>
            </button>

            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <Link to={isAdmin ? "/admin" : "/dashboard"} className="flex items-center space-x-2 text-slate-700 font-semibold text-xs tracking-tight">
                  <UserCircle size={18} /><span>{user?.full_name}</span>
                </Link>
                <button onClick={logout} className="text-[10px] text-red-400 hover:text-red-600 bg-transparent border-none cursor-pointer font-bold tracking-widest">LOGOUT</button>
              </div>
            ) : (
              <Link to="/login" className="text-sm font-semibold text-slate-700 hover:text-blue-600 tracking-tight">LOGIN</Link>
            )}

            <Link to="/contact" className="px-5 py-2 bg-slate-900 text-white text-[10px] font-bold rounded-full hover:bg-slate-800 transition-all uppercase tracking-widest">
              {t.ctaSecondary}
            </Link>
          </div>

          {/* MOBILE MENU BUTTON */}
          <div className="md:hidden">
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-slate-600 bg-transparent border-none cursor-pointer">
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};


// ---------------- MAIN APP ----------------

const App: React.FC = () => {
  const [language, setLanguage] = useState<Language>('en');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <AuthProvider>
      <LanguageContext.Provider value={{ language, setLanguage, t: TRANSLATIONS[language] }}>
        <HashRouter>
          <ScrollToTop />

          <Header mobileMenuOpen={mobileMenuOpen} setMobileMenuOpen={setMobileMenuOpen} />

          <main className="flex-grow min-h-screen bg-gray-50">
            <Routes>

              {/* PUBLIC ROUTES */}
              <Route path="/" element={<Home />} />
              <Route path="/services" element={<Services />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/about" element={<About />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/cookie-settings" element={<CookieSettings />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms-of-service" element={<TermsOfService />} />
              <Route path="/eu-compliance" element={<EUCompliance />} />

              {/* PROTECTED ROUTES */}
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />

              {/* ADMIN ROUTE */}
              <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />

              {/* PRO ROUTES */}
              <Route path="/insights" element={<ProRoute><MarketInsights /></ProRoute>} />
              <Route path="/tools" element={<ProRoute><Tools /></ProRoute>} />

              {/* OFFER REQUEST */}
              <Route path="/request-offer" element={<ProtectedRoute><RequestOffer /></ProtectedRoute>} />

            </Routes>
          </main>

        </HashRouter>
      </LanguageContext.Provider>
    </AuthProvider>
  );
};

export default App;
