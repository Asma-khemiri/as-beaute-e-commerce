import { useEffect, useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useStore } from '../context/Store.jsx';
import ProductCard from '../components/ProductCard.jsx';

/* ------------------------------------------------------------------ */
/*  Images de secours (si l'API ne renvoie pas d'image)               */
/* ------------------------------------------------------------------ */
const FALLBACK = {
  hero: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1600&q=80',
  categories: {
    visage: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80',
    maquillage: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80',
    parfum: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80',
    cheveux: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
    corps: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=800&q=80',
    ongles: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=800&q=80',
    solaire: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
    default: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80',
  },
  products: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=600&q=80',
  tip1: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=800&q=80',
  tip2: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=800&q=80',
  tip3: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=800&q=80',
};

/* ------------------------------------------------------------------ */
/*  Mapping des catégories cosmétiques pertinentes                    */
/*  → filtre les catégories non-cosmétiques (Femme, Homme, etc.)      */
/* ------------------------------------------------------------------ */
const COSMETIC_CATEGORIES = [
  {
    key: 'visage',
    label: 'Soins du visage',
    desc: 'Nettoyants, sérums, crèmes et masques pour une peau éclatante.',
    keywords: ['visage', 'face', 'sérum', 'serum', 'crème', 'creme', 'soin'],
    image: FALLBACK.categories.visage,
  },
  {
    key: 'maquillage',
    label: 'Maquillage',
    desc: 'Teint, yeux et lèvres : des textures haute tenue et des couleurs vibrantes.',
    keywords: ['maquill', 'makeup', 'rouge', 'fond', 'mascara', 'yeux', 'lèvre', 'levre'],
    image: FALLBACK.categories.maquillage,
  },
  {
    key: 'cheveux',
    label: 'Soins capillaires',
    desc: 'Shampooings, après-shampooings et masques pour des cheveux sublimés.',
    keywords: ['cheveu', 'hair', 'shampoo', 'capillaire'],
    image: FALLBACK.categories.cheveux,
  },
  {
    key: 'corps',
    label: 'Soins du corps',
    desc: 'Gels douche, laits et gommages pour une peau soyeuse et nourrie.',
    keywords: ['corps', 'bain', 'body', 'douche', 'lait', 'gommage'],
    image: FALLBACK.categories.corps,
  },
  {
    key: 'parfum',
    label: 'Parfums',
    desc: 'Des notes florales, boisées ou gourmandes pour une empreinte unique.',
    keywords: ['parfum', 'fragrance', 'senteur'],
    image: FALLBACK.categories.parfum,
  },
  {
    key: 'solaire',
    label: 'Protection solaire',
    desc: 'Crèmes et laits haute protection pour un bronzage sans risque.',
    keywords: ['solaire', 'sun', 'uv', 'spf'],
    image: FALLBACK.categories.solaire,
  },
];

/* Filtre : une catégorie est-elle cosmétique ? */
const EXCLUDED_KEYWORDS = [
  'accessoire',
  'vêtement', 'vetement',
  'chaussure',
  'sac',
  'bijou',
  'montre',
  'femme',
  'homme',
];

function isCosmeticCategory(cat) {
  const n = (cat.name || '').toLowerCase();
  return !EXCLUDED_KEYWORDS.some((w) => n.includes(w));
}

/* Associe une catégorie MongoDB à sa config cosmétique */
function matchCosmeticConfig(cat) {
  const n = (cat.name || '').toLowerCase();
  return (
    COSMETIC_CATEGORIES.find((cfg) =>
      cfg.keywords.some((k) => n.includes(k))
    ) || {
      key: 'autre',
      label: cat.name,
      desc: cat.description || 'Découvrez notre sélection de cosmétiques.',
      image: FALLBACK.categories.default,
    }
  );
}

