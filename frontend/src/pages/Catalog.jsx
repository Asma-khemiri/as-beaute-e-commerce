import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import api, { message, price } from '../api.js';

const Photo = ({ p }) => p.image
  ? <img src={p.image} alt={p.name} className="aspect-[3/4] w-full object-cover" />
  : <div className="aspect-[3/4] bg-beige grid place-items-center">AS Mode</div>;
const Price = ({ p }) => p.promoPrice != null
  ? <p><s className="opacity-50 mr-2">{price(p.price)}</s>{price(p.promoPrice)} <span className="bg-poudre px-2">Promo</span></p>
  : <p>{price(p.price)}</p>;

export function Home() {
  const [list, setList] = useState([]), [cats, setCats] = useState([]), [error, setError] = useState('');
  const [f, setF] = useState({ q: '', category: '', size: '', min: '', max: '' });
  useEffect(() => { api.get('/categories').then(r => setCats(r.data)).catch(e => setError(message(e))); }, []);
  useEffect(() => {
    let active = true;
    api.get('/products', { params: f }).then(r => active && setList(r.data)).catch(e => setError(message(e)));
    return () => { active = false; };
  }, [f]);
  const field = k => ({ value: f[k], onChange: e => setF({ ...f, [k]: e.target.value }), 'aria-label': k });
  const grid = items => <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{items.map(p =>
    <Link key={p._id} to={`/produit/${p._id}`}><Photo p={p} /><h3 className="mt-2">{p.name}</h3><Price p={p} /></Link>)}</div>;
  const popular = list.filter(p => p.popular);
  return <main>
    <section className="bg-poudre px-6 py-20 md:py-32">
      <h1 className="text-4xl md:text-7xl font-light max-w-3xl">La nouvelle allure, pour elle et pour lui</h1>
      <a href="#catalogue" className="btn inline-block mt-8">Voir la collection</a>
    </section>
    <div className="p-6 space-y-6">
      {error && <p role="alert">{error}</p>}
      {popular.length > 0 && <><h2 className="text-2xl">Les plus aimés</h2>{grid(popular.slice(0, 4))}</>}
      <h2 id="catalogue" className="text-2xl">Catalogue</h2>
      <div className="flex flex-wrap gap-2">
        <input placeholder="Rechercher" {...field('q')} />
        <select {...field('category')}><option value="">Toutes les catégories</option>{cats.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}</select>
        <select {...field('size')}><option value="">Toutes les tailles</option>{['S', 'M', 'L', 'XL', 'Unique'].map(s => <option key={s}>{s}</option>)}</select>
        <input type="number" placeholder="Prix min" {...field('min')} />
        <input type="number" placeholder="Prix max" {...field('max')} />
      </div>
      {list.length ? grid(list) : <p>Aucun article. Modifiez vos filtres.</p>}
    </div>
  </main>;
}

export function Product({ notify }) {
  const { id } = useParams(), go = useNavigate();
  const [p, setP] = useState(), [size, setSize] = useState('');
  useEffect(() => { api.get(`/products/${id}`).then(r => { setP(r.data); setSize(r.data.sizes[0] || ''); }).catch(e => notify(message(e))); }, [id]);
  if (!p) return <p className="p-6">Chargement…</p>;
  async function add() {
    if (!localStorage.getItem('token')) return go('/connexion');
    try {
      const { data } = await api.get('/cart');
      const items = data.items.filter(i => i.product).map(i => ({ product: i.product._id, size: i.size, qty: i.qty }));
      const same = items.find(i => i.product === p._id && i.size === size);
      same ? same.qty++ : items.push({ product: p._id, size, qty: 1 });
      await api.put('/cart', { items });
      notify('Ajouté au panier');
    } catch (e) { notify(message(e)); }
  }
  return <main className="p-6 grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
    <Photo p={p} />
    <div className="space-y-4">
      <h1 className="text-4xl font-light">{p.name}</h1><Price p={p} /><p>{p.description}</p>
      <select value={size} onChange={e => setSize(e.target.value)} aria-label="Taille">{p.sizes.map(s => <option key={s}>{s}</option>)}</select>
      <p>{p.stock ? `${p.stock} en stock` : 'Rupture de stock'}</p>
      <button className="btn" disabled={!p.stock} onClick={add}>Ajouter au panier</button>
    </div>
  </main>;
}
