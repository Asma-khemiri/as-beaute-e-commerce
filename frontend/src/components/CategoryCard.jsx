import { useState } from 'react';

const Icons = {
  flower: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8a4 4 0 100 8 4 4 0 000-8zM12 4v2M12 18v2M4 12h2M18 12h2M6.343 6.343l1.414 1.414M16.243 16.243l1.414 1.414M6.343 17.657l1.414-1.414M16.243 7.757l1.414-1.414" />
    </svg>
  ),
  brush: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 4l5 5-9 9H6v-5l9-9zM6 18l-2 2" />
    </svg>
  ),
  sparkle: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  ),
  drop: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2.5C8 8 5 12 5 15.5a7 7 0 0014 0c0-3.5-3-7.5-7-13z" />
    </svg>
  ),
  hair: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 4c0 4 1 8 3 12M9 4c0 4 .5 8 2 12M13 4c0 4 0 8 1 12M17 4c0 4-.5 8-1 12" />
    </svg>
  ),
  sun: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2M12 19v2M5.64 5.64l1.42 1.42M16.94 16.94l1.42 1.42M3 12h2M19 12h2M5.64 18.36l1.42-1.42M16.94 7.06l1.42-1.42M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  ),
  nails: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 21V9a5 5 0 0110 0v12H7zM7 13h10" />
    </svg>
  ),
  bottle: (p) => (
    <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 2h6v3l1 2v13a2 2 0 01-2 2H10a2 2 0 01-2-2V7l1-2V2zM8 11h8" />
    </svg>
  ),
};

export default function CategoryCard({ category, index = 0, onClick }) {
  const [imgError, setImgError] = useState(false);
  const IconComp = Icons[category.icon] || Icons.bottle;
  const number = String(index + 1).padStart(2, '0');
  const hasSubcats = category.subcats && category.subcats.length > 0;

  return (
    <button
      onClick={onClick}
      className="group relative text-left bg-white rounded-[2rem] overflow-hidden border border-rose-100 shadow-sm hover:shadow-2xl hover:shadow-rose-300/30 hover:-translate-y-1.5 transition-all duration-500 w-full"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="relative h-56 overflow-hidden bg-rose-100">
        {!imgError && category.image ? (
          <img
            src={category.image}
            alt={category.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
          />
        ) : (
          <div
            className={`w-full h-full bg-gradient-to-br ${category.gradient} flex items-center justify-center`}
          >
            <IconComp className="w-20 h-20 text-white/70" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        <div className="absolute top-4 left-5 font-[Cormorant_Garamond,serif] text-white/70 text-5xl leading-none">
          {number}
        </div>

        <div className="absolute top-4 right-5 text-3xl drop-shadow-lg group-hover:scale-125 transition-transform duration-500">
          {category.emoji}
        </div>

        <div className="absolute bottom-4 left-5 right-5">
          <p className="text-white/80 text-[10px] uppercase tracking-widest font-semibold">
            {category.tagline}
          </p>
        </div>
      </div>

      <div className="p-6">
        <h3 className="font-[Cormorant_Garamond,serif] text-2xl text-rose-900 mb-2 group-hover:text-rose-600 transition-colors leading-tight">
          {category.name}
        </h3>

        <p className="text-sm text-rose-700/70 line-clamp-2 leading-relaxed mb-4">
          {category.description || category.fallbackDescription}
        </p>

        {hasSubcats && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {category.subcats.slice(0, 3).map((sub) => (
              <span
                key={sub._id || sub.name}
                className="text-[10px] px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-600 font-medium"
              >
                {sub.name}
              </span>
            ))}
            {category.subcats.length > 3 && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 font-medium">
                +{category.subcats.length - 3}
              </span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-rose-100">
          <span className="text-xs text-rose-500 font-medium">
            {category.productCount}{' '}
            produit{category.productCount > 1 ? 's' : ''}
          </span>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-rose-600 group-hover:text-rose-800 transition">
            Explorer
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </span>
        </div>
      </div>
    </button>
  );
}