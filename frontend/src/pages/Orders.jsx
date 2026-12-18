import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

const STATUS_STYLES = {
  PENDING: 'bg-amber-100 text-amber-700',
  PAID: 'bg-blue-100 text-blue-700',
  SHIPPED: 'bg-indigo-100 text-indigo-700',
  DELIVERED: 'bg-emerald-100 text-emerald-700',
  RETURNED: 'bg-red-100 text-red-700',
  CANCELLED: 'bg-gray-100 text-gray-600',
};

const STATUS_LABELS = {
  PENDING: 'En attente',
  PAID: 'Payée',
  SHIPPED: 'Expédiée',
  DELIVERED: 'Livrée',
  RETURNED: 'Retournée',
  CANCELLED: 'Annulée',
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/me')
      .then((r) => setOrders(r.data.data ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="font-display text-3xl text-gray-900 mb-2">Mes commandes</h1>
      <p className="text-gray-500 mb-8">Suivez l'état de vos commandes.</p>

      {loading && (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl h-24 animate-pulse" />
          ))}
        </div>
      )}

      {!loading && orders.length === 0 && (
        <div className="bg-white rounded-xl p-12 text-center ring-1 ring-black/5">
          <p className="text-gray-500 mb-4">Vous n'avez encore aucune commande.</p>
          <Link
            to="/shop"
            className="inline-block px-5 py-2.5 rounded-lg bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 transition"
          >
            Découvrir la boutique
          </Link>
        </div>
      )}

      {!loading && orders.length > 0 && (
        <div className="space-y-4">
          {orders.map((o) => (
            <div
              key={o._id}
              className="bg-white rounded-xl p-5 ring-1 ring-black/5 hover:shadow-md transition"
            >
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <p className="font-medium text-gray-900">
                    Commande #{o._id.slice(-6).toUpperCase()}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(o.createdAt).toLocaleDateString('fr-FR', {
                      day: 'numeric', month: 'long', year: 'numeric',
                    })}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    STATUS_STYLES[o.status] || 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {STATUS_LABELS[o.status] || o.status}
                </span>
                <p className="font-semibold text-gray-900">
                  {Number(o.total).toLocaleString('fr-FR', {
                    style: 'currency', currency: 'EUR',
                  })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}