/* ------------------------------------------------------------------ */
/*  Mapping catégorie → image fallback + tag                          */
/*  (utilisé pour les autres sections de la page)                     */
/* ------------------------------------------------------------------ */
function getCategoryFallback(name = '') {
  const n = name.toLowerCase();
  if (n.includes('visage') || n.includes('face') || n.includes('sérum') || n.includes('serum') || n.includes('crème') || n.includes('creme'))
    return { image: FALLBACK.categories.visage, tag: 'Soin visage' };
  if (n.includes('maquill') || n.includes('makeup') || n.includes('rouge') || n.includes('mascara'))
    return { image: FALLBACK.categories.maquillage, tag: 'Maquillage' };
  if (n.includes('parfum') || n.includes('fragrance'))
    return { image: FALLBACK.categories.parfum, tag: 'Parfum' };
  if (n.includes('cheveu') || n.includes('hair') || n.includes('shampoo'))
    return { image: FALLBACK.categories.cheveux, tag: 'Cheveux' };
  if (n.includes('corps') || n.includes('bain') || n.includes('body'))
    return { image: FALLBACK.categories.corps, tag: 'Corps' };
  if (n.includes('ongle') || n.includes('nail') || n.includes('vernis'))
    return { image: FALLBACK.categories.ongles, tag: 'Ongles' };
  if (n.includes('solaire') || n.includes('sun') || n.includes('uv'))
    return { image: FALLBACK.categories.solaire, tag: 'Solaires' };
  return { image: FALLBACK.categories.default, tag: 'Beauté' };
}

