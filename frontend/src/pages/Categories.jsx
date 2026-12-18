import { useEffect, useState, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useStore } from '../context/Store.jsx';
import CategoryCard from '../components/CategoryCard.jsx';
import ProductCard from '../components/ProductCard.jsx';
import BeautyTip from '../components/BeautyTip.jsx';

/* ------------------------------------------------------------------ */
/*  Configuration des univers cosmétiques (mapping par mot-clé)       */
/* ------------------------------------------------------------------ */
const UNIVERSE_CONFIG = {
  visage: {
    icon: 'flower',
    gradient: 'from-rose-400 via-pink-400 to-fuchsia-400',
    emoji: '🌸',
    tagline: 'Le rituel essentiel',
    fallbackDescription: 'Nettoyants, sérums, crèmes et masques pour une peau éclatante de santé.',
    // Image pro : remplacer par ton URL réelle (ex. /images/cat-visage.jpg)
    image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80',
  },
  maquillage: {
    icon: 'brush',
    gradient: 'from-rose-500 via-pink-500 to-fuchsia-500',
    emoji: '💄',
    tagline: 'Exprimez votre style',
    fallbackDescription: 'Teint, yeux, lèvres : des textures haute tenue et des couleurs vibrantes.',
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&q=80',
  },
  parfum: {
    icon: 'sparkle',
    gradient: 'from-fuchsia-400 via-purple-400 to-indigo-400',
    emoji: '✨',
    tagline: 'Votre signature olfactive',
    fallbackDescription: 'Des notes florales, boisées ou gourmandes pour une empreinte unique.',
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=800&q=80',
  },
  corps: {
    icon: 'drop',
    gradient: 'from-rose-300 via-pink-400 to-rose-500',
    emoji: '💧',
    tagline: 'Douceur absolue',
    fallbackDescription: 'Gels douche, laits et gommages pour une peau soyeuse et nourrie.',
    image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800&q=80',
  },
  cheveux: {
    icon: 'hair',
    gradient: 'from-pink-300 via-rose-400 to-fuchsia-400',
    emoji: '💇‍♀️',
    tagline: 'Cheveux sublimés',
    fallbackDescription: 'Shampooings, soins et masques pour des cheveux forts et brillants.',
    image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&q=80',
  },
  solaire: {
    icon: 'sun',
    gradient: 'from-amber-300 via-orange-300 to-rose-400',
    emoji: '☀️',
    tagline: 'Protection UV',
    fallbackDescription: 'Crèmes et laits solaires haute protection pour un bronzage sans risque.',
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80',
  },
  ongles: {
    icon: 'nails',
    gradient: 'from-pink-400 via-rose-400 to-red-400',
    emoji: '💅',
    tagline: 'Beauté des mains',
    fallbackDescription: 'Vernis, soins et accessoires pour des ongles parfaits.',
    image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800&q=80',
  },
  femme: {
    icon: 'flower',
    gradient: 'from-pink-300 via-rose-400 to-fuchsia-400',
    emoji: '🌸',
    tagline: 'Sélection femme',
    fallbackDescription: 'Des soins et fragrances pensés pour elle.',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&q=80',
  },
  homme: {
    icon: 'bottle',
    gradient: 'from-slate-500 via-slate-600 to-slate-700',
    emoji: '🧔',
    tagline: 'Sélection homme',
    fallbackDescription: 'Des soins et fragrances pensés pour lui.',
    image: 'https://images.unsplash.com/photo-1621607512214-68297480165e?w=800&q=80',
  },
  default: {
    icon: 'bottle',
    gradient: 'from-rose-300 via-pink-400 to-fuchsia-400',
    emoji: '🧴',
    tagline: 'À découvrir',
    fallbackDescription: 'Une sélection de cosmétiques à explorer.',
    image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&q=80',
  },
};

/* ------------------------------------------------------------------ */
/*  Filtre : catégories à EXCLURE (non cosmétiques)                   */
/* ------------------------------------------------------------------ */
const EXCLUDED_KEYWORDS = [
  'accessoire', 'vêtement', 'vetement', 'chaussure', 'sac', 'bijou', 'montre',
];

function isCosmeticCategory(category) {
  const n = (category.name || '').toLowerCase();
  return !EXCLUDED_KEYWORDS.some((w) => n.includes(w));
}

