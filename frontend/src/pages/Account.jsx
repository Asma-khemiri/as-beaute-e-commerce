import { useState } from 'react';
import { useStore } from '../context/Store.jsx';

export default function Account() {
  const { user, login } = useStore();
  const [form, setForm] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
  });
  const [saved, setSaved] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    // TODO: brancher sur PUT /users/me
    console.log('Update profile:', form);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="font-display text-3xl text-gray-900 mb-2">Mon profil</h1>
      <p className="text-gray-500 mb-8">Gérez vos informations personnelles.</p>

      <form
        onSubmit={submit}
        className="bg-white rounded-xl p-6 ring-1 ring-black/5 space-y-5"
      >
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Nom complet
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            E-mail
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
          />
        </div>

        {saved && (
          <p className="text-sm text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2">
            Profil mis à jour.
          </p>
        )}

        <button
          type="submit"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 transition"
        >
          Enregistrer
        </button>
      </form>
    </div>
  );
}