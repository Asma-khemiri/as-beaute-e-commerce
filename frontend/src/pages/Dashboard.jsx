import { useEffect, useState } from 'react'; import api from '../api';
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from 'recharts';
const COL = ['#1f3a5f', '#7a2e3a', '#2f4f3e', '#a0522d', '#4a3f6b'];
const Kpi = ({ l, v }) => <div className="bg-white p-4 rounded shadow-sm"><p className="text-xs text-slate-500">{l}</p><p className="text-2xl font-display">{v}</p></div>;
const Box = ({ t, children }) => <div className="bg-white p-4 rounded shadow-sm h-72"><p className="mb-2 text-sm font-medium">{t}</p><ResponsiveContainer width="100%" height="90%">{children}</ResponsiveContainer></div>;
export default function Dashboard() {
  const [d, setD] = useState(null);
  useEffect(() => { api.get('/admin/dashboard').then(r => setD(r.data)); }, []);
  if (!d) return <p>Chargement…</p>; const f = n => n.toFixed(2);
  const series = [...d.monthly.map(m => ({ m: m._id, total: m.total })), ...d.forecast.map(x => ({ m: 'Prév. ' + x.month, forecast: x.total }))];
  return (<div className="space-y-4"><h1 className="font-display text-2xl">Tableau de bord</h1>
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3"><Kpi l="Chiffre d'affaires" v={f(d.revenue) + ' DT'} /><Kpi l="Bénéfice" v={f(d.profit) + ' DT'} /><Kpi l="Marge" v={f(d.margin) + ' %'} /><Kpi l="Commandes" v={d.orders} /><Kpi l="Panier moyen" v={f(d.avgBasket) + ' DT'} /></div>
    <div className="grid md:grid-cols-2 gap-4">
      <Box t="Ventes mensuelles et prévision"><LineChart data={series}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="m" /><YAxis /><Tooltip /><Line dataKey="total" stroke="#1f3a5f" /><Line dataKey="forecast" stroke="#7a2e3a" strokeDasharray="5 5" /></LineChart></Box>
      <Box t="Ventes par catégorie"><PieChart><Pie data={d.byCategory} dataKey="total" nameKey="_id" label>{d.byCategory.map((_, i) => <Cell key={i} fill={COL[i % 5]} />)}</Pie><Tooltip /></PieChart></Box>
      <Box t="Top produits"><BarChart data={d.topProducts}><XAxis dataKey="_id" /><YAxis /><Tooltip /><Bar dataKey="qty" fill="#7a2e3a" /></BarChart></Box>
      <Box t="Évolution des clients"><BarChart data={d.customersGrowth}><XAxis dataKey="_id" /><YAxis /><Tooltip /><Bar dataKey="count" fill="#2f4f3e" /></BarChart></Box></div>
    <div className="bg-white p-4 rounded shadow-sm"><p className="text-sm font-medium mb-2">Alertes de stock faible ({d.lowStock.length})</p>
      {d.lowStock.map((s, i) => <p key={i} className="text-sm">{s.name} {s.size}/{s.color} : {s.stock}</p>)}{!d.lowStock.length && <p className="text-sm text-slate-500">Aucune alerte.</p>}</div></div>);
}