/* ------------------------------------------------------------------ */
/*  Détection de l'univers à partir du nom                            */
/* ------------------------------------------------------------------ */
function detectUniverseKey(name = '') {
  const n = name.toLowerCase();
  if (n.includes('visage') || n.includes('face') || n.includes('soin') || n.includes('sérum') || n.includes('serum') || n.includes('crème') || n.includes('creme')) return 'visage';
  if (n.includes('maquill') || n.includes('makeup') || n.includes('rouge') || n.includes('fond') || n.includes('mascara') || n.includes('eye') || n.includes('yeux') || n.includes('lèvre') || n.includes('levre')) return 'maquillage';
  if (n.includes('parfum') || n.includes('fragrance') || n.includes('senteur')) return 'parfum';
  if (n.includes('corps') || n.includes('bain') || n.includes('body') || n.includes('douche') || n.includes('gel') || n.includes('lait')) return 'corps';
  if (n.includes('cheveu') || n.includes('hair') || n.includes('shampoo') || n.includes('capillaire')) return 'cheveux';
  if (n.includes('solaire') || n.includes('sun') || n.includes('uv') || n.includes('spf')) return 'solaire';
  if (n.includes('ongle') || n.includes('nail') || n.includes('vernis')) return 'ongles';
  if (n.includes('femme') || n.includes('woman')) return 'femme';
  if (n.includes('homme') || n.includes('man')) return 'homme';
  return 'default';
}

/* ------------------------------------------------------------------ */
/*  Conseils beauté par type de peau (contenu éditorial, non-produits) */
/* ------------------------------------------------------------------ */
const SKIN_TIPS = [
  {
    skin: 'Peau sèche',
    emoji: '🌵',
    color: 'from-amber-100 to-orange-100',
    border: 'border-amber-200',
    tip: 'Privilégiez les crèmes riches à base de beurre de karité et d’acide hyaluronique. Appliquez sur peau légèrement humide.',
    categories: ['visage', 'corps'],
  },
  {
    skin: 'Peau grasse',
    emoji: '✨',
    color: 'from-emerald-100 to-teal-100',
    border: 'border-emerald-200',
    tip: 'Misez sur des textures gel, des sérums à la niacinamide et des nettoyants doux sans sulfates.',
    categories: ['visage', 'maquillage'],
  },
  {
    skin: 'Peau sensible',
    emoji: '🌸',
    color: 'from-pink-100 to-rose-100',
    border: 'border-pink-200',
    tip: 'Choisissez des formules sans parfum, sans alcool et testées dermatologiquement. Privilégiez les actifs apaisants.',
    categories: ['visage'],
  },
  {
    skin: 'Peau mixte',
    emoji: '💧',
    color: 'from-sky-100 to-blue-100',
    border: 'border-sky-200',
    tip: 'Utilisez des soins zone par zone : plus légers sur la zone T, plus nourrissants sur les joues.',
    categories: ['visage', 'corps'],
  },
];

