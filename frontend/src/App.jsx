import { useState, useEffect, useRef } from 'react';
import { Routes, Route, Link, NavLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from './context/Store.jsx';

import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import Cart from './pages/Cart.jsx';
import Login from './pages/Login.jsx';
import Admin from './pages/Admin.jsx';
import Account from './pages/Account.jsx';
import Orders from './pages/Orders.jsx';
import Categories from './pages/Categories.jsx';
import NotFound from './pages/NotFound.jsx';

/* ------------------------------------------------------------------ */
/*  Configuration de la marque                                        */
/* ------------------------------------------------------------------ */
const BRAND = {
  name: 'AS Beauté',
  short: 'AS',
  tagline: 'Votre boutique de cosmétiques en ligne',
  baseline: 'Éclat, douceur et soin au quotidien',
promo: 'Livraison offerte dès 80 DT • Échantillons gratuits dans chaque commande',
};

/* ------------------------------------------------------------------ */
/*  Icônes                                                            */
/* ------------------------------------------------------------------ */
const Icon = {
  Menu: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  ),
  Close: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  Cart: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  ),
  User: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),
  ChevronDown: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  ),
  Logout: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  ),
  Package: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  ),
  Settings: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  Heart: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  ),
  Search: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
    </svg>
  ),
  Sparkle: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  ),
  Flower: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8a4 4 0 100 8 4 4 0 000-8zM12 4v2M12 18v2M4 12h2M18 12h2M6.343 6.343l1.414 1.414M16.243 16.243l1.414 1.414M6.343 17.657l1.414-1.414M16.243 7.757l1.414-1.414" />
    </svg>
  ),
  Drop: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2.5C8 8 5 12 5 15.5a7 7 0 0014 0c0-3.5-3-7.5-7-13z" />
    </svg>
  ),
};

