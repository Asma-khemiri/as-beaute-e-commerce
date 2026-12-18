import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto px-4 py-20 text-center">
      <p className="text-6xl font-display font-bold bg-gradient-to-r from-indigo-500 to-fuchsia-500 bg-clip-text text-transparent">
        404
      </p>
      <h1 className="font-display text-2xl text-gray-900 mt-4 mb-2">
        Page introuvable
      </h1>
      <p className="text-gray-500 mb-8">
        La page que vous cherchez n'existe pas ou a été déplacée.
      </p>
      <Link
        to="/"
        className="inline-block px-6 py-3 rounded-lg bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 transition"
      >
        Retour à l'accueil
      </Link>
    </div>
  );
}