export default function BeautyTip({ tip, index = 0, onExplore }) {
  return (
    <div
      className={`relative bg-gradient-to-br ${tip.color} border ${tip.border} rounded-3xl p-6 hover:shadow-xl hover:shadow-rose-200/40 hover:-translate-y-1 transition-all duration-300`}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="text-4xl mb-3">{tip.emoji}</div>

      <h3 className="font-[Cormorant_Garamond,serif] text-xl text-rose-900 mb-2">
        {tip.skin}
      </h3>

      <p className="text-sm text-rose-700/80 leading-relaxed mb-4">
        {tip.tip}
      </p>

      <button
        onClick={onExplore}
        className="inline-flex items-center gap-1 text-sm font-semibold text-rose-700 hover:text-rose-900 transition group"
      >
        Voir les produits adaptés
        <span className="group-hover:translate-x-1 transition-transform">→</span>
      </button>
    </div>
  );
}