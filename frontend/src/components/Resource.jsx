import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */
function emptyForm(fields, edit) {
  return Object.fromEntries(
    fields
      .filter((f) => !f.readOnly && !(edit && f.createOnly))
      .map((f) => [f.name, ''])
  );
}

function displayValue(value, field) {
  if (value === null || value === undefined || value === '') return '—';
  if (field.type === 'number') return Number(value).toLocaleString('fr-FR');
  if (field.type === 'date') return new Date(value).toLocaleDateString('fr-FR');
  return String(value);
}

/* ------------------------------------------------------------------ */
/*  Resource                                                          */
/* ------------------------------------------------------------------ */
export default function Resource({ path, title, fields, cancelable }) {
  const navigate = useNavigate();

  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(() => emptyForm(fields, null));
  const [editId, setEditId] = useState(null);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const formRef = useRef(null);

  /* ---------- Debounce recherche ---------- */
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  /* ---------- Chargement ---------- */
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/admin/${path}`, {
        params: { q: debouncedQuery },
      });
      setRows(data.data ?? []);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login');
        return;
      }
      setError(err.response?.data?.message || 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, [path, debouncedQuery, navigate]);

  useEffect(() => {
    load();
  }, [load]);

  /* ---------- Champs visibles ---------- */
  const formFields = useMemo(
    () => fields.filter((f) => !f.readOnly && !(editId && f.createOnly)),
    [fields, editId]
  );

  /* ---------- Mise à jour champ ---------- */
  const updateField = (name) => (e) => {
    setForm((prev) => ({ ...prev, [name]: e.target.value }));
  };

  /* ---------- Reset ---------- */
  const resetForm = () => {
    setForm(emptyForm(fields, null));
    setEditId(null);
    setError('');
  };

  /* ---------- Sauvegarde ---------- */
  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      /* ✅ Construit un payload propre : conversion des types, exclusion des vides */
      const payload = {};
      formFields.forEach((f) => {
        const raw = form[f.name];
        if (raw === '' || raw === undefined || raw === null) return;

        if (f.type === 'number') {
          const num = Number(raw);
          if (!Number.isNaN(num)) payload[f.name] = num;
        } else {
          payload[f.name] = raw;
        }
      });

      console.log('📤 Payload envoyé à', `/admin/${path}:`, payload);

      if (editId) {
        await api.put(`/admin/${path}/${editId}`, payload);
        setSuccess('✅ Élément mis à jour.');
      } else {
        await api.post(`/admin/${path}`, payload);
        setSuccess('✅ Élément ajouté.');
      }

      resetForm();
      await load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      /* ✅ Diagnostic précis dans la console */
      console.error('❌ SAVE ERROR:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message,
        config: {
          url: err.config?.url,
          method: err.config?.method,
          headers: err.config?.headers,
        },
      });

      /* ✅ Messages clairs selon le code HTTP */
      const status = err.response?.status;
      const backendMessage =
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.msg ||
        err.response?.data?.error;

      if (status === 401) {
        setError('Session expirée. Reconnectez-vous.');
        setTimeout(() => navigate('/login'), 1500);
        return;
      }
      if (status === 403) {
        setError(
          "Accès refusé : votre compte n'a pas les droits administrateur."
        );
        return;
      }
      if (status === 400) {
        setError(`Validation échouée : ${backendMessage || 'données invalides'}`);
        return;
      }
      if (status === 404) {
        setError(`Route introuvable : ${err.config?.url}`);
        return;
      }
      if (status === 500) {
        setError(`Erreur serveur : ${backendMessage || 'voir la console backend'}`);
        return;
      }
      if (err.code === 'ERR_NETWORK') {
        setError(
          'Backend injoignable. Vérifiez que "npm run dev" tourne dans backend/.'
        );
        return;
      }

      setError(backendMessage || err.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  /* ---------- Édition ---------- */
  const handleEdit = (row) => {
    setEditId(row._id);
    setForm(Object.fromEntries(fields.map((f) => [f.name, row[f.name] ?? ''])));
    setError('');
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  /* ---------- Suppression ---------- */
  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cet élément ?')) return;
    setError('');
    try {
      await api.delete(`/admin/${path}/${id}`);
      setSuccess('✅ Élément supprimé.');
      await load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login');
        return;
      }
      setError(err.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  /* ---------- Annulation commande ---------- */
  const handleCancel = async (id) => {
    if (!window.confirm('Annuler la commande et restocker ?')) return;
    setError('');
    try {
      await api.post(`/admin/orders/${id}/cancel`);
      setSuccess('✅ Commande annulée.');
      await load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login');
        return;
      }
      setError(err.response?.data?.message || "Erreur lors de l'annulation");
    }
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl text-gray-900">{title}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {loading
              ? 'Chargement…'
              : `${rows.length} élément${rows.length > 1 ? 's' : ''}`}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <input
            type="search"
            placeholder="Rechercher…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-lg pl-3 pr-3 py-2 text-sm focus:outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 transition"
          />
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3"
        >
          <strong>Erreur :</strong> {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-lg px-4 py-3"
        >
          {success}
        </div>
      )}

      {/* Formulaire */}
      <form
        ref={formRef}
        onSubmit={handleSave}
        className="bg-white p-5 rounded-xl shadow-sm ring-1 ring-black/5"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-900">
            {editId ? "Modifier l'élément" : 'Ajouter un élément'}
          </h2>
          {editId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-gray-500 hover:text-gray-900 underline"
            >
              Annuler l'édition
            </button>
          )}
        </div>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 items-end">
          {formFields.map((f) => (
            <div key={f.name} className="flex flex-col gap-1.5">
              <label
                htmlFor={`f-${f.name}`}
                className="text-xs font-medium text-gray-600"
              >
                {f.label}
                {f.required && <span className="text-red-500 ml-0.5">*</span>}
              </label>
              {f.options ? (
                <select
                  id={`f-${f.name}`}
                  value={form[f.name] ?? ''}
                  onChange={updateField(f.name)}
                  disabled={saving}
                  className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 transition disabled:opacity-50"
                >
                  <option value="">—</option>
                  {f.options.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={`f-${f.name}`}
                  type={f.type || 'text'}
                  value={form[f.name] ?? ''}
                  onChange={updateField(f.name)}
                  disabled={saving}
                  className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 transition disabled:opacity-50"
                />
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? 'Enregistrement…' : editId ? 'Enregistrer' : 'Ajouter'}
          </button>
        </div>
      </form>

      {/* Tableau */}
      <div className="bg-white rounded-xl shadow-sm ring-1 ring-black/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-600">
              <tr>
                {fields.map((f) => (
                  <th
                    key={f.name}
                    className="px-4 py-3 font-medium text-xs uppercase tracking-wider"
                  >
                    {f.label}
                  </th>
                ))}
                <th className="px-4 py-3 w-1" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && (
                <tr>
                  <td
                    colSpan={fields.length + 1}
                    className="px-4 py-10 text-center text-gray-400"
                  >
                    Chargement…
                  </td>
                </tr>
              )}

              {!loading && rows.length === 0 && (
                <tr>
                  <td
                    colSpan={fields.length + 1}
                    className="px-4 py-10 text-center text-gray-400"
                  >
                    Aucun élément.
                  </td>
                </tr>
              )}

              {!loading &&
                rows.map((r) => (
                  <tr
                    key={r._id}
                    className={`hover:bg-gray-50/60 transition ${
                      editId === r._id ? 'bg-indigo-50/60' : ''
                    }`}
                  >
                    {fields.map((f) => (
                      <td
                        key={f.name}
                        className="px-4 py-3 text-gray-700 whitespace-nowrap"
                      >
                        {displayValue(r[f.name], f)}
                      </td>
                    ))}
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(r)}
                          className="text-xs font-medium text-gray-600 hover:text-gray-900 px-2 py-1 rounded hover:bg-gray-100 transition"
                        >
                          Modifier
                        </button>
                        {cancelable && r.status !== 'CANCELLED' && (
                          <button
                            type="button"
                            onClick={() => handleCancel(r._id)}
                            className="text-xs font-medium text-amber-600 hover:text-amber-700 px-2 py-1 rounded hover:bg-amber-50 transition"
                          >
                            Annuler
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(r._id)}
                          className="text-xs font-medium text-red-600 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 transition"
                        >
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}