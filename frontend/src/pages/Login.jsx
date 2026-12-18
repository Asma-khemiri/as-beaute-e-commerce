import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useStore } from '../context/Store.jsx';

const INITIAL_FORM = { name: '', email: '', password: '' };

function validate(form, isRegister) {
  const errors = {};
  if (isRegister && !form.name.trim()) errors.name = 'Le nom est requis.';
  if (!form.email.trim()) errors.email = "L'e-mail est requis.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
    errors.email = 'Adresse e-mail invalide.';
  if (!form.password) errors.password = 'Le mot de passe est requis.';
  else if (isRegister && form.password.length < 6)
    errors.password = 'Minimum 6 caractères.';
  return errors;
}

export default function Login() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [isRegister, setIsRegister] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { login } = useStore();
  const navigate = useNavigate();

  const updateField = (field) => (e) => {
    setForm((p) => ({ ...p, [field]: e.target.value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: undefined }));
  };

  const toggleMode = () => {
    setIsRegister((p) => !p);
    setErrors({});
    setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const v = validate(form, isRegister);
    if (Object.keys(v).length) return setErrors(v);

    setLoading(true);
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const payload = isRegister
        ? form
        : { email: form.email, password: form.password };
      const { data } = await api.post(endpoint, payload);
      login(data);
      navigate(data.user.role === 'CUSTOMER' ? '/' : '/admin', { replace: true });
    } catch (err) {
      setServerError(
        err.response?.data?.message ||
          (err.code === 'ERR_NETWORK'
            ? 'Serveur injoignable.'
            : 'Une erreur est survenue.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Cormorant+Garamond:wght@500;600;700&family=Dancing+Script:wght@600;700&display=swap');

        .lp-root {
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
        }
        .lp-display {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-weight: 600;
          letter-spacing: -0.01em;
        }
        .lp-script {
          font-family: 'Dancing Script', cursive;
          font-weight: 700;
        }

        /* Fond animé rose */
        @keyframes lp-float {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(30px, -30px) scale(1.05); }
        }
        .lp-blob-1 { animation: lp-float 14s ease-in-out infinite; }
        .lp-blob-2 { animation: lp-float 18s ease-in-out infinite reverse; }
        .lp-blob-3 { animation: lp-float 22s ease-in-out infinite; }

        /* Petits cœurs flottants */
        @keyframes lp-heart {
          0% { transform: translateY(0) scale(1); opacity: 0; }
          20% { opacity: 0.6; }
          80% { opacity: 0.4; }
          100% { transform: translateY(-120px) scale(1.2); opacity: 0; }
        }
        .lp-heart-float { animation: lp-heart 8s ease-in-out infinite; }

        /* Entrée de la carte */
        @keyframes lp-fade-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .lp-card { animation: lp-fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1); }

        /* Input focus glow rose */
        .lp-input {
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .lp-input:focus {
          box-shadow: 0 0 0 4px rgba(244, 114, 182, 0.15);
          border-color: #f472b6;
        }

        /* Bouton dégradé rose animé */
        .lp-btn-primary {
          background: linear-gradient(135deg, #fb7185 0%, #f472b6 50%, #e879f9 100%);
          background-size: 200% 100%;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .lp-btn-primary:hover:not(:disabled) {
          background-position: 100% 0;
          transform: translateY(-2px);
          box-shadow: 0 12px 24px -8px rgba(244, 114, 182, 0.5);
        }
        .lp-btn-primary:active:not(:disabled) {
          transform: translateY(0);
        }

        /* Spinner */
        @keyframes lp-spin {
          to { transform: rotate(360deg); }
        }
        .lp-spin { animation: lp-spin 0.8s linear infinite; }

        /* Error shake */
        @keyframes lp-shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-6px); }
          75% { transform: translateX(6px); }
        }
        .lp-shake { animation: lp-shake 0.4s; }

        /* Sparkle pulse */
        @keyframes lp-sparkle {
          0%, 100% { transform: scale(1) rotate(0deg); opacity: 0.8; }
          50% { transform: scale(1.2) rotate(15deg); opacity: 1; }
        }
        .lp-sparkle { animation: lp-sparkle 3s ease-in-out infinite; }

        /* Scrollbar rose */
        .lp-root ::-webkit-scrollbar { width: 10px; }
        .lp-root ::-webkit-scrollbar-track { background: transparent; }
        .lp-root ::-webkit-scrollbar-thumb {
          background: rgba(244, 114, 182, 0.3);
          border-radius: 10px;
        }
        .lp-root ::-webkit-scrollbar-thumb:hover {
          background: rgba(244, 114, 182, 0.5);
        }
      `}</style>

      <div className="lp-root min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-rose-50 via-pink-50 to-fuchsia-50 relative overflow-hidden">
        {/* Blobs décoratifs roses */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="lp-blob-1 absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-rose-300/60 to-pink-300/40 blur-3xl" />
          <div className="lp-blob-2 absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-fuchsia-300/50 to-purple-300/30 blur-3xl" />
          <div className="lp-blob-3 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-gradient-to-br from-pink-200/40 to-rose-200/30 blur-3xl" />

          {/* Petits cœurs flottants */}
          <div className="lp-heart-float absolute top-1/4 left-[15%] text-rose-300/60 text-2xl" style={{ animationDelay: '0s' }}>♥</div>
          <div className="lp-heart-float absolute top-1/3 right-[20%] text-pink-300/60 text-xl" style={{ animationDelay: '2s' }}>♥</div>
          <div className="lp-heart-float absolute bottom-1/4 left-[25%] text-fuchsia-300/60 text-lg" style={{ animationDelay: '4s' }}>♥</div>
          <div className="lp-heart-float absolute top-2/3 right-[10%] text-rose-200/70 text-2xl" style={{ animationDelay: '6s' }}>♥</div>

          {/* Grille subtile */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(244,114,182,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(244,114,182,0.5) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          />
        </div>

        {/* Carte */}
        <div className="lp-card relative w-full max-w-md">
          {/* Halo rose derrière la carte */}
          <div className="absolute -inset-1 bg-gradient-to-r from-rose-300 via-pink-300 to-fuchsia-300 rounded-[2rem] blur-2xl opacity-40" />

          <div className="relative bg-white/90 backdrop-blur-2xl border border-white rounded-[2rem] p-8 shadow-2xl shadow-rose-200/50">
            {/* En-tête */}
            <div className="text-center mb-8">
              {/* Icône fleur */}
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-rose-400 to-fuchsia-500 mb-5 shadow-lg shadow-rose-300/50 relative">
                <svg
                  className="w-8 h-8 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 8a4 4 0 100 8 4 4 0 000-8zM12 4v2M12 18v2M4 12h2M18 12h2M6.343 6.343l1.414 1.414M16.243 16.243l1.414 1.414M6.343 17.657l1.414-1.414M16.243 7.757l1.414-1.414"
                  />
                </svg>
                {/* Sparkle en haut à droite */}
                <span className="lp-sparkle absolute -top-1 -right-1 text-lg">✨</span>
              </div>

              <h1 className="lp-display text-4xl text-rose-900 mb-2">
                {isRegister ? 'Créer un compte' : 'Bon retour'}
              </h1>
              <p className="lp-script text-lg text-rose-500">
                {isRegister
                  ? 'Bienvenue parmi nous ♥'
                  : 'Ravie de vous revoir ♥'}
              </p>
            </div>

            {/* Formulaire */}
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {isRegister && (
                <Field label="Nom complet" error={errors.name} id="name">
                  <input
                    id="name"
                    type="text"
                    placeholder="Marie Dupont"
                    autoComplete="name"
                    value={form.name}
                    onChange={updateField('name')}
                    disabled={loading}
                    className="lp-input w-full bg-rose-50/50 border border-rose-200 rounded-2xl px-4 py-3 text-sm text-rose-900 placeholder:text-rose-300 focus:outline-none disabled:opacity-50"
                  />
                </Field>
              )}

              <Field label="E-mail" error={errors.email} id="email">
                <div className="relative">
                  <svg
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-400 pointer-events-none"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 8l9 6 9-6M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  <input
                    id="email"
                    type="email"
                    placeholder="vous@exemple.com"
                    autoComplete="email"
                    value={form.email}
                    onChange={updateField('email')}
                    disabled={loading}
                    className="lp-input w-full bg-rose-50/50 border border-rose-200 rounded-2xl pl-11 pr-4 py-3 text-sm text-rose-900 placeholder:text-rose-300 focus:outline-none disabled:opacity-50"
                  />
                </div>
              </Field>

              <Field
                label="Mot de passe"
                error={errors.password}
                id="password"
                action={
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="text-xs text-rose-400 hover:text-rose-600 transition-colors flex items-center gap-1"
                  >
                    {showPassword ? (
                      <>
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        </svg>
                        Masquer
                      </>
                    ) : (
                      <>
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        Afficher
                      </>
                    )}
                  </button>
                }
              >
                <div className="relative">
                  <svg
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-400 pointer-events-none"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    value={form.password}
                    onChange={updateField('password')}
                    disabled={loading}
                    className="lp-input w-full bg-rose-50/50 border border-rose-200 rounded-2xl pl-11 pr-4 py-3 text-sm text-rose-900 placeholder:text-rose-300 focus:outline-none disabled:opacity-50"
                  />
                </div>
              </Field>

              {/* Erreur serveur */}
              {serverError && (
                <div
                  role="alert"
                  className="lp-shake flex items-start gap-2.5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-2xl px-4 py-3"
                >
                  <svg className="w-4 h-4 mt-0.5 shrink-0 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10A8 8 0 112 10a8 8 0 0116 0zm-9-4a1 1 0 112 0v4a1 1 0 11-2 0V6zm1 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                  </svg>
                  <span>{serverError}</span>
                </div>
              )}

              {/* Bouton */}
              <button
                type="submit"
                disabled={loading}
                className="lp-btn-primary w-full rounded-2xl py-3.5 text-sm font-semibold text-white shadow-lg shadow-rose-300/40 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <svg className="lp-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                    </svg>
                    Chargement…
                  </span>
                ) : isRegister ? (
                  'Créer mon compte'
                ) : (
                  'Se connecter'
                )}
              </button>
            </form>

            {/* Séparateur */}
            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-rose-200" />
              <span className="text-xs uppercase tracking-widest text-rose-400">
                ou
              </span>
              <div className="h-px flex-1 bg-rose-200" />
            </div>

            {/* Bascule */}
            <p className="text-center text-sm text-rose-600">
              {isRegister ? 'Déjà un compte ?' : 'Pas encore de compte ?'}{' '}
              <button
                type="button"
                onClick={toggleMode}
                disabled={loading}
                className="font-semibold text-rose-900 hover:text-rose-500 transition-colors underline-offset-2 hover:underline"
              >
                {isRegister ? 'Se connecter' : "S'inscrire"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Sous-composant Field                                              */
/* ------------------------------------------------------------------ */

function Field({ label, error, id, action, children }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label htmlFor={id} className="text-xs font-medium text-rose-700 uppercase tracking-wider">
          {label}
        </label>
        {action}
      </div>
      <div className={error ? 'ring-2 ring-red-400/50 rounded-2xl' : ''}>
        {children}
      </div>
      {error && (
        <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10A8 8 0 112 10a8 8 0 0116 0zm-9-4a1 1 0 112 0v4a1 1 0 11-2 0V6zm1 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}