/* ------------------------------------------------------------------ */
/*  Styles custom                                                     */
/* ------------------------------------------------------------------ */
function HomeStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Cormorant+Garamond:wght@500;600;700&family=Dancing+Script:wght@600;700&display=swap');

      .hm-root { font-family: 'Inter', system-ui, -apple-system, sans-serif; }
      .hm-display { font-family: 'Cormorant Garamond', Georgia, serif; font-weight: 600; letter-spacing: -0.02em; }
      .hm-script { font-family: 'Dancing Script', cursive; font-weight: 700; }

      @keyframes hm-fade-up {
        from { opacity: 0; transform: translateY(24px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .hm-fade-up { animation: hm-fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) both; }

      @keyframes hm-float {
        0%, 100% { transform: translateY(0) rotate(0deg); }
        50% { transform: translateY(-8px) rotate(2deg); }
      }
      .hm-float { animation: hm-float 6s ease-in-out infinite; }

      @keyframes hm-sparkle {
        0%, 100% { transform: scale(1) rotate(0deg); opacity: 0.85; }
        50% { transform: scale(1.15) rotate(12deg); opacity: 1; }
      }
      .hm-sparkle { animation: hm-sparkle 3s ease-in-out infinite; }

      @keyframes hm-shimmer {
        0% { background-position: -200% 0; }
        100% { background-position: 200% 0; }
      }
      .hm-skeleton {
        background: linear-gradient(90deg, #fce7f3 0%, #fbcfe8 50%, #fce7f3 100%);
        background-size: 200% 100%;
        animation: hm-shimmer 1.5s ease-in-out infinite;
      }

      @keyframes hm-badge {
        0%, 100% { box-shadow: 0 0 0 0 rgba(225, 29, 72, 0.4); }
        50% { box-shadow: 0 0 0 6px rgba(225, 29, 72, 0); }
      }
      .hm-badge { animation: hm-badge 2s ease-in-out infinite; }

      .hm-root ::-webkit-scrollbar { width: 10px; height: 10px; }
      .hm-root ::-webkit-scrollbar-track { background: transparent; }
      .hm-root ::-webkit-scrollbar-thumb { background: rgba(244, 114, 182, 0.3); border-radius: 10px; }
      .hm-root ::-webkit-scrollbar-thumb:hover { background: rgba(244, 114, 182, 0.5); }
    `}</style>
  );
}

/* ------------------------------------------------------------------ */
/*  Composant Image avec fallback                                     */
/* ------------------------------------------------------------------ */
function SmartImage({ src, fallback, alt, className = '', ...rest }) {
  const [failed, setFailed] = useState(false);
  const finalSrc = !failed && src ? src : fallback;
  return (
    <img
      src={finalSrc}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Home                                                              */
/* ------------------------------------------------------------------ */
export default function Home() {
  const { add } = useStore();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [favorites, setFavorites] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem('favorites') || '[]'));
    } catch {
      return new Set();
    }
  });

  /* ---------- Chargement API (produits + catégories) ---------- */
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    Promise.all([
      api.get('/products').then((r) => r.data.data ?? []).catch(() => []),
      api.get('/categories').then((r) => r.data.data ?? []).catch(() => []),
    ])
      .then(([prods, cats]) => {
        if (cancelled) return;
        setProducts(prods);
        setCategories(cats);
        if (prods.length === 0 && cats.length === 0) {
          setError('Aucun produit disponible pour le moment.');
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e.response?.data?.message || 'Erreur de chargement');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------- Favoris persistés ---------- */
  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify([...favorites]));
  }, [favorites]);

  const toggleFavorite = useCallback((id) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const handleAddToCart = useCallback(
    (p) => {
      if (!p) return;
      const v = p.variants?.[0] || {};
      add({
        product: p._id,
        name: p.name,
        price: p.price,
        image: p.image,
        size: v.size || 'Standard',
        color: v.color || 'Default',
        qty: 1,
      });
    },
    [add]
  );

  /* ---------- Sélections produits (API réelle uniquement) ---------- */
  const bestSellers = useMemo(() => {
    return [...products]
      .sort((a, b) => {
        const as = Number(a.sales) || 0;
        const bs = Number(b.sales) || 0;
        if (bs !== as) return bs - as;
        return (Number(b.rating) || 0) - (Number(a.rating) || 0);
      })
      .slice(0, 4);
  }, [products]);

  const newProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 4);
  }, [products]);

  const favorites_products = useMemo(() => {
    // « Coups de cœur » = produits les mieux notés (champ rating API)
    return [...products]
      .filter((p) => Number(p.rating) > 0)
      .sort((a, b) => Number(b.rating) - Number(a.rating))
      .slice(0, 4);
  }, [products]);

  /* ---------- Catégories cosmétiques (filtre + mapping + tri + limite 4) ---------- */
  const featuredCategories = useMemo(() => {
    // 1. Filtre les catégories cosmétiques uniquement
    const cosmetic = categories.filter(isCosmeticCategory);

    // 2. Associe chaque catégorie à sa config cosmétique
    //    (image, description, label) — sans inventer d'ID
    const enriched = cosmetic.map((cat) => {
      const cfg = matchCosmeticConfig(cat);
      return {
        ...cat,
        displayName: cfg.label,
        displayDesc: cfg.desc,
        displayImage: cat.image || cfg.image,
      };
    });

    // 3. Trie par ordre des univers cosmétiques
    const order = COSMETIC_CATEGORIES.map((c) => c.key);
    enriched.sort((a, b) => {
      const ai = order.indexOf(matchCosmeticConfig(a).key);
      const bi = order.indexOf(matchCosmeticConfig(b).key);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });

    // 4. Limite à 4 pour l'affichage (4 col desktop)
    return enriched.slice(0, 4);
  }, [categories]);

  /* ---------- Marques réelles (si présentes dans les produits) ---------- */
  const brands = useMemo(() => {
    const map = new Map();
    products.forEach((p) => {
      if (!p.brand) return;
      map.set(p.brand, (map.get(p.brand) || 0) + 1);
    });
    return [...map.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [products]);

  /* ---------- Note moyenne (corrigée : uniquement produits notés) ---------- */
  const stats = useMemo(() => {
    const rated = products.filter((p) => Number(p.rating) > 0);
    const avg = rated.length
      ? (
          rated.reduce((s, p) => s + Number(p.rating), 0) / rated.length
        ).toFixed(1)
      : null;
    return {
      total: products.length,
      avgRating: avg,
      ratedCount: rated.length,
    };
  }, [products]);

  /* ---------- Conseils beauté (contenu éditorial) ---------- */
  const tips = useMemo(
    () => [
      {
        title: 'Bien nettoyer sa peau',
        desc: 'Un nettoyage doux matin et soir prépare la peau à recevoir ses soins.',
        img: FALLBACK.tip1,
      },
      {
        title: 'Hydrater quotidiennement',
        desc: 'Même grasse, une peau a besoin d’hydratation pour rester équilibrée.',
        img: FALLBACK.tip2,
      },
      {
        title: 'Protéger du soleil',
        desc: 'Une protection UV quotidienne prévient le vieillissement prématuré.',
        img: FALLBACK.tip3,
      },
    ],
    []
  );

  /* ---------- Conseils par type de peau (filtre via catégories existantes) ---------- */
  const skinHints = useMemo(() => {
    const findCat = (keywords) =>
      categories.find((c) =>
        keywords.some((k) => (c.name || '').toLowerCase().includes(k))
      );
    const list = [
      {
        skin: 'Peau sèche',
        desc: 'Crèmes riches et soins nourrissants.',
        keywords: ['visage', 'corps', 'soin', 'crème', 'creme'],
      },
      {
        skin: 'Peau grasse',
        desc: 'Textures gel, nettoyants doux.',
        keywords: ['visage', 'nettoyant', 'gel', 'maquill'],
      },
      {
        skin: 'Peau sensible',
        desc: 'Formules douces et apaisantes.',
        keywords: ['visage', 'sensible', 'apaisant', 'soin'],
      },
      {
        skin: 'Peau mixte',
        desc: 'Soins zone par zone.',
        keywords: ['visage', 'soin', 'sérum', 'serum'],
      },
    ];
    return list.map((item) => {
      const cat = findCat(item.keywords);
      return {
        ...item,
        to: cat ? `/shop?category=${cat._id}` : '/shop',
        catName: cat?.name || null,
      };
    });
  }, [categories]);

  /* ---------- Rendu ---------- */
  return (
    <div className="hm-root min-h-screen bg-[#fdf9f7] text-[#3f1d24]">
      <HomeStyles />

      {/* ============================= HERO ============================= */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 pt-10 pb-16 sm:pt-14 sm:pb-20">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            {/* Texte */}
            <div className="text-center lg:text-left hm-fade-up">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-rose-200 text-rose-700 text-[11px] font-semibold uppercase tracking-widest mb-6 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 hm-sparkle" />
                AS Beauté · Cosmétiques
              </span>

              <h1 className="hm-display text-5xl sm:text-6xl lg:text-7xl leading-[1.05] text-[#3f1d24] mb-5">
                Votre rituel
                <br />
                <span className="bg-gradient-to-r from-[#d46a86] via-[#e88aa5] to-[#b34a68] bg-clip-text text-transparent">
                  beauté
                </span>{' '}
                au quotidien
              </h1>

              <p className="hm-script text-2xl sm:text-3xl text-[#d46a86] mb-6">
                Éclat, douceur et soin ♥
              </p>

              <p className="text-[#6b4a52] text-base max-w-lg mx-auto lg:mx-0 mb-8 leading-relaxed">
                Découvrez notre sélection de cosmétiques : soins du visage, maquillage,
                parfums et rituels corps. Des produits choisis pour sublimer votre peau
                et révéler votre éclat naturel.
              </p>

              <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#3f1d24] text-white text-sm font-semibold hover:bg-[#5a2a34] hover:scale-[1.02] transition-all duration-200 shadow-lg shadow-rose-900/10"
                >
                  Découvrir la boutique
                </Link>
                <Link
                  to="/categories"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white border border-[#e9d6da] text-[#3f1d24] text-sm font-semibold hover:bg-[#fdf3f5] transition-all duration-200"
                >
                  Nos univers
                </Link>
              </div>

              {/* Stats réelles */}
              <div className="flex items-center justify-center lg:justify-start gap-6 mt-10">
                <div>
                  <p className="hm-display text-3xl text-[#3f1d24]">
                    {loading ? '—' : stats.total}
                  </p>
                  <p className="text-[11px] text-[#a37b85] uppercase tracking-wider font-medium">
                    Cosmétiques
                  </p>
                </div>
                {stats.avgRating && (
                  <>
                    <div className="w-px h-10 bg-[#e9d6da]" />
                    <div>
                      <p className="hm-display text-3xl text-[#3f1d24] flex items-center gap-1">
                        {stats.avgRating}
                        <span className="text-amber-400 text-xl">★</span>
                      </p>
                      <p className="text-[11px] text-[#a37b85] uppercase tracking-wider font-medium">
                        Note moyenne
                      </p>
                    </div>
                  </>
                )}
                {!loading && categories.length > 0 && (
                  <>
                    <div className="w-px h-10 bg-[#e9d6da]" />
                    <div>
                      <p className="hm-display text-3xl text-[#3f1d24]">
                        {categories.length}
                      </p>
                      <p className="text-[11px] text-[#a37b85] uppercase tracking-wider font-medium">
                        Univers
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Image hero */}
            <div className="relative hm-fade-up" style={{ animationDelay: '0.1s' }}>
              <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl shadow-rose-200/50 border border-rose-100 aspect-[4/5] sm:aspect-[5/5] lg:aspect-[4/5]">
                <SmartImage
                  src={FALLBACK.hero}
                  fallback={FALLBACK.hero}
                  alt="Cosmétiques AS Beauté"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#3f1d24]/40 via-transparent to-transparent" />
              </div>

              {/* Badge flottant */}
              <div className="hm-float absolute -bottom-5 left-6 bg-white rounded-2xl shadow-xl shadow-rose-200/40 px-5 py-3.5 border border-rose-100">
                <p className="text-[10px] text-[#a37b85] uppercase tracking-wider font-semibold">
                  À chaque commande
                </p>
                <p className="text-sm text-[#3f1d24] font-semibold">
                  Échantillons offerts
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================= AVANTAGES ============================= */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: 'Livraison rapide', desc: 'Partout en Tunisie' },
            { title: 'Échantillons offerts', desc: 'Dans chaque commande' },
            { title: 'Paiement sécurisé', desc: 'Transaction protégée' },
            { title: 'Retours gratuits', desc: 'Sous 30 jours' },
          ].map((b, i) => (
            <div
              key={i}
              className="hm-fade-up bg-white border border-rose-100 rounded-2xl p-5 text-center hover:shadow-lg hover:shadow-rose-100/60 transition"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <p className="text-sm font-semibold text-[#3f1d24] mb-0.5">{b.title}</p>
              <p className="text-xs text-[#a37b85]">{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============================= CATÉGORIES ============================= */}
      {!loading && featuredCategories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-[11px] uppercase tracking-widest text-[#d46a86] font-semibold">
                Nos univers
              </span>
              <h2 className="hm-display text-4xl sm:text-5xl text-[#3f1d24] mt-1">
                Explorer par catégorie
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredCategories.map((c, i) => (
              <Link
                key={c._id}
                to={`/shop?category=${c._id}`}
                className="hm-fade-up group relative overflow-hidden rounded-3xl bg-white border border-rose-100 shadow-sm hover:shadow-xl hover:shadow-rose-200/40 hover:-translate-y-1 transition-all duration-300"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <div className="relative aspect-[4/5] overflow-hidden">
                  <SmartImage
                    src={c.displayImage}
                    fallback={c.displayImage}
                    alt={c.displayName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />

                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="hm-display text-xl text-white leading-tight mb-1">
                      {c.displayName}
                    </h3>
                    <p className="text-[11px] text-white/85 leading-snug line-clamp-2">
                      {c.displayDesc}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/categories"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white border border-[#e9d6da] text-[#3f1d24] text-sm font-semibold hover:bg-[#fdf3f5] transition-all duration-200"
            >
              Voir toutes les catégories →
            </Link>
          </div>
        </section>
      )}

      {/* ============================= BEST-SELLERS ============================= */}
      {!loading && bestSellers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-[11px] uppercase tracking-widest text-[#d46a86] font-semibold">
                Meilleures ventes
              </span>
              <h2 className="hm-display text-4xl sm:text-5xl text-[#3f1d24] mt-1">
                Best-sellers
              </h2>
            </div>
            <Link
              to="/shop"
              className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-[#d46a86] hover:text-[#b34a68] transition"
            >
              Tout voir →
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {bestSellers.map((p) => (
              <ProductCard
                key={p._id}
                product={p}
                isFavorite={favorites.has(p._id)}
                onToggleFavorite={() => toggleFavorite(p._id)}
                onAddToCart={() => handleAddToCart(p)}
              />
            ))}
          </div>
        </section>
      )}

      {/* ============================= NOUVEAUTÉS ============================= */}
      {!loading && newProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-[11px] uppercase tracking-widest text-[#d46a86] font-semibold">
                Derniers arrivages
              </span>
              <h2 className="hm-display text-4xl sm:text-5xl text-[#3f1d24] mt-1">
                Nouveautés
              </h2>
            </div>
            <Link
              to="/shop"
              className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-[#d46a86] hover:text-[#b34a68] transition"
            >
              Tout voir →
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {newProducts.map((p) => (
              <ProductCard
                key={p._id}
                product={p}
                isFavorite={favorites.has(p._id)}
                onToggleFavorite={() => toggleFavorite(p._id)}
                onAddToCart={() => handleAddToCart(p)}
              />
            ))}
          </div>
        </section>
      )}

      {/* ============================= COUPS DE CŒUR ============================= */}
      {!loading && favorites_products.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-[11px] uppercase tracking-widest text-[#d46a86] font-semibold">
                Les mieux notés
              </span>
              <h2 className="hm-display text-4xl sm:text-5xl text-[#3f1d24] mt-1">
                Nos coups de cœur
              </h2>
            </div>
            <Link
              to="/shop"
              className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-[#d46a86] hover:text-[#b34a68] transition"
            >
              Tout voir →
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {favorites_products.map((p) => (
              <ProductCard
                key={p._id}
                product={p}
                isFavorite={favorites.has(p._id)}
                onToggleFavorite={() => toggleFavorite(p._id)}
                onAddToCart={() => handleAddToCart(p)}
              />
            ))}
          </div>
        </section>
      )}

      {/* ============================= NOS MARQUES ============================= */}
      {!loading && brands.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <span className="text-[11px] uppercase tracking-widest text-[#d46a86] font-semibold">
              Partenaires
            </span>
            <h2 className="hm-display text-4xl sm:text-5xl text-[#3f1d24] mt-1">
              Nos marques
            </h2>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {brands.map((b) => (
              <Link
                key={b.name}
                to={`/shop?brand=${encodeURIComponent(b.name)}`}
                className="px-5 py-3 rounded-2xl bg-white border border-rose-100 text-sm font-medium text-[#3f1d24] hover:border-[#d46a86] hover:text-[#d46a86] hover:shadow-md transition"
              >
                {b.name}
                <span className="ml-2 text-xs text-[#a37b85]">({b.count})</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ============================= TYPE DE PEAU ============================= */}
      {!loading && skinHints.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <span className="text-[11px] uppercase tracking-widest text-[#d46a86] font-semibold">
              Recommandations
            </span>
            <h2 className="hm-display text-4xl sm:text-5xl text-[#3f1d24] mt-1">
              Trouvez les soins adaptés à votre peau
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {skinHints.map((hint, i) => (
              <Link
                key={hint.skin}
                to={hint.to}
                className="hm-fade-up group bg-white rounded-3xl border border-rose-100 p-6 hover:shadow-xl hover:shadow-rose-200/40 hover:-translate-y-1 transition-all duration-300"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <h3 className="hm-display text-2xl text-[#3f1d24] mb-2 group-hover:text-[#d46a86] transition">
                  {hint.skin}
                </h3>
                <p className="text-sm text-[#6b4a52] mb-4 leading-relaxed">
                  {hint.desc}
                </p>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#d46a86]">
                  Voir les soins
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ============================= CONSEILS BEAUTÉ ============================= */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <span className="text-[11px] uppercase tracking-widest text-[#d46a86] font-semibold">
            Le journal
          </span>
          <h2 className="hm-display text-4xl sm:text-5xl text-[#3f1d24] mt-1">
            Conseils beauté
          </h2>
        </div>

        <div className="grid sm:grid-cols-3 gap-6">
          {tips.map((t, i) => (
            <article
              key={t.title}
              className="hm-fade-up group bg-white rounded-3xl overflow-hidden border border-rose-100 shadow-sm hover:shadow-xl hover:shadow-rose-200/40 hover:-translate-y-1 transition-all duration-300"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <SmartImage
                  src={t.img}
                  fallback={t.img}
                  alt={t.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="p-6">
                <h3 className="hm-display text-2xl text-[#3f1d24] mb-2">
                  {t.title}
                </h3>
                <p className="text-sm text-[#6b4a52] leading-relaxed">
                  {t.desc}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ============================= CONFIANCE ============================= */}
      <section className="max-w-7xl mx-auto px-4 pb-20">
        <div className="rounded-[2.5rem] bg-gradient-to-br from-[#fbe9ee] via-[#fdf3f5] to-[#f8e4ea] border border-[#f3d2da] p-10 sm:p-14">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="hm-display text-4xl sm:text-5xl text-[#3f1d24] mb-4">
              Pourquoi choisir AS Beauté ?
            </h2>
            <p className="hm-script text-2xl text-[#d46a86] mb-8">
              Une expérience beauté pensée pour vous ♥
            </p>

            <div className="grid sm:grid-cols-3 gap-6 text-left">
              {[
                {
                  title: 'Sélection exigeante',
                  desc: 'Des cosmétiques choisis pour leur qualité et leur efficacité.',
                },
                {
                  title: 'Conseils personnalisés',
                  desc: 'Une équipe à l’écoute pour vous guider dans votre rituel.',
                },
                {
                  title: 'Livraison soignée',
                  desc: 'Vos produits arrivent protégés, avec des échantillons offerts.',
                },
              ].map((c, i) => (
                <div
                  key={i}
                  className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 border border-rose-100"
                >
                  <h3 className="hm-display text-xl text-[#3f1d24] mb-1">
                    {c.title}
                  </h3>
                  <p className="text-sm text-[#6b4a52] leading-relaxed">
                    {c.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================= CTA FINAL ============================= */}
      <section className="max-w-7xl mx-auto px-4 pb-20">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-r from-[#d46a86] via-[#e88aa5] to-[#b34a68] p-10 sm:p-16 text-center text-white">
          <div className="relative max-w-2xl mx-auto">
            <p className="hm-script text-2xl mb-3">Prête à rayonner ?</p>
            <h2 className="hm-display text-4xl sm:text-5xl mb-4">
              Votre beauté mérite le meilleur
            </h2>
            <p className="text-white/90 text-sm mb-8 max-w-lg mx-auto">
              Parcourez notre collection et trouvez les cosmétiques qui vous
              correspondent.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-[#3f1d24] text-sm font-semibold shadow-xl hover:scale-105 transition-all duration-200"
            >
              Découvrir tous les cosmétiques →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}