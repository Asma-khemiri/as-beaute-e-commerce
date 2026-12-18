import { createContext, useContext, useState, useEffect } from 'react';
const Ctx = createContext();
export const useStore = () => useContext(Ctx);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export function StoreProvider({ children }) {
  const [user, setUser] = useState(load('user', null)); const [cart, setCart] = useState(load('cart', []));
  useEffect(() => localStorage.setItem('cart', JSON.stringify(cart)), [cart]);
  const login = ({ token, user }) => { localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user)); setUser(user); };
  const logout = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); setUser(null); };
  const add = (it) => setCart(c => { const k = c.find(x => x.product === it.product && x.size === it.size && x.color === it.color); return k ? c.map(x => x === k ? { ...x, qty: x.qty + it.qty } : x) : [...c, it]; });
  return <Ctx.Provider value={{ user, login, logout, cart, add, setCart }}>{children}</Ctx.Provider>;
}
