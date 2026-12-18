import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function ProductCard({
  product,
  compact = false,
  isFavorite = false,
  onToggleFavorite,
  onAddToCart,
}) {
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart?.();
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  const handleFav = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleFavorite?.();
  };

  return (
    <div className="group relative bg-white rounded-3xl overflow-hidden border border-rose-100 shadow-sm hover:shadow-xl hover:shadow-rose-300/30 hover:-translate-y-1 transition-all duration-300">
      <Link to={`/shop?product=${product._id}`} className="block relative">
        <div
          className={`relative overflow-hidden bg-rose-50 ${
            compact ? 'aspect-square' : 'aspect-[4/5]'
          }`}
        >
          {!imgError && product.image ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl text-rose-300">
              🧴
            </div>
          )}

          <button
            onClick={handleFav}
            aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            className={`absolute top-2 right-2 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm transition-all duration-200 ${
              isFavorite
                ? 'bg-rose-500 text-white shadow-lg scale-110'
                : 'bg-white/90 text-rose-400 hover:bg-white hover:text-rose-600'
            }`}
          >
            <svg
              className="w-4 h-4"
              fill={isFavorite ? 'currentColor' : 'none'}
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </button>

          {product.stock === 0 && (
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-gray-900/80 text-white text-[10px] font-semibold">
              Rupture
            </span>
          )}
        </div>
      </Link>

      <div className={compact ? 'p-3' : 'p-4'}>
        {product.brand && (
          <p className="text-[10px] uppercase tracking-wider text-rose-500 font-semibold mb-1 truncate">
            {product.brand}
          </p>
        )}

        <Link to={`/shop?product=${product._id}`}>
          <h3
            className={`font-[Cormorant_Garamond,serif] text-rose-900 leading-tight mb-1.5 group-hover:text-rose-600 transition-colors line-clamp-2 ${
              compact ? 'text-base' : 'text-lg'
            }`}
          >
            {product.name}
          </h3>
        </Link>

        <p
          className={`font-[Cormorant_Garamond,serif] font-semibold text-rose-600 mb-2 ${
            compact ? 'text-base' : 'text-lg'
          }`}
        >
          {Number(product.price).toLocaleString('fr-FR', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
          })}{' '}
          <span className="text-xs">DT</span>
        </p>

        {product.rating > 0 && (
          <div className="flex items-center gap-1 mb-2">
            <span className="text-amber-400 text-xs">★</span>
            <span className="text-xs text-rose-500 font-medium">
              {Number(product.rating).toFixed(1)}
            </span>
          </div>
        )}

        <button
          onClick={handleAdd}
          disabled={product.stock === 0}
          className={`w-full rounded-full py-2 text-xs font-semibold text-white transition-all duration-200 flex items-center justify-center gap-1.5 ${
            justAdded
              ? 'bg-emerald-500'
              : product.stock === 0
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-gradient-to-r from-rose-400 to-fuchsia-500 hover:shadow-lg hover:shadow-rose-300/50 hover:-translate-y-0.5'
          }`}
        >
          {justAdded ? (
            <>✓ Ajouté</>
          ) : product.stock === 0 ? (
            'Indisponible'
          ) : (
            <>
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              Ajouter
            </>
          )}
        </button>
      </div>
    </div>
  );
}