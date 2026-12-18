import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import { useStore } from '../context/Store.jsx';

/* ------------------------------------------------------------------ */
/*  Images de secours (fallback) si le produit n'a pas d'image        */
/* ------------------------------------------------------------------ */
const PRODUCT_FALLBACKS = {
  visage: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80',
  maquillage: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=600&q=80',
  parfum: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80',
  cheveux: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80',
  corps: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=600&q=80',
  ongles: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=600&q=80',
  solaire: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
  default: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=600&q=80',
};

/* Détecte le type de produit à partir du nom/catégorie */
function detectVisualKey(product) {
  const text = (
    (product.name || '') +
    ' ' +
    (typeof product.category === 'object'
      ? product.category?.name || ''
      : '') +
    ' ' +
    (product.brand || '')
  ).toLowerCase();

  if (text.includes('visage') || text.includes('face') || text.includes('sérum') || text.includes('serum') || text.includes('crème') || text.includes('creme') || text.includes('nettoyant'))
    return 'visage';
  if (text.includes('maquill') || text.includes('rouge') || text.includes('fond') || text.includes('mascara') || text.includes('lèvre') || text.includes('levre') || text.includes('eye'))
    return 'maquillage';
  if (text.includes('parfum') || text.includes('fragrance') || text.includes('senteur'))
    return 'parfum';
  if (text.includes('cheveu') || text.includes('shampoo') || text.includes('capillaire') || text.includes('hair'))
    return 'cheveux';
  if (text.includes('corps') || text.includes('bain') || text.includes('douche') || text.includes('gel') || text.includes('lait'))
    return 'corps';
  if (text.includes('ongle') || text.includes('vernis') || text.includes('nail'))
    return 'ongles';
  if (text.includes('solaire') || text.includes('sun') || text.includes('uv') || text.includes('spf'))
    return 'solaire';
  return 'default';
}

/* ------------------------------------------------------------------ */
/*  Icônes                                                            */
/* ------------------------------------------------------------------ */
const Icon = {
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
  Heart: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  ),
  Cart: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  ),
  Drop: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2.5C8 8 5 12 5 15.5a7 7 0 0014 0c0-3.5-3-7.5-7-13z" />
    </svg>
  ),
  Flower: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8a4 4 0 100 8 4 4 0 000-8zM12 4v2M12 18v2M4 12h2M18 12h2M6.343 6.343l1.414 1.414M16.243 16.243l1.414 1.414M6.343 17.657l1.414-1.414M16.243 7.757l1.414-1.414" />
    </svg>
  ),
  Check: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  ),
  User: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),
};

