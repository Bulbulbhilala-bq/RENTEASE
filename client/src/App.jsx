import { Routes, Route } from 'react-router-dom';
import { Navbar, Footer, ProtectedRoute } from './ui';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Detail from './pages/Detail';
import { Login, Signup, Forgot, Reset } from './pages/Auth';
import ListEquipment from './pages/ListEquipment';
import Dashboard from './pages/Dashboard';
import Messages from './pages/Messages';
import NearbyStores from './pages/NearbyStores';
export default function App() {
  const P = ({ children }) => <ProtectedRoute>{children}</ProtectedRoute>;
  return (<><Navbar /><main className="min-h-[70vh]"><Routes>
    <Route path="/" element={<Home />} /><Route path="/explore" element={<Explore />} /><Route path="/equipment/:id" element={<Detail />} />
    <Route path="/nearby" element={<NearbyStores />} />
    <Route path="/login" element={<Login />} /><Route path="/signup" element={<Signup />} /><Route path="/forgot" element={<Forgot />} /><Route path="/reset/:token" element={<Reset />} />
    <Route path="/list" element={<P><ListEquipment /></P>} /><Route path="/list/:id" element={<P><ListEquipment /></P>} />
    <Route path="/dashboard" element={<P><Dashboard /></P>} />
    <Route path="/messages" element={<P><Messages /></P>} /><Route path="/messages/:id" element={<P><Messages /></P>} />
    <Route path="*" element={<p className="py-24 text-center text-xl">Page not found</p>} />
  </Routes></main><Footer /></>);
}