/* ------------------------------------------------------------------ */
/*  Catégories — composant principal                                  */
/* ------------------------------------------------------------------ */
export default function Categories() {
  const navigate = useNavigate();
  const { add } = useStore();

  /* ---------- États ---------- */
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loadingCats, setLoadingCats] = useState(true);
  const [loadingProds, setLoadingProds] = useState(true);
  const [errorCats, setErrorCats] = useState('');
  const [errorProds, setErrorProds] = useState('');

  // Recherche + filtres
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [sortBy, setSortBy] = useState('popular');

  // Favoris locaux (persistés en localStorage)
  const [favorites, setFavorites] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem('favorites') || '[]'));
    } catch {
      return new Set();
    }
  });

  // Sous-catégories : map categoryId -> [subcats]
  const [subcategories, setSubcategories] = useState({});

  /* ---------- Debounce recherche ---------- */
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  /* ---------- Chargement catégories + sous-catégories ---------- */
  useEffect(() => {
    let cancelled = false;
    setLoadingCats(true);
    setErrorCats('');

    api
      .get('/categories')
      .then((r) => {
        if (cancelled) return;
        const all = r.data.data ?? [];
        const cosmeticsOnly = all.filter(isCosmeticCategory);
        setCategories(cosmeticsOnly);

        // Charge les sous-catégories pour chaque catégorie
        cosmeticsOnly.forEach((cat) => {
          api
            .get(`/categories/${cat._id}/subcategories`)
            .then((res) => {
              if (cancelled) return;
              setSubcategories((prev) => ({
                ...prev,
                [cat._id]: res.data.data ?? [],
              }));
            })
            .catch(() => {
              // Endpoint optionnel : pas de sous-catégorie = pas grave
            });
        });
      })
      .catch((e) => {
        if (!cancelled) {
          setErrorCats(e.response?.data?.message || 'Erreur de chargement');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingCats(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------- Chargement produits (pour compteurs + best-sellers) ---------- */
  useEffect(() => {
    let cancelled = false;
    setLoadingProds(true);
    setErrorProds('');

    api
      .get('/products')
      .then((r) => {
        if (cancelled) return;
        setProducts(r.data.data ?? []);
      })
      .catch((e) => {
        if (!cancelled) {
          setErrorProds(e.response?.data?.message || 'Erreur de chargement');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingProds(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------- Persistance favoris ---------- */
  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify([...favorites]));
  }, [favorites]);

  /* ---------- Helpers ---------- */
  const getCatConfig = useCallback((name) => {
    const key = detectUniverseKey(name);
    return { ...UNIVERSE_CONFIG[key], key };
  }, []);

  const toggleFavorite = useCallback((productId) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      next.has(productId) ? next.delete(productId) : next.add(productId);
      return next;
    });
  }, []);

  const handleAddToCart = useCallback(
    (product) => {
      if (!product) return;
      const variant = product.variants?.[0] || {};
      add({
        product: product._id,
        name: product.name,
        price: product.price,
        size: variant.size || 'Standard',
        color: variant.color || 'Default',
        qty: 1,
      });
    },
    [add]
  );

  const handleCategoryClick = useCallback(
    (catId) => {
      navigate(`/shop?category=${catId}`);
    },
    [navigate]
  );

  /* ---------- Compteurs de produits par catégorie ---------- */
  const productCountByCat = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      const catId = p.category?._id || p.category;
      if (catId) map[catId] = (map[catId] || 0) + 1;
    });
    return map;
  }, [products]);

  /* ---------- Marques disponibles (depuis produits) ---------- */
  const brands = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      if (p.brand) set.add(p.brand);
    });
    return [...set].sort();
  }, [products]);

  /* ---------- Catégories enrichies + filtrées par recherche ---------- */
  const enrichedCategories = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();

    return categories
      .map((c) => {
        const cfg = getCatConfig(c.name);
        const count = productCountByCat[c._id] || 0;
        return {
          ...c,
          ...cfg,
          productCount: c.productCount ?? count,
          subcats: subcategories[c._id] || [],
        };
      })
      .filter((c) => {
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          (c.description || '').toLowerCase().includes(q)
        );
      });
  }, [categories, debouncedSearch, getCatConfig, productCountByCat, subcategories]);

  /* ---------- Produits filtrés + triés ---------- */
  const filteredProducts = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();

    let result = products.filter((p) => {
      // Recherche texte
      if (q) {
        const inName = (p.name || '').toLowerCase().includes(q);
        const inBrand = (p.brand || '').toLowerCase().includes(q);
        const inDesc = (p.description || '').toLowerCase().includes(q);
        if (!inName && !inBrand && !inDesc) return false;
      }

      // Catégorie
      if (selectedCategory) {
        const catId = p.category?._id || p.category;
        if (catId !== selectedCategory) return false;
      }

      // Marque
      if (selectedBrand) {
        if ((p.brand || '').toLowerCase() !== selectedBrand.toLowerCase()) return false;
      }

      // Prix
      const price = Number(p.price);
      if (priceRange.min !== '' && price < Number(priceRange.min)) return false;
      if (priceRange.max !== '' && price > Number(priceRange.max)) return false;

      return true;
    });

    // Tri
    switch (sortBy) {
      case 'price-asc':
        result = [...result].sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case 'price-desc':
        result = [...result].sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case 'new':
        result = [...result].sort(
          (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        );
        break;
      case 'popular':
      default:
        // Popularité : on privilégie les produits avec rating, puis ventes
        result = [...result].sort((a, b) => {
          const ar = Number(a.rating) || 0;
          const br = Number(b.rating) || 0;
          if (br !== ar) return br - ar;
          const as = Number(a.sales) || 0;
          const bs = Number(b.sales) || 0;
          return bs - as;
        });
        break;
    }

    return result;
  }, [products, debouncedSearch, selectedCategory, selectedBrand, priceRange, sortBy]);

  /* ---------- Best-sellers (API : champ sales si présent, sinon rating) ---------- */
  const bestSellers = useMemo(() => {
    const copy = [...products];
    copy.sort((a, b) => {
      const as = Number(a.sales) || 0;
      const bs = Number(b.sales) || 0;
      if (bs !== as) return bs - as;
      const ar = Number(a.rating) || 0;
      const br = Number(b.rating) || 0;
      return br - ar;
    });
    return copy.slice(0, 6);
  }, [products]);

  /* ---------- Produits les plus recherchés ---------- */
  const mostSearched = useMemo(() => {
    const copy = [...products];
    copy.sort((a, b) => {
      const av = Number(a.views) || 0;
      const bv = Number(b.views) || 0;
      if (bv !== av) return bv - av;
      const ar = Number(a.rating) || 0;
      const br = Number(b.rating) || 0;
      return br - ar;
    });
    return copy.slice(0, 6);
  }, [products]);

  /* ---------- Réinitialisation des filtres ---------- */
  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setSelectedBrand('');
    setPriceRange({ min: '', max: '' });
    setSortBy('popular');
  };

  const hasActiveFilters =
    search || selectedCategory || selectedBrand || priceRange.min || priceRange.max;

  /* ---------- Rendu ---------- */
  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-pink-50 to-fuchsia-50">
      {/* ============== HERO ============== */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-rose-200/60 to-pink-200/40 blur-3xl" />
          <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-fuchsia-200/50 to-purple-200/30 blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 pt-14 pb-10 text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 backdrop-blur-sm border border-rose-200 text-rose-700 text-xs font-semibold uppercase tracking-wider mb-6">
            <span className="animate-pulse">✨</span>
            Nos univers beauté
          </span>

          <h1 className="font-[Cormorant_Garamond,serif] text-5xl sm:text-7xl text-rose-900 mb-3 leading-tight">
            Nos catégories
          </h1>

          <p className="font-[Dancing_Script,cursive] text-2xl sm:text-3xl text-rose-500 mb-6">
            Un rituel pour chaque envie ♥
          </p>

          <p className="text-rose-700/80 text-base max-w-2xl mx-auto leading-relaxed">
            Explorez nos univers cosmétiques, trouvez les produits qui vous correspondent
            et composez votre rituel beauté idéal.
          </p>
        </div>
      </section>

      {/* ============== BARRE DE RECHERCHE + FILTRES ============== */}
      <section className="max-w-7xl mx-auto px-4 pb-6">
        <div className="bg-white/70 backdrop-blur-md border border-rose-100 rounded-3xl p-4 sm:p-6 shadow-sm">
          {/* Recherche */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <svg
                className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-400 pointer-events-none"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
                />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher un cosmétique, une marque, une catégorie…"
                className="w-full bg-white border border-rose-200 rounded-full pl-11 pr-4 py-3 text-sm text-rose-900 placeholder:text-rose-300 focus:outline-none focus:border-rose-400 focus:ring-4 focus:ring-rose-100 transition"
              />
            </div>

            {/* Bouton reset */}
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="px-5 py-3 rounded-full bg-rose-100 text-rose-700 text-sm font-semibold hover:bg-rose-200 transition whitespace-nowrap"
              >
                Réinitialiser
              </button>
            )}
          </div>

          {/* Filtres */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Catégorie */}
            <div className="relative">
              <label className="block text-[10px] uppercase tracking-wider text-rose-500 font-semibold mb-1 px-1">
                Catégorie
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-white border border-rose-200 rounded-xl px-3 py-2 text-sm text-rose-900 focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 appearance-none cursor-pointer"
              >
                <option value="">Toutes</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Marque */}
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-rose-500 font-semibold mb-1 px-1">
                Marque
              </label>
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="w-full bg-white border border-rose-200 rounded-xl px-3 py-2 text-sm text-rose-900 focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 appearance-none cursor-pointer"
              >
                <option value="">Toutes</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            {/* Prix min */}
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-rose-500 font-semibold mb-1 px-1">
                Prix min (DT)
              </label>
              <input
                type="number"
                min="0"
                value={priceRange.min}
                onChange={(e) =>
                  setPriceRange((p) => ({ ...p, min: e.target.value }))
                }
                placeholder="0"
                className="w-full bg-white border border-rose-200 rounded-xl px-3 py-2 text-sm text-rose-900 placeholder:text-rose-300 focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
              />
            </div>

            {/* Prix max */}
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-rose-500 font-semibold mb-1 px-1">
                Prix max (DT)
              </label>
              <input
                type="number"
                min="0"
                value={priceRange.max}
                onChange={(e) =>
                  setPriceRange((p) => ({ ...p, max: e.target.value }))
                }
                placeholder="∞"
                className="w-full bg-white border border-rose-200 rounded-xl px-3 py-2 text-sm text-rose-900 placeholder:text-rose-300 focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
              />
            </div>
          </div>

          {/* Tri */}
          <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-rose-100">
            <div className="flex items-center gap-2">
              <span className="text-xs text-rose-500 font-medium">Trier par :</span>
              {[
                { key: 'popular', label: 'Popularité' },
                { key: 'new', label: 'Nouveautés' },
                { key: 'price-asc', label: 'Prix ↑' },
                { key: 'price-desc', label: 'Prix ↓' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => setSortBy(opt.key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                    sortBy === opt.key
                      ? 'bg-gradient-to-r from-rose-400 to-fuchsia-500 text-white shadow-md shadow-rose-300/40'
                      : 'bg-white border border-rose-200 text-rose-600 hover:bg-rose-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <p className="text-xs text-rose-500">
              <span className="font-semibold text-rose-900">{filteredProducts.length}</span>{' '}
              produit{filteredProducts.length > 1 ? 's' : ''}
              {selectedCategory && ' dans cette catégorie'}
            </p>
          </div>
        </div>
      </section>

      {/* ============== CATÉGORIES ============== */}
      <section className="max-w-7xl mx-auto px-4 pb-12">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="font-[Cormorant_Garamond,serif] text-3xl sm:text-4xl text-rose-900">
              Explorer par univers
            </h2>
            <p className="text-rose-600/70 text-sm mt-1">
              {enrichedCategories.length} univers cosmétique
              {enrichedCategories.length > 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {errorCats && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-2xl px-4 py-3"
          >
            <span>⚠️ {errorCats}</span>
          </div>
        )}

        {loadingCats ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-[2rem] overflow-hidden border border-rose-100"
              >
                <div className="h-56 bg-gradient-to-r from-rose-100 via-pink-100 to-rose-100 animate-pulse" />
                <div className="p-6 space-y-3">
                  <div className="h-5 bg-rose-100 rounded-full w-2/3 animate-pulse" />
                  <div className="h-4 bg-rose-100 rounded-full w-full animate-pulse" />
                  <div className="h-4 bg-rose-100 rounded-full w-4/5 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : enrichedCategories.length === 0 ? (
          <EmptyState
            icon="🌸"
            title={
              debouncedSearch
                ? 'Aucune catégorie trouvée'
                : 'Aucune catégorie pour le moment'
            }
            message={
              debouncedSearch
                ? `Aucune catégorie ne correspond à « ${debouncedSearch} ». Essayez un autre mot-clé.`
                : 'Nos univers cosmétiques arrivent bientôt.'
            }
            ctaLabel={debouncedSearch ? 'Réinitialiser la recherche' : 'Voir tous les cosmétiques'}
            onCta={debouncedSearch ? resetFilters : undefined}
            ctaTo={debouncedSearch ? undefined : '/shop'}
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrichedCategories.map((cat, idx) => (
              <CategoryCard
                key={cat._id}
                category={cat}
                index={idx}
                onClick={() => handleCategoryClick(cat._id)}
              />
            ))}
          </div>
        )}
      </section>

      {/* ============== PRODUITS FILTRÉS (résultats) ============== */}
      {hasActiveFilters && (
        <section className="max-w-7xl mx-auto px-4 pb-12">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="font-[Cormorant_Garamond,serif] text-3xl text-rose-900">
                Résultats
              </h2>
              <p className="text-rose-600/70 text-sm mt-1">
                {filteredProducts.length} produit
                {filteredProducts.length > 1 ? 's' : ''} trouvé
                {filteredProducts.length > 1 ? 's' : ''}
              </p>
            </div>
          </div>

          {errorProds && (
            <div
              role="alert"
              className="mb-6 bg-red-50 border border-red-200 text-red-700 text-sm rounded-2xl px-4 py-3"
            >
              ⚠️ {errorProds}
            </div>
          )}

          {loadingProds ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-3xl overflow-hidden border border-rose-100"
                >
                  <div className="aspect-[4/5] bg-rose-100 animate-pulse" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-rose-100 rounded-full w-3/4 animate-pulse" />
                    <div className="h-4 bg-rose-100 rounded-full w-1/2 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="Aucun produit trouvé"
              message="Essayez de modifier vos filtres ou votre recherche."
              ctaLabel="Réinitialiser les filtres"
              onCta={resetFilters}
            />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {filteredProducts.map((p) => (
                <ProductCard
                  key={p._id}
                  product={p}
                  isFavorite={favorites.has(p._id)}
                  onToggleFavorite={() => toggleFavorite(p._id)}
                  onAddToCart={() => handleAddToCart(p)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* ============== BEST-SELLERS ============== */}
      {!loadingProds && bestSellers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 pb-12">
          <div className="flex items-end justify-between mb-6">
            <div>
              <span className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-rose-500 font-semibold mb-2">
                ⭐ Nos incontournables
              </span>
              <h2 className="font-[Cormorant_Garamond,serif] text-3xl sm:text-4xl text-rose-900">
                Best-sellers
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-sm font-semibold text-rose-600 hover:text-rose-900 inline-flex items-center gap-1 transition"
            >
              Tout voir <span>→</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {bestSellers.map((p) => (
              <ProductCard
                key={p._id}
                product={p}
                compact
                isFavorite={favorites.has(p._id)}
                onToggleFavorite={() => toggleFavorite(p._id)}
                onAddToCart={() => handleAddToCart(p)}
              />
            ))}
          </div>
        </section>
      )}

      {/* ============== PRODUITS LES PLUS RECHERCHÉS ============== */}
      {!loadingProds && mostSearched.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 pb-12">
          <div className="flex items-end justify-between mb-6">
            <div>
              <span className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-rose-500 font-semibold mb-2">
                🔥 Les plus consultés
              </span>
              <h2 className="font-[Cormorant_Garamond,serif] text-3xl sm:text-4xl text-rose-900">
                Produits les plus recherchés
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {mostSearched.map((p) => (
              <ProductCard
                key={p._id}
                product={p}
                compact
                isFavorite={favorites.has(p._id)}
                onToggleFavorite={() => toggleFavorite(p._id)}
                onAddToCart={() => handleAddToCart(p)}
              />
            ))}
          </div>
        </section>
      )}

      {/* ============== CONSEILS BEAUTÉ PAR TYPE DE PEAU ============== */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 border border-rose-200 text-rose-700 text-xs font-semibold uppercase tracking-wider mb-4">
            💡 Conseils beauté
          </span>
          <h2 className="font-[Cormorant_Garamond,serif] text-3xl sm:text-4xl text-rose-900 mb-2">
            Quel est votre type de peau ?
          </h2>
          <p className="font-[Dancing_Script,cursive] text-xl text-rose-500">
            Nos recommandations personnalisées ♥
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SKIN_TIPS.map((tip, idx) => (
            <BeautyTip
              key={tip.skin}
              tip={tip}
              index={idx}
              onExplore={() => {
                // Navigue vers la boutique en filtrant la première catégorie pertinente
                const matchCat = categories.find((c) =>
                  tip.categories.some((kw) =>
                    (c.name || '').toLowerCase().includes(kw)
                  )
                );
                navigate(matchCat ? `/shop?category=${matchCat._id}` : '/shop');
              }}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Composant EmptyState interne                                      */
/* ------------------------------------------------------------------ */
function EmptyState({ icon = '🌸', title, message, ctaLabel, onCta, ctaTo }) {
  return (
    <div className="text-center py-16 bg-white/60 backdrop-blur-sm border border-rose-100 rounded-3xl px-6">
      <div className="text-6xl mb-4">{icon}</div>
      <h3 className="font-[Cormorant_Garamond,serif] text-2xl text-rose-900 mb-2">
        {title}
      </h3>
      <p className="text-rose-600 text-sm mb-6 max-w-md mx-auto">{message}</p>
      {ctaLabel && onCta && (
        <button
          onClick={onCta}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-rose-400 to-fuchsia-500 text-white text-sm font-semibold shadow-lg shadow-rose-300/40 hover:shadow-xl hover:scale-105 transition-all"
        >
          {ctaLabel}
        </button>
      )}
      {ctaLabel && ctaTo && !onCta && (
        <Link
          to={ctaTo}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-rose-400 to-fuchsia-500 text-white text-sm font-semibold shadow-lg shadow-rose-300/40 hover:shadow-xl hover:scale-105 transition-all"
        >
          {ctaLabel}
        </Link>
      )}
    </div>
  );
}