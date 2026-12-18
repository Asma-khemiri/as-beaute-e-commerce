import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useStore } from '../context/Store.jsx';

/* ------------------------------------------------------------------ */
/*  Icônes                                                            */
/* ------------------------------------------------------------------ */
const Icon = {
  Trash: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3m-7 0h8" />
    </svg>
  ),
  Plus: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
    </svg>
  ),
  Minus: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
    </svg>
  ),
  Cart: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  ),
  Tag: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5a2 2 0 011.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
    </svg>
  ),
  Check: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  ),
  Shield: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  ),
  Sparkle: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  ),
};

/* ------------------------------------------------------------------ */
/*  Styles custom                                                     */
/* ------------------------------------------------------------------ */
function CartStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Cormorant+Garamond:wght@500;600;700&family=Dancing+Script:wght@600;700&display=swap');

      .cart-root {
        font-family: 'Inter', system-ui, -apple-system, sans-serif;
      }
      .cart-display {
        font-family: 'Cormorant Garamond', Georgia, serif;
        font-weight: 600;
        letter-spacing: -0.01em;
      }
      .cart-script {
        font-family: 'Dancing Script', cursive;
        font-weight: 700;
      }

      /* Fade-up cascade */
      @keyframes cart-fade-up {
        from { opacity: 0; transform: translateY(16px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .cart-fade-up {
        animation: cart-fade-up 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
      }

      /* Float */
      @keyframes cart-float {
        0%, 100% { transform: translateY(0) rotate(0deg); }
        50% { transform: translateY(-8px) rotate(2deg); }
      }
      .cart-float { animation: cart-float 6s ease-in-out infinite; }

      /* Sparkle pulse */
      @keyframes cart-sparkle {
        0%, 100% { transform: scale(1) rotate(0deg); opacity: 0.8; }
        50% { transform: scale(1.2) rotate(15deg); opacity: 1; }
      }
      .cart-sparkle { animation: cart-sparkle 3s ease-in-out infinite; }

      /* Item hover */
      .cart-item {
        transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .cart-item:hover {
        box-shadow: 0 12px 32px -12px rgba(244, 114, 182, 0.3);
        transform: translateY(-2px);
      }

      /* Bouton primaire */
      .cart-btn-primary {
        background: linear-gradient(135deg, #fb7185 0%, #f472b6 50%, #e879f9 100%);
        background-size: 200% 100%;
        transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .cart-btn-primary:hover:not(:disabled) {
        background-position: 100% 0;
        transform: translateY(-2px);
        box-shadow: 0 12px 24px -8px rgba(244, 114, 182, 0.5);
      }
      .cart-btn-primary:active:not(:disabled) {
        transform: translateY(0);
      }

      /* Spinner */
      @keyframes cart-spin {
        to { transform: rotate(360deg); }
      }
      .cart-spin { animation: cart-spin 0.8s linear infinite; }

      /* Scrollbar rose */
      .cart-root ::-webkit-scrollbar { width: 10px; height: 10px; }
      .cart-root ::-webkit-scrollbar-track { background: transparent; }
      .cart-root ::-webkit-scrollbar-thumb {
        background: rgba(244, 114, 182, 0.3);
        border-radius: 10px;
      }
      .cart-root ::-webkit-scrollbar-thumb:hover {
        background: rgba(244, 114, 182, 0.5);
      }
    `}</style>
  );
}

/* ------------------------------------------------------------------ */
/*  Cart                                                              */
/* ------------------------------------------------------------------ */
export default function Cart() {
  const { cart, setCart, user } = useStore();
  const navigate = useNavigate();

  const [coupon, setCoupon] = useState('');
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState(''); // 'success' | 'error'
  const [loading, setLoading] = useState(false);

  /* ---------- Helpers panier ---------- */
  const total = useMemo(
    () => cart.reduce((a, b) => a + Number(b.price) * b.qty, 0),
    [cart]
  );

  const itemCount = useMemo(
    () => cart.reduce((a, b) => a + b.qty, 0),
    [cart]
  );

  const updateQty = (index, delta) => {
    const next = [...cart];
    const newQty = Math.max(1, (next[index].qty || 1) + delta);
    next[index] = { ...next[index], qty: newQty };
    setCart(next);
  };

  const removeItem = (index) => {
    setCart(cart.filter((_, j) => j !== index));
  };

  /* ---------- Commande ---------- */
  const order = async () => {
    if (!user) return;
    setLoading(true);
    setMsg('');
    setMsgType('');

    try {
      await api.post('/orders', {
        items: cart,
        couponCode: coupon || undefined,
      });
      setCart([]);
      setMsg('Commande enregistrée avec succès ♥');
      setMsgType('success');
      setTimeout(() => navigate('/orders'), 1500);
    } catch (e) {
      setMsg(e.response?.data?.message || 'Erreur lors de la commande');
      setMsgType('error');
    } finally {
      setLoading(false);
    }
  };

  /* ---------- État vide ---------- */
  if (!cart.length) {
    return (
      <div className="cart-root min-h-screen bg-gradient-to-b from-rose-50 via-pink-50 to-fuchsia-50">
        <CartStyles />

        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <div className="relative inline-block mb-6">
            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-rose-200 via-pink-200 to-fuchsia-200 flex items-center justify-center shadow-xl shadow-rose-200/50">
              <Icon.Cart className="w-14 h-14 text-rose-500" />
            </div>
            <span className="cart-float absolute -top-2 -right-2 text-3xl">🌸</span>
          </div>

          <h1 className="cart-display text-4xl text-rose-900 mb-3">
            Votre panier est vide
          </h1>
          <p className="cart-script text-2xl text-rose-500 mb-6">
            Laissez-vous tenter par nos essentiels ♥
          </p>
          <p className="text-rose-700/70 text-sm max-w-md mx-auto mb-8">
            Découvrez notre collection de cosmétiques et composez votre rituel beauté
            idéal. Des soins visage aux parfums, il y a forcément un coup de cœur
            qui vous attend.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full cart-btn-primary text-white text-sm font-semibold shadow-lg shadow-rose-300/40"
            >
              <Icon.Sparkle className="w-4 h-4" />
              Découvrir la collection
            </Link>
            <Link
              to="/categories"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-rose-200 text-rose-700 text-sm font-semibold hover:bg-rose-50 transition"
            >
              Explorer les univers
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- Panier rempli ---------- */
  return (
    <div className="cart-root min-h-screen bg-gradient-to-b from-rose-50 via-pink-50 to-fuchsia-50">
      <CartStyles />

      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <Link
              to="/shop"
              className="text-xs text-rose-500 hover:text-rose-700 transition inline-flex items-center gap-1"
            >
              ← Continuer mes achats
            </Link>
          </div>

          <div className="flex items-end justify-between flex-wrap gap-4">
            <div>
              <h1 className="cart-display text-4xl sm:text-5xl text-rose-900 mb-1">
                Votre panier
              </h1>
              <p className="cart-script text-xl text-rose-500">
                {itemCount} article{itemCount > 1 ? 's' : ''} dans votre sélection ♥
              </p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* ============== LISTE DES ARTICLES ============== */}
          <div className="lg:col-span-2 space-y-3">
            {cart.map((c, i) => (
              <div
                key={`${c.product}-${i}`}
                className="cart-item cart-fade-up bg-white rounded-3xl overflow-hidden border border-rose-100 shadow-sm"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="flex items-stretch">
                  {/* Image */}
                  <div className="w-24 sm:w-32 shrink-0 bg-rose-50 flex items-center justify-center">
                    {c.image ? (
                      <img
                        src={c.image}
                        alt={c.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <span className="text-4xl text-rose-300">🧴</span>
                    )}
                  </div>

                  {/* Infos */}
                  <div className="flex-1 p-4 sm:p-5 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="cart-display text-lg sm:text-xl text-rose-900 leading-tight line-clamp-1">
                          {c.name}
                        </h3>

                        {/* Variantes */}
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          {c.size && c.size !== 'Standard' && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-600 font-medium">
                              {c.size}
                            </span>
                          )}
                          {c.color && c.color !== 'Default' && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-600 font-medium">
                              {c.color}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Prix unitaire */}
                      <div className="text-right shrink-0">
                        <p className="cart-display text-lg font-semibold text-rose-600">
                          {Number(c.price).toLocaleString('fr-FR', {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 2,
                          })}{' '}
                          <span className="text-xs">DT</span>
                        </p>
                        <p className="text-[10px] text-rose-400">l'unité</p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between gap-3 mt-4">
                      {/* Quantité */}
                      <div className="inline-flex items-center bg-rose-50 border border-rose-200 rounded-full">
                        <button
                          onClick={() => updateQty(i, -1)}
                          disabled={c.qty <= 1}
                          className="w-8 h-8 flex items-center justify-center rounded-full text-rose-600 hover:bg-rose-100 disabled:opacity-30 disabled:cursor-not-allowed transition"
                          aria-label="Diminuer la quantité"
                        >
                          <Icon.Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold text-rose-900">
                          {c.qty}
                        </span>
                        <button
                          onClick={() => updateQty(i, 1)}
                          className="w-8 h-8 flex items-center justify-center rounded-full text-rose-600 hover:bg-rose-100 transition"
                          aria-label="Augmenter la quantité"
                        >
                          <Icon.Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Sous-total ligne */}
                      <div className="flex items-center gap-3">
                        <p className="cart-display text-base font-semibold text-rose-900 whitespace-nowrap">
                          {(
                            Number(c.price) * c.qty
                          ).toLocaleString('fr-FR', {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 2,
                          })}{' '}
                          <span className="text-xs">DT</span>
                        </p>

                        <button
                          onClick={() => removeItem(i)}
                          className="w-9 h-9 rounded-full bg-rose-50 text-rose-500 hover:bg-red-50 hover:text-red-600 flex items-center justify-center transition"
                          aria-label="Retirer du panier"
                          title="Retirer"
                        >
                          <Icon.Trash className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ============== RÉCAPITULATIF ============== */}
          <aside className="lg:col-span-1">
            <div className="lg:sticky lg:top-24 space-y-4">
              {/* Carte récap */}
              <div className="bg-white rounded-3xl border border-rose-100 shadow-lg shadow-rose-200/30 p-6">
                <h2 className="cart-display text-2xl text-rose-900 mb-5">
                  Récapitulatif
                </h2>

                {/* Sous-total */}
                <div className="space-y-3 mb-5">
                  <div className="flex justify-between text-sm">
                    <span className="text-rose-700/80">
                      Sous-total ({itemCount} article{itemCount > 1 ? 's' : ''})
                    </span>
                    <span className="font-semibold text-rose-900">
                      {total.toLocaleString('fr-FR', {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 2,
                      })}{' '}
                      DT
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-rose-700/80">Livraison</span>
                    <span className="font-semibold text-emerald-600">
                      {total >= 50 ? 'Offerte' : '5 DT'}
                    </span>
                  </div>
                </div>

                {/* Coupon */}
                <div className="mb-5">
                  <label className="block text-xs font-medium text-rose-700 uppercase tracking-wider mb-2">
                    Code promo
                  </label>
                  <div className="relative">
                    <Icon.Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-400 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Saisissez votre code"
                      value={coupon}
                      onChange={(e) => setCoupon(e.target.value)}
                      disabled={loading}
                      className="w-full bg-rose-50/50 border border-rose-200 rounded-full pl-10 pr-4 py-2.5 text-sm text-rose-900 placeholder:text-rose-300 focus:outline-none focus:border-rose-400 focus:ring-4 focus:ring-rose-100 transition disabled:opacity-50"
                    />
                  </div>
                </div>

                {/* Total */}
                <div className="pt-4 border-t border-rose-100 mb-5">
                  <div className="flex justify-between items-baseline">
                    <span className="cart-display text-lg text-rose-900">Total</span>
                    <span className="cart-display text-3xl font-semibold text-rose-600">
                      {(
                        total + (total >= 50 ? 0 : 5)
                      ).toLocaleString('fr-FR', {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 2,
                      })}{' '}
                      <span className="text-base">DT</span>
                    </span>
                  </div>
                </div>

                {/* Message */}
                {msg && (
                  <div
                    role="alert"
                    className={`mb-4 flex items-start gap-2 text-sm rounded-2xl px-4 py-3 ${
                      msgType === 'success'
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                        : 'bg-red-50 border border-red-200 text-red-700'
                    }`}
                  >
                    {msgType === 'success' ? (
                      <Icon.Check className="w-4 h-4 mt-0.5 shrink-0" />
                    ) : (
                      <svg
                        className="w-4 h-4 mt-0.5 shrink-0"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M18 10A8 8 0 112 10a8 8 0 0116 0zm-9-4a1 1 0 112 0v4a1 1 0 11-2 0V6zm1 8a1 1 0 100-2 1 1 0 000 2z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                    <span>{msg}</span>
                  </div>
                )}

                {/* Bouton commande */}
                <button
                  onClick={order}
                  disabled={!user || loading}
                  className="cart-btn-primary w-full rounded-full py-3.5 text-sm font-semibold text-white shadow-lg shadow-rose-300/40 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <svg
                        className="cart-spin w-4 h-4"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-90"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                        />
                      </svg>
                      Traitement…
                    </>
                  ) : user ? (
                    <>
                      <Icon.Shield className="w-4 h-4" />
                      Valider la commande
                    </>
                  ) : (
                    'Connectez-vous pour commander'
                  )}
                </button>

                {!user && (
                  <p className="text-xs text-rose-500 text-center mt-3">
                    <Link
                      to="/login"
                      className="font-semibold underline hover:text-rose-700"
                    >
                      Se connecter
                    </Link>{' '}
                    ou{' '}
                    <Link
                      to="/login"
                      className="font-semibold underline hover:text-rose-700"
                    >
                      créer un compte
                    </Link>
                  </p>
                )}

                {/* Garanties */}
                <div className="mt-5 pt-5 border-t border-rose-100 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-rose-600">
                    <Icon.Shield className="w-4 h-4 text-rose-400" />
                    Paiement 100% sécurisé
                  </div>
                  <div className="flex items-center gap-2 text-xs text-rose-600">
                    <Icon.Sparkle className="w-4 h-4 text-rose-400 cart-sparkle" />
                    Échantillons offerts
                  </div>
                  <div className="flex items-center gap-2 text-xs text-rose-600">
                    <Icon.Check className="w-4 h-4 text-rose-400" />
                    Retours gratuits sous 30 jours
                  </div>
                </div>
              </div>

              {/* Info livraison */}
              <div className="bg-gradient-to-br from-rose-100 to-fuchsia-100 rounded-3xl border border-rose-200 p-5">
                <p className="cart-script text-xl text-rose-700 mb-1">
                  Livraison offerte ♥
                </p>
                <p className="text-xs text-rose-700/80 leading-relaxed">
                  {total >= 50
                    ? 'Félicitations, votre commande bénéficie de la livraison gratuite !'
                    : `Plus que ${Math.max(0, 50 - total).toFixed(0)} DT pour bénéficier de la livraison gratuite.`}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}