/* ------------------------------------------------------------------ */
/*  Styles custom                                                     */
/* ------------------------------------------------------------------ */
function ShopStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Cormorant+Garamond:wght@500;600;700&family=Dancing+Script:wght@600;700&display=swap');

      .shop-display {
        font-family: 'Cormorant Garamond', Georgia, serif;
        font-weight: 600;
        letter-spacing: -0.01em;
      }
      .shop-script {
        font-family: 'Dancing Script', cursive;
        font-weight: 700;
      }

      @keyframes shop-fade-up {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .shop-fade-up {
        animation: shop-fade-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
      }

      @keyframes shop-float {
        0%, 100% { transform: translateY(0) rotate(0deg); }
        50% { transform: translateY(-10px) rotate(2deg); }
      }
      .shop-float { animation: shop-float 5s ease-in-out infinite; }

      @keyframes shop-sparkle {
        0%, 100% { transform: scale(1) rotate(0deg); opacity: 0.8; }
        50% { transform: scale(1.2) rotate(15deg); opacity: 1; }
      }
      .shop-sparkle { animation: shop-sparkle 3s ease-in-out infinite; }

      .shop-heart:hover svg {
        fill: #f472b6;
        transform: scale(1.15);
      }
      .shop-heart svg {
        transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
      }

      .shop-card {
        transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .shop-card:hover {
        transform: translateY(-6px);
        box-shadow: 0 20px 40px -12px rgba(244, 114, 182, 0.35);
      }
      .shop-card:hover .shop-card-image {
        transform: scale(1.06);
      }
      .shop-card-image {
        transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
      }

      .shop-btn-add {
        background: linear-gradient(135deg, #fb7185 0%, #f472b6 50%, #e879f9 100%);
        background-size: 200% 100%;
        transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .shop-btn-add:hover:not(:disabled) {
        background-position: 100% 0;
        transform: translateY(-2px);
        box-shadow: 0 8px 20px -6px rgba(244, 114, 182, 0.6);
      }
      .shop-btn-add:active:not(:disabled) {
        transform: translateY(0);
      }

      .shop-select {
        transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .shop-select:focus {
        box-shadow: 0 0 0 3px rgba(244, 114, 182, 0.15);
        border-color: #f472b6;
      }

      @keyframes shop-shimmer {
        0% { background-position: -200% 0; }
        100% { background-position: 200% 0; }
      }
      .shop-skeleton {
        background: linear-gradient(90deg, #fce7f3 0%, #fbcfe8 50%, #fce7f3 100%);
        background-size: 200% 100%;
        animation: shop-shimmer 1.5s ease-in-out infinite;
      }

      .shop-root ::-webkit-scrollbar { width: 10px; height: 10px; }
      .shop-root ::-webkit-scrollbar-track { background: transparent; }
      .shop-root ::-webkit-scrollbar-thumb {
        background: rgba(244, 114, 182, 0.3);
        border-radius: 10px;
      }
      .shop-root ::-webkit-scrollbar-thumb:hover {
        background: rgba(244, 114, 182, 0.5);
      }
    `}</style>
  );
}

/* ------------------------------------------------------------------ */
/*  Composant Image cosmétique avec fallback intelligent              */
/* ------------------------------------------------------------------ */
function CosmeticImage({ product, className }) {
  const [failed, setFailed] = useState(false);
  const visualKey = detectVisualKey(product);
  const fallback = PRODUCT_FALLBACKS[visualKey] || PRODUCT_FALLBACKS.default;
  const src = product.image || fallback;

  if (!product.image || failed) {
    return (
      <img
        src={fallback}
        alt={product.name}
        loading="lazy"
        className={className}
      />
    );
  }

  return (
    <img
      src={src}
      alt={product.name}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Shop                                                              */
/* ------------------------------------------------------------------ */
export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [cats, setCats] = useState([]);
  const [q, setQ] = useState(searchParams.get('q') || '');                    // ✅ lit ?q=
  const [cat, setCat] = useState(searchParams.get('category') || '');
  const [gender, setGender] = useState(searchParams.get('gender') || '');
  const [favoritesFilter, setFavoritesFilter] = useState(
    searchParams.get('favorites') === '1'                                   // ✅ lit ?favorites=1
  );
  const [loading, setLoading] = useState(true);
  const [sel, setSel] = useState({});
  const [favorites, setFavorites] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem('favorites') || '[]'));
    } catch {
      return new Set();
    }
  });
  const [added, setAdded] = useState(null);
  const { add } = useStore();

  /* ---------- Sync URL → state (si on arrive depuis Home / header / favoris) ---------- */
  useEffect(() => {
    const catFromUrl = searchParams.get('category') || '';
    const genderFromUrl = searchParams.get('gender') || '';
    const qFromUrl = searchParams.get('q') || '';
    const favFromUrl = searchParams.get('favorites') === '1';

    setCat((prev) => (prev !== catFromUrl ? catFromUrl : prev));
    setGender((prev) => (prev !== genderFromUrl ? genderFromUrl : prev));
    setQ((prev) => (prev !== qFromUrl ? qFromUrl : prev));
    setFavoritesFilter(favFromUrl);
  }, [searchParams]);

  /* ---------- Persistance favoris ---------- */
  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify([...favorites]));
  }, [favorites]);

  /* ---------- Catégories ---------- */
  useEffect(() => {
    api.get('/categories').then((r) => setCats(r.data.data ?? []));
  }, []);

  /* ---------- Produits (avec debounce sur q + cat + gender) ---------- */
  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true);
      api
        .get('/products', {
          params: {
            q,
            ...(cat && { category: cat }),
            ...(gender && { gender }),
          },
        })
        .then((r) => setProducts(r.data.data ?? []))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [q, cat, gender]);

  /* ---------- Filtre favoris (côté client) ---------- */
  const displayedProducts = useMemo(() => {
    if (!favoritesFilter) return products;
    return products.filter((p) => favorites.has(p._id));
  }, [products, favoritesFilter, favorites]);

  /* ---------- Changement de catégorie (maj URL aussi) ---------- */
  const handleCatChange = (value) => {
    setCat(value);
    if (value) {
      searchParams.set('category', value);
    } else {
      searchParams.delete('category');
    }
    setSearchParams(searchParams, { replace: true });
  };

  /* ---------- Changement de genre (maj URL aussi) ---------- */
  const handleGenderChange = (value) => {
    setGender(value);
    if (value) {
      searchParams.set('gender', value);
    } else {
      searchParams.delete('gender');
    }
    setSearchParams(searchParams, { replace: true });
  };

  /* ---------- Changement de recherche (maj URL aussi) ---------- */
  const handleQChange = (value) => {
    setQ(value);
    if (value) {
      searchParams.set('q', value);
    } else {
      searchParams.delete('q');
    }
    setSearchParams(searchParams, { replace: true });
  };

  /* ---------- Toggle favori ---------- */
  const toggleFav = (id) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  /* ---------- Ajouter au panier ---------- */
  const handleAdd = (p) => {
    const s = sel[p._id] || {};
    const v = p.variants?.[0] || {};
    add({
      product: p._id,
      name: p.name,
      price: p.price,
      image: p.image,
      size: s.size || v.size,
      color: s.color || v.color,
      qty: 1,
    });
    setAdded(p._id);
    setTimeout(() => setAdded(null), 1500);
  };

  /* ---------- Reset tous les filtres ---------- */
  const resetFilters = () => {
    setQ('');
    setCat('');
    setGender('');
    setFavoritesFilter(false);
    const params = new URLSearchParams();
    setSearchParams(params, { replace: true });
  };

  /* ---------- Compteur de résultats ---------- */
  const countText = useMemo(() => {
    if (loading) return 'Chargement…';
    const count = favoritesFilter ? displayedProducts.length : products.length;
    if (count === 0) return favoritesFilter ? 'Aucun favori' : 'Aucun cosmétique trouvé';
    return `${count} cosmétique${count > 1 ? 's' : ''}`;
  }, [loading, products.length, favoritesFilter, displayedProducts.length]);

  return (
    <div className="shop-root">
      <ShopStyles />

      {/* ============================= HERO ============================= */}
      <section className="relative overflow-hidden bg-gradient-to-br from-rose-100 via-pink-100 to-fuchsia-100">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-20 -left-20 w-96 h-96 rounded-full bg-gradient-to-br from-rose-300/50 to-pink-300/30 blur-3xl" />
          <div className="absolute -bottom-20 -right-20 w-96 h-96 rounded-full bg-gradient-to-br from-fuchsia-300/40 to-purple-300/20 blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-14 sm:py-20">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div className="text-center md:text-left">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/70 backdrop-blur-sm border border-rose-200 text-rose-700 text-xs font-semibold uppercase tracking-wider mb-5">
                <Icon.Sparkle className="w-3.5 h-3.5 shop-sparkle" />
                Nouvelle collection
              </span>

              <h1 className="shop-display text-5xl sm:text-6xl text-rose-900 mb-4 leading-tight">
                Révélez votre
                <br />
                <span className="bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500 bg-clip-text text-transparent">
                  éclat naturel
                </span>
              </h1>

              <p className="shop-script text-2xl text-rose-600 mb-6">
                Des soins pensés avec amour ♥
              </p>

              <p className="text-rose-700/80 text-base max-w-md mx-auto md:mx-0 mb-8 leading-relaxed">
                Découvrez notre gamme de cosmétiques : soins visage, maquillage, parfums et
                soins corps. Des formules douces, des textures sensorielles, des résultats
                visibles.
              </p>

              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                <a
                  href="#produits"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-rose-400 to-fuchsia-500 text-white text-sm font-semibold shadow-lg shadow-rose-300/50 hover:shadow-xl hover:shadow-rose-300/60 hover:scale-105 transition-all duration-200"
                >
                  Découvrir la collection
                </a>
                <a
                  href="#produits"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/80 backdrop-blur-sm border border-rose-200 text-rose-700 text-sm font-semibold hover:bg-white transition-all duration-200"
                >
                  Voir les nouveautés
                </a>
              </div>
            </div>

            <div className="relative hidden md:block">
              <div className="relative w-full max-w-sm mx-auto">
                <div className="aspect-square rounded-full bg-gradient-to-br from-rose-200 via-pink-200 to-fuchsia-200 shadow-2xl shadow-rose-300/40 relative overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="shop-float inline-block text-7xl mb-4">🌸</div>
                      <p className="shop-display text-2xl text-rose-800">AS Beauté</p>
                      <p className="shop-script text-lg text-rose-600">Prenez soin de vous</p>
                    </div>
                  </div>
                  <div className="shop-float absolute top-6 right-8 text-3xl" style={{ animationDelay: '1s' }}>✨</div>
                  <div className="shop-float absolute bottom-12 left-8 text-2xl" style={{ animationDelay: '2s' }}>💧</div>
                  <div className="shop-float absolute top-1/2 right-4 text-2xl" style={{ animationDelay: '3s' }}>🌷</div>
                </div>

                <div className="shop-float absolute -bottom-4 -left-4 bg-white rounded-2xl shadow-xl shadow-rose-300/40 px-5 py-3 border border-rose-100">
                  <div className="flex items-center gap-2">
                    <Icon.Drop className="w-5 h-5 text-rose-500" />
                    <div>
                      <p className="text-xs text-rose-500 font-medium">Sélection soignée</p>
                      <p className="text-sm text-rose-900 font-semibold">Cosmétiques de qualité</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <svg
          className="absolute bottom-0 left-0 w-full h-12 text-rose-50"
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          fill="currentColor"
        >
          <path d="M0,32 C240,0 480,48 720,24 C960,0 1200,48 1440,24 L1440,48 L0,48 Z" />
        </svg>
      </section>

      {/* ============================= CONTENU ============================= */}
      <section id="produits" className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="shop-display text-4xl text-rose-900 mb-1">
                Nos cosmétiques
              </h2>
              <p className="text-rose-600 text-sm">{countText}</p>
            </div>
          </div>

          {/* ✅ Bandeau Favoris actif */}
          {favoritesFilter && (
            <div className="mb-4 flex items-center justify-between bg-rose-50 border border-rose-200 rounded-full px-5 py-2.5">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-rose-700">
                <Icon.Heart className="w-4 h-4" style={{ fill: '#f472b6', color: '#f472b6' }} />
                Vous consultez vos favoris
              </span>
              <button
                onClick={() => {
                  setFavoritesFilter(false);
                  const p = new URLSearchParams(searchParams);
                  p.delete('favorites');
                  setSearchParams(p, { replace: true });
                }}
                className="text-xs font-semibold text-rose-600 hover:text-rose-900 underline"
              >
                Voir tous les produits
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Icon.Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-400 pointer-events-none" />
              <input
                type="search"
                placeholder="Rechercher un cosmétique, une marque, un soin…"
                value={q}
                onChange={(e) => handleQChange(e.target.value)}
                className="shop-select w-full bg-white border border-rose-200 rounded-full pl-11 pr-4 py-3 text-sm text-rose-900 placeholder:text-rose-300 focus:outline-none"
              />
            </div>

            <div className="relative sm:w-56">
              <Icon.Flower className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-400 pointer-events-none" />
              <select
                value={cat}
                onChange={(e) => handleCatChange(e.target.value)}
                className="shop-select w-full appearance-none bg-white border border-rose-200 rounded-full pl-11 pr-10 py-3 text-sm text-rose-900 focus:outline-none cursor-pointer"
              >
                <option value="">Toutes les catégories</option>
                {cats.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <svg
                className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-400 pointer-events-none"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>

            <div className="relative sm:w-48">
              <Icon.User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-400 pointer-events-none" />
              <select
                value={gender}
                onChange={(e) => handleGenderChange(e.target.value)}
                className="shop-select w-full appearance-none bg-white border border-rose-200 rounded-full pl-11 pr-10 py-3 text-sm text-rose-900 focus:outline-none cursor-pointer"
              >
                <option value="">Tous</option>
                <option value="FEMALE">Femme</option>
                <option value="MALE">Homme</option>
                <option value="UNISEX">Mixte</option>
              </select>
              <svg
                className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-400 pointer-events-none"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-3xl overflow-hidden border border-rose-100">
                <div className="aspect-[4/5] shop-skeleton" />
                <div className="p-4 space-y-2">
                  <div className="h-4 shop-skeleton rounded-full w-3/4" />
                  <div className="h-4 shop-skeleton rounded-full w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : displayedProducts.length === 0 ? (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-rose-100 mb-4">
              {favoritesFilter ? (
                <Icon.Heart className="w-8 h-8 text-rose-400" />
              ) : (
                <Icon.Search className="w-8 h-8 text-rose-400" />
              )}
            </div>
            <h3 className="shop-display text-2xl text-rose-900 mb-2">
              {favoritesFilter
                ? 'Aucun favori pour le moment'
                : 'Aucun cosmétique trouvé'}
            </h3>
            <p className="text-rose-600 text-sm mb-6">
              {favoritesFilter
                ? 'Ajoutez des produits à vos favoris en cliquant sur le cœur.'
                : 'Essayez une autre recherche ou changez de catégorie.'}
            </p>
            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-rose-100 text-rose-700 text-sm font-semibold hover:bg-rose-200 transition"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {displayedProducts.map((p, idx) => {
              const s = sel[p._id] || {};
              const v = p.variants?.[0];
              const sizes = [...new Set((p.variants || []).map((x) => x.size))];
              const colors = [...new Set((p.variants || []).map((x) => x.color))];
              const isFav = favorites.has(p._id);
              const isAdded = added === p._id;

              return (
                <article
                  key={p._id}
                  className="shop-card shop-fade-up bg-white rounded-3xl overflow-hidden border border-rose-100 shadow-sm"
                  style={{ animationDelay: `${idx * 40}ms` }}
                >
                  <div className="relative overflow-hidden">
                    <CosmeticImage
                      product={p}
                      className="shop-card-image w-full aspect-[4/5] object-cover bg-rose-50"
                    />

                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-rose-700 text-[10px] font-semibold uppercase tracking-wider shadow-sm">
                      <Icon.Sparkle className="w-3 h-3" />
                      {p.gender === 'FEMALE' ? 'Femme' : p.gender === 'MALE' ? 'Homme' : p.gender === 'UNISEX' ? 'Mixte' : 'Soin'}
                    </span>

                    <button
                      onClick={() => toggleFav(p._id)}
                      className="shop-heart absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm border border-rose-100 flex items-center justify-center text-rose-400 hover:text-rose-600 transition shadow-sm"
                      aria-label="Ajouter aux favoris"
                    >
                      <Icon.Heart
                        className="w-4 h-4"
                        style={isFav ? { fill: '#f472b6', color: '#f472b6' } : undefined}
                      />
                    </button>
                  </div>

                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="shop-display text-lg text-rose-900 leading-tight line-clamp-1">
                        {p.name}
                      </h3>
                      <p className="shop-display text-xl font-semibold text-rose-600 mt-1">
                        {Number(p.price).toLocaleString('fr-FR', {
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 2,
                        })}{' '}
                        <span className="text-sm">DT</span>
                      </p>
                    </div>

                    {p.variants && p.variants.length > 0 && (
                      <div className="flex gap-2">
                        {colors.length > 0 && (
                          <select
                            value={s.color ?? v?.color ?? ''}
                            onChange={(e) =>
                              setSel({ ...sel, [p._id]: { ...s, color: e.target.value } })
                            }
                            className="shop-select flex-1 min-w-0 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5 text-xs text-rose-800 focus:outline-none cursor-pointer"
                          >
                            {colors.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        )}
                        {sizes.length > 0 && (
                          <select
                            value={s.size ?? v?.size ?? ''}
                            onChange={(e) =>
                              setSel({ ...sel, [p._id]: { ...s, size: e.target.value } })
                            }
                            className="shop-select flex-1 min-w-0 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5 text-xs text-rose-800 focus:outline-none cursor-pointer"
                          >
                            {sizes.map((x) => (
                              <option key={x} value={x}>
                                {x}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    )}

                    <button
                      onClick={() => handleAdd(p)}
                      disabled={isAdded}
                      className={`shop-btn-add w-full rounded-full py-2.5 text-sm font-semibold text-white flex items-center justify-center gap-2 transition-all ${
                        isAdded ? 'from-emerald-400 to-emerald-500' : ''
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Icon.Check className="w-4 h-4" />
                          Ajouté !
                        </>
                      ) : (
                        <>
                          <Icon.Cart className="w-4 h-4" />
                          Ajouter au panier
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}