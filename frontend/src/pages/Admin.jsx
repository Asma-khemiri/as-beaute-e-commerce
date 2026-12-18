import { Routes, Route, NavLink, Navigate } from 'react-router-dom';
import Dashboard from './Dashboard.jsx';
import Resource from '../components/Resource.jsx';

/* ------------------------------------------------------------------ */
/*  Définition des ressources (config déclarative)                     */
/* ------------------------------------------------------------------ */

/** Helper pour créer un champ texte */
const text = (name, label, extra = {}) => ({ name, label, ...extra });

/** Groupes de navigation pour organiser le menu */
const NAV_GROUPS = [
  {
    label: 'Catalogue',
    keys: ['products', 'categories', 'promotions', 'coupons', 'reviews'],
  },
  {
    label: 'Ventes',
    keys: ['orders', 'invoices', 'carriers'],
  },
  {
    label: 'Stock',
    keys: ['suppliers', 'purchase-orders', 'stock-movements'],
  },
  {
    label: 'Utilisateurs & Support',
    keys: ['users', 'messages', 'complaints'],
  },
];

/** Configuration des ressources */
const RESOURCES = {
  products: {
    title: 'Produits',
    fields: [
      text('name', 'Nom'),
      text('price', 'Prix', { type: 'number' }),
      text('cost', 'Coût', { type: 'number' }),
      text('image', 'Image (/images/product-1.svg)'),
      text('gender', 'Genre', { options: ['FEMALE', 'MALE', 'UNISEX'] }),
    ],
  },
  categories: {
    title: 'Catégories',
    fields: [
      text('name', 'Nom'),
      text('description', 'Description'),
    ],
  },
  users: {
    title: 'Utilisateurs',
    fields: [
      text('name', 'Nom'),
      text('email', 'E-mail', { type: 'email' }),
      text('password', 'Mot de passe', { type: 'password', createOnly: true }),
      text('role', 'Rôle', { options: ['ADMIN', 'MANAGER', 'STOCK_MANAGER', 'CUSTOMER'] }),
    ],
  },
  suppliers: {
    title: 'Fournisseurs',
    fields: [
      text('name', 'Nom'),
      text('email', 'E-mail', { type: 'email' }),
      text('phone', 'Téléphone', { type: 'tel' }),
    ],
  },
  orders: {
    title: 'Commandes',
    cancelable: true,
    fields: [
      text('status', 'Statut', { options: ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'RETURNED'] }),
      text('paymentStatus', 'Paiement', { options: ['UNPAID', 'PAID', 'REFUNDED'] }),
      text('total', 'Total', { readOnly: true }),
    ],
  },
  promotions: {
    title: 'Promotions',
    fields: [
      text('title', 'Titre'),
      text('discountPercent', '% remise', { type: 'number' }),
    ],
  },
  coupons: {
    title: 'Coupons',
    fields: [
      text('code', 'Code'),
      text('type', 'Type', { options: ['PERCENT', 'FIXED'] }),
      text('value', 'Valeur', { type: 'number' }),
    ],
  },
  reviews: {
    title: 'Avis',
    fields: [
      text('rating', 'Note', { type: 'number' }),
      text('comment', 'Commentaire'),
    ],
  },
  messages: {
    title: 'Messages',
    fields: [
      text('name', 'Nom'),
      text('subject', 'Sujet'),
      text('body', 'Message'),
    ],
  },
  complaints: {
    title: 'Réclamations',
    fields: [
      text('subject', 'Sujet'),
      text('message', 'Message'),
      text('status', 'Statut', { options: ['OPEN', 'IN_PROGRESS', 'CLOSED'] }),
    ],
  },
  carriers: {
    title: 'Transporteurs',
    fields: [
      text('name', 'Nom'),
      text('phone', 'Téléphone', { type: 'tel' }),
    ],
  },
  invoices: {
    title: 'Factures',
    fields: [
      text('number', 'N°'),
      text('amount', 'Montant', { type: 'number' }),
      text('status', 'Statut', { options: ['ISSUED', 'PAID', 'CANCELLED'] }),
    ],
  },
  'purchase-orders': {
    title: 'Bons de commande',
    fields: [
      text('total', 'Total', { type: 'number' }),
      text('status', 'Statut', { options: ['DRAFT', 'SENT', 'RECEIVED'] }),
    ],
  },
  'stock-movements': {
    title: 'Mouvements de stock',
    fields: [
      text('type', 'Type', { options: ['IN', 'OUT', 'RETURN', 'ADJUST'] }),
      text('qty', 'Quantité', { type: 'number' }),
      text('reason', 'Motif'),
    ],
  },
};

/* ------------------------------------------------------------------ */
/*  Composants                                                        */
/* ------------------------------------------------------------------ */

/** Lien de navigation avec style actif */
function SidebarLink({ to, end, children }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `block px-3 py-2 rounded transition-colors ${
          isActive ? 'bg-sand font-medium' : 'hover:bg-sand'
        }`
      }
    >
      {children}
    </NavLink>
  );
}

/** Section de la sidebar */
function SidebarSection({ label, children }) {
  return (
    <div className="space-y-1">
      <h2 className="px-3 pt-3 pb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
        {label}
      </h2>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page Admin                                                        */
/* ------------------------------------------------------------------ */

export default function Admin() {
  const knownKeys = new Set(Object.keys(RESOURCES));
  const groupedKeys = new Set(NAV_GROUPS.flatMap((g) => g.keys));
  const ungrouped = [...knownKeys].filter((k) => !groupedKeys.has(k));

  return (
    <div className="flex min-h-screen">
      <nav
        aria-label="Navigation administration"
        className="w-56 shrink-0 bg-white border-r p-3 space-y-1 text-sm"
      >
        <SidebarLink to="/admin" end>
          Tableau de bord
        </SidebarLink>

        {NAV_GROUPS.map((group) => (
          <SidebarSection key={group.label} label={group.label}>
            {group.keys.map((key) => {
              const resource = RESOURCES[key];
              if (!resource) return null;
              return (
                <SidebarLink key={key} to={`/admin/${key}`}>
                  {resource.title}
                </SidebarLink>
              );
            })}
          </SidebarSection>
        ))}

        {import.meta.env?.DEV && ungrouped.length > 0 && (
          <SidebarSection label="Non groupées">
            {ungrouped.map((key) => (
              <SidebarLink key={key} to={`/admin/${key}`}>
                {RESOURCES[key].title}
              </SidebarLink>
            ))}
          </SidebarSection>
        )}
      </nav>

      <main className="flex-1 p-6 overflow-x-auto">
        <Routes>
          <Route index element={<Dashboard />} />

          {Object.entries(RESOURCES).map(([key, { title, fields, cancelable }]) => (
            <Route
              key={key}
              path={key}
              element={
                <Resource
                  key={key}
                  path={key}
                  title={title}
                  fields={fields}
                  cancelable={cancelable}
                />
              }
            />
          ))}

          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </div>
  );
}