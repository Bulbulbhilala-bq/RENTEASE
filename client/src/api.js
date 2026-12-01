import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
api.interceptors.request.use(c => { const t = localStorage.getItem('token'); if (t) c.headers.Authorization = `Bearer ${t}`; return c; });
export const errMsg = e => e.response?.data?.message || 'Something went wrong. Try again.';
export const money = n => '₹' + Number(n || 0).toLocaleString('en-IN');
export const fmt = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const CATEGORIES = ['Cameras', 'Lenses', 'Drones', 'Laptops', 'Projectors', 'Microphones', 'Other'];
export default api;