/* ------------------------------------------------------------------ */
/*  Styles custom                                                     */
/* ------------------------------------------------------------------ */
function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Cormorant+Garamond:wght@500;600;700&family=Dancing+Script:wght@600;700&display=swap');

      .app-root {
        font-family: 'Inter', system-ui, -apple-system, sans-serif;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
      }
      .app-display {
        font-family: 'Cormorant Garamond', Georgia, serif;
        letter-spacing: -0.01em;
        font-weight: 600;
      }
      .app-script {
        font-family: 'Dancing Script', cursive;
        font-weight: 700;
      }

      @keyframes app-gradient-shift {
        0%, 100% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
      }
      .app-logo-gradient {
        background: linear-gradient(135deg, #f472b6, #fb7185, #e879f9, #f472b6);
        background-size: 300% 300%;
        animation: app-gradient-shift 6s ease infinite;
      }

      .app-nav-link { position: relative; }
      .app-nav-link::after {
        content: '';
        position: absolute;
        left: 12px;
        right: 12px;
        bottom: 4px;
        height: 2px;
        background: linear-gradient(90deg, #f472b6, #e879f9);
        border-radius: 2px;
        transform: scaleX(0);
        transform-origin: left;
        transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .app-nav-link:hover::after,
      .app-nav-link[aria-current="page"]::after {
        transform: scaleX(1);
      }

      @keyframes app-menu-in {
        from { opacity: 0; transform: translateY(-8px) scale(0.96); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .app-menu-in { animation: app-menu-in 0.2s cubic-bezier(0.16, 1, 0.3, 1); }

      @keyframes app-drawer-in {
        from { opacity: 0; transform: translateY(-10px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .app-drawer-in { animation: app-drawer-in 0.25s cubic-bezier(0.16, 1, 0.3, 1); }

      @keyframes app-pulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(244, 114, 182, 0.5); }
        50% { box-shadow: 0 0 0 6px rgba(244, 114, 182, 0); }
      }
      .app-badge-pulse { animation: app-pulse 2s ease-in-out infinite; }

      @keyframes app-float {
        0%, 100% { transform: translateY(0) rotate(0deg); }
        50% { transform: translateY(-6px) rotate(8deg); }
      }
      .app-float { animation: app-float 4s ease-in-out infinite; }

      .app-root ::-webkit-scrollbar { width: 10px; height: 10px; }
      .app-root ::-webkit-scrollbar-track { background: transparent; }
      .app-root ::-webkit-scrollbar-thumb {
        background: rgba(244, 114, 182, 0.3);
        border-radius: 10px;
      }
      .app-root ::-webkit-scrollbar-thumb:hover {
        background: rgba(244, 114, 182, 0.5);
      }

      .app-footer-link {
        position: relative;
        display: inline-block;
        transition: color 0.2s;
      }
      .app-footer-link::after {
        content: '';
        position: absolute;
        left: 0;
        bottom: -2px;
        width: 100%;
        height: 1px;
        background: currentColor;
        transform: scaleX(0);
        transform-origin: right;
        transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .app-footer-link:hover::after {
        transform: scaleX(1);
        transform-origin: left;
      }
    `}</style>
  );
}

/* ------------------------------------------------------------------ */
/*  NavItem                                                           */
/* ------------------------------------------------------------------ */
function NavItem({ to, children, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `app-nav-link px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
          isActive ? 'text-rose-900' : 'text-rose-700/70 hover:text-rose-900'
        }`
      }
    >
      {children}
    </NavLink>
  );
}

/* ------------------------------------------------------------------ */
/*  App                                                               */
/* ------------------------------------------------------------------ */
export default function App() {
  const { user, logout, cart } = useStore();
  const isStaff = user && user.role !== 'CUSTOMER';
  const cartCount = cart.reduce((a, b) => a + b.qty, 0);

  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const userMenuRef = useRef(null);
  const searchInputRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onClick = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [searchOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      navigate(`/shop?q=${encodeURIComponent(q)}`);
      setSearchOpen(false);
    }
  };

  return (
    <div className="app-root min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-fuchsia-50 text-rose-950 flex flex-col">
      <GlobalStyles />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:text-rose-900 focus:px-4 focus:py-2 focus:rounded-full focus:shadow-lg"
      >
        Aller au contenu
      </a>

      {/* ============================= BANDEAU ANNONCE ============================= */}
      <div className="relative bg-gradient-to-r from-rose-400 via-pink-400 to-fuchsia-400 text-white text-center text-xs sm:text-sm py-2.5 px-4 overflow-hidden">
        <span className="inline-flex items-center gap-2 font-medium">
          <Icon.Sparkle className="w-4 h-4 app-float" />
          {BRAND.promo}
          <Icon.Sparkle className="w-4 h-4 app-float" style={{ animationDelay: '1s' }} />
        </span>
      </div>

      {/* ============================= HEADER ============================= */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-white/90 backdrop-blur-xl border-b border-rose-200/60 shadow-lg shadow-rose-200/30'
            : 'bg-white/70 backdrop-blur-md border-b border-rose-100'
        }`}
      >
        <div
          className={`max-w-7xl mx-auto px-4 flex items-center gap-4 transition-all duration-300 ${
            scrolled ? 'h-16' : 'h-20'
          }`}
        >
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <span className="app-logo-gradient w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-rose-300/50 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
              {BRAND.short}
            </span>
            <span className="app-display text-3xl text-rose-900 hidden sm:inline">
              {BRAND.name}
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1 ml-8">
            <NavItem to="/" end>Accueil</NavItem>
            <NavItem to="/shop">Cosmétiques</NavItem>
            <NavItem to="/categories">Catégories</NavItem>
            <NavItem to="/orders">Mes commandes</NavItem>
          </nav>

          <div className="flex-1" />

          <div className="hidden lg:flex items-center gap-1">
            <button
              onClick={() => setSearchOpen(true)}
              className="p-2.5 rounded-full text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-all duration-200"
              aria-label="Rechercher un produit"
            >
              <Icon.Search className="w-5 h-5" />
            </button>

            {/* ✅ Favoris → /shop?favorites=1 */}
            <Link
              to="/shop?favorites=1"
              className="p-2.5 rounded-full text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-all duration-200"
              aria-label="Mes favoris"
              title="Mes favoris"
            >
              <Icon.Heart className="w-5 h-5" />
            </Link>

            <Link
              to="/cart"
              className="relative p-2.5 rounded-full text-rose-600 hover:text-rose-800 hover:bg-rose-50 transition-all duration-200"
              aria-label={`Panier (${cartCount})`}
            >
              <Icon.Cart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="app-badge-pulse absolute -top-0.5 -right-0.5 min-w-[20px] h-[20px] px-1 rounded-full bg-gradient-to-br from-rose-400 to-fuchsia-500 text-white text-[10px] font-bold flex items-center justify-center shadow-lg ring-2 ring-white">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>

            <div className="w-px h-6 bg-rose-200 mx-2" />

            {isStaff && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-full text-fuchsia-700 hover:text-white hover:bg-gradient-to-r hover:from-fuchsia-400 hover:to-rose-400 transition-all duration-200"
              >
                <Icon.Settings className="w-4 h-4" />
                Admin
              </Link>
            )}

            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen((o) => !o)}
                  className="inline-flex items-center gap-2 px-1.5 py-1.5 rounded-full hover:bg-rose-50 transition-all duration-200"
                  aria-expanded={userMenuOpen}
                  aria-haspopup="menu"
                >
                  <span className="w-9 h-9 rounded-full bg-gradient-to-br from-rose-400 to-fuchsia-500 flex items-center justify-center text-white text-sm font-semibold shadow-lg shadow-rose-300/40 ring-2 ring-white">
                    {(user.name || '?').charAt(0).toUpperCase()}
                  </span>
                  <Icon.ChevronDown
                    className={`w-4 h-4 text-rose-500 transition-transform duration-200 ${
                      userMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {userMenuOpen && (
                  <div
                    role="menu"
                    className="app-menu-in absolute right-0 mt-3 w-64 bg-white/95 backdrop-blur-xl border border-rose-200 rounded-3xl shadow-2xl shadow-rose-300/40 overflow-hidden origin-top-right"
                  >
                    <div className="px-4 py-4 border-b border-rose-100 bg-gradient-to-br from-rose-50 to-pink-50">
                      <div className="flex items-center gap-3">
                        <span className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-400 to-fuchsia-500 flex items-center justify-center text-white font-semibold shrink-0 shadow-md">
                          {(user.name || '?').charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-rose-900 truncate">
                            {user.name}
                          </p>
                          <p className="text-xs text-rose-500 truncate">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="py-1.5">
                      <Link
                        to="/account"
                        role="menuitem"
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-rose-800 hover:text-rose-900 hover:bg-rose-50 transition-all duration-150"
                      >
                        <Icon.User className="w-4 h-4 text-rose-400" />
                        Mon profil
                      </Link>
                      <Link
                        to="/orders"
                        role="menuitem"
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-rose-800 hover:text-rose-900 hover:bg-rose-50 transition-all duration-150"
                      >
                        <Icon.Package className="w-4 h-4 text-rose-400" />
                        Mes commandes
                      </Link>
                      {/* ✅ Favoris → /shop?favorites=1 */}
                      <Link
                        to="/shop?favorites=1"
                        role="menuitem"
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-rose-800 hover:text-rose-900 hover:bg-rose-50 transition-all duration-150"
                      >
                        <Icon.Heart className="w-4 h-4 text-rose-400" />
                        Mes favoris
                      </Link>
                      {isStaff && (
                        <Link
                          to="/admin"
                          role="menuitem"
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-fuchsia-700 hover:bg-fuchsia-50 transition-all duration-150"
                        >
                          <Icon.Settings className="w-4 h-4" />
                          Administration
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-rose-100 py-1.5">
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          logout();
                        }}
                        role="menuitem"
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:text-red-600 hover:bg-red-50 transition-all duration-150"
                      >
                        <Icon.Logout className="w-4 h-4" />
                        Déconnexion
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold rounded-full bg-gradient-to-r from-rose-400 to-fuchsia-500 text-white hover:shadow-lg hover:shadow-rose-300/50 hover:scale-105 transition-all duration-200 ml-1"
              >
                <Icon.User className="w-4 h-4" />
                Connexion
              </Link>
            )}
          </div>

          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden p-2.5 rounded-full text-rose-700 hover:bg-rose-100 transition-all duration-200"
            aria-label="Menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <Icon.Close className="w-5 h-5" />
            ) : (
              <Icon.Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* ============================= PANNEAU RECHERCHE ============================= */}
        {searchOpen && (
          <div className="app-drawer-in border-t border-rose-100 bg-white/95 backdrop-blur-xl">
            <div className="max-w-3xl mx-auto px-4 py-4">
              <form onSubmit={handleSearchSubmit} className="flex gap-2">
                <div className="relative flex-1">
                  <Icon.Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-400 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Rechercher un cosmétique, une marque…"
                    className="w-full bg-white border border-rose-200 rounded-full pl-11 pr-4 py-3 text-sm text-rose-900 placeholder:text-rose-300 focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-full bg-gradient-to-r from-rose-400 to-fuchsia-500 text-white text-sm font-semibold shadow-lg shadow-rose-300/40 hover:shadow-xl transition"
                >
                  Rechercher
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className="p-3 rounded-full text-rose-500 hover:bg-rose-50 transition"
                  aria-label="Fermer la recherche"
                >
                  <Icon.Close className="w-5 h-5" />
                </button>
              </form>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="text-xs text-rose-500 font-medium mr-1">Suggestions :</span>
                {['Sérum', 'Crème', 'Parfum', 'Maquillage', 'Shampooing', 'Solaire'].map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setSearchQuery(s);
                      navigate(`/shop?q=${encodeURIComponent(s)}`);
                      setSearchOpen(false);
                    }}
                    className="px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-xs text-rose-700 hover:bg-rose-100 transition"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================= MOBILE DRAWER ============================= */}
        {mobileOpen && (
          <div className="app-drawer-in lg:hidden border-t border-rose-100 bg-white/95 backdrop-blur-xl overflow-hidden">
            <nav className="px-4 py-4 space-y-1">
              {user && (
                <div className="flex items-center gap-3 px-3 py-3 mb-2 bg-gradient-to-r from-rose-50 to-pink-50 rounded-2xl">
                  <span className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-400 to-fuchsia-500 flex items-center justify-center text-white font-semibold shrink-0">
                    {(user.name || '?').charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-rose-900 truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-rose-500 truncate">{user.email}</p>
                  </div>
                </div>
              )}

              {/* ✅ Recherche mobile — ferme le drawer après soumission */}
              <form
                onSubmit={(e) => {
                  handleSearchSubmit(e);
                  setMobileOpen(false);
                }}
                className="mb-3"
              >
                <div className="relative">
                  <Icon.Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-400 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Rechercher…"
                    className="w-full bg-white border border-rose-200 rounded-full pl-11 pr-4 py-2.5 text-sm text-rose-900 placeholder:text-rose-300 focus:outline-none focus:border-rose-400"
                  />
                </div>
              </form>

              <NavItem to="/" end>Accueil</NavItem>
              <NavItem to="/shop">Cosmétiques</NavItem>
              <NavItem to="/categories">Catégories</NavItem>
              <NavItem to="/orders">Mes commandes</NavItem>
              <NavItem to="/shop?favorites=1">Mes favoris</NavItem>
              <NavItem to="/cart">
                Panier {cartCount > 0 && `(${cartCount})`}
              </NavItem>
              {isStaff && <NavItem to="/admin">Administration</NavItem>}

              <div className="pt-3 mt-3 border-t border-rose-100 space-y-1">
                {user ? (
                  <>
                    <Link
                      to="/account"
                      className="block px-3 py-2.5 rounded-full text-sm text-rose-800 hover:bg-rose-50 transition"
                    >
                      Mon profil
                    </Link>
                    <button
                      onClick={() => {
                        setMobileOpen(false);
                        logout();
                      }}
                      className="w-full text-left px-3 py-2.5 rounded-full text-sm text-red-500 hover:bg-red-50 transition"
                    >
                      Déconnexion
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    className="block px-3 py-3 rounded-full text-center text-sm font-semibold bg-gradient-to-r from-rose-400 to-fuchsia-500 text-white shadow-lg shadow-rose-300/40"
                  >
                    Connexion
                  </Link>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* ============================= CONTENU ============================= */}
      <main id="main" className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/orders"
            element={user ? <Orders /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/account"
            element={user ? <Account /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/admin/*"
            element={isStaff ? <Admin /> : <Navigate to="/login" replace />}
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {/* ============================= FOOTER ============================= */}
      <footer className="relative bg-gradient-to-br from-rose-100 via-pink-100 to-fuchsia-100 text-rose-800 overflow-hidden mt-16">
        <svg
          className="absolute top-0 left-0 w-full h-12 text-rose-50"
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          fill="currentColor"
        >
          <path d="M0,32 C240,0 480,48 720,24 C960,0 1200,48 1440,24 L1440,0 L0,0 Z" />
        </svg>

        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gradient-to-b from-rose-300/40 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 pt-20 pb-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 text-sm">
            <div className="col-span-2 md:col-span-1">
              <Link to="/" className="flex items-center gap-2.5 mb-4 group">
                <span className="app-logo-gradient w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-rose-300/50">
                  {BRAND.short}
                </span>
                <span className="app-display text-2xl text-rose-900">
                  {BRAND.name}
                </span>
              </Link>
              <p className="text-rose-700/70 leading-relaxed mb-4">
                {BRAND.tagline}. {BRAND.baseline}.
              </p>
              <div className="flex items-center gap-2">
                {['Instagram', 'Facebook', 'TikTok'].map((name) => (
                  <a
                    key={name}
                    href="#"
                    aria-label={name}
                    className="w-9 h-9 rounded-full bg-white/70 hover:bg-white border border-rose-200 flex items-center justify-center text-rose-600 hover:text-rose-900 hover:scale-110 transition-all duration-200"
                  >
                    <span className="text-xs font-semibold">{name.charAt(0)}</span>
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-rose-900 font-semibold mb-4 text-xs uppercase tracking-widest flex items-center gap-1.5">
                <Icon.Flower className="w-3.5 h-3.5 text-rose-400" />
                Boutique
              </h3>
              <ul className="space-y-3">
                <li><Link to="/shop" className="app-footer-link hover:text-rose-900">Tous les cosmétiques</Link></li>
                <li><Link to="/categories" className="app-footer-link hover:text-rose-900">Catégories</Link></li>
                <li><Link to="/cart" className="app-footer-link hover:text-rose-900">Panier</Link></li>
                <li><Link to="/shop?favorites=1" className="app-footer-link hover:text-rose-900">Mes favoris</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-rose-900 font-semibold mb-4 text-xs uppercase tracking-widest flex items-center gap-1.5">
                <Icon.Drop className="w-3.5 h-3.5 text-rose-400" />
                Nos univers
              </h3>
              <ul className="space-y-3">
                <li><Link to="/categories" className="app-footer-link hover:text-rose-900">Soins visage</Link></li>
                <li><Link to="/categories" className="app-footer-link hover:text-rose-900">Maquillage</Link></li>
                <li><Link to="/categories" className="app-footer-link hover:text-rose-900">Parfums</Link></li>
                <li><Link to="/categories" className="app-footer-link hover:text-rose-900">Corps & bain</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-rose-900 font-semibold mb-4 text-xs uppercase tracking-widest flex items-center gap-1.5">
                <Icon.Heart className="w-3.5 h-3.5 text-rose-400" />
                Aide
              </h3>
              <ul className="space-y-3">
                <li><a href="/contact" className="app-footer-link hover:text-rose-900">Contact</a></li>
                <li><a href="/terms" className="app-footer-link hover:text-rose-900">Conditions</a></li>
                <li><a href="/privacy" className="app-footer-link hover:text-rose-900">Confidentialité</a></li>
                <li><a href="/faq" className="app-footer-link hover:text-rose-900">FAQ</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-rose-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-rose-600/70">
            <p className="app-script text-lg text-rose-700">
              Avec amour, {BRAND.name} ♥
            </p>
            <div className="flex items-center gap-4">
              <span>Paiement sécurisé</span>
              <span className="w-1 h-1 rounded-full bg-rose-300" />
              <span>Échantillons offerts</span>
              <span className="w-1 h-1 rounded-full bg-rose-300" />
              <span>Support 7j/7</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}