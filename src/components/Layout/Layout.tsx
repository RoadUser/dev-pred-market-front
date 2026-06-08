import { Outlet, Link, useLocation } from 'react-router-dom';
import { Home, Plus, DollarSign } from 'lucide-react';
import Snackbar from '@/components/Shared/Snackbar';

export default function Layout() {
  const loc = useLocation();
  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Nav */}
      <header className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="max-w-7xl mx-auto px-4 py-5 flex items-center justify-between">
          <Link to="/" className="font-bold text-2xl">Prediction Market Portal</Link>
          <nav className="flex items-center gap-2">
            <Link to="/" className={`px-3 py-2 rounded-lg hover:bg-white/10 transition ${loc.pathname === '/' || loc.pathname.startsWith('/markets') ? 'bg-white/10' : ''}`}>Markets</Link>
            <Link to="/create" className={`px-3 py-2 rounded-lg hover:bg-white/10 transition ${loc.pathname === '/create' ? 'bg-white/10' : ''}`}>Create</Link>
            <Link to="/portfolio" className={`px-3 py-2 rounded-lg hover:bg-white/10 transition ${loc.pathname === '/portfolio' ? 'bg-white/10' : ''}`}>Portfolio</Link>
            <Link to="/admin/resolve" className={`px-3 py-2 rounded-lg hover:bg-white/10 transition ${loc.pathname === '/admin/resolve' ? 'bg-white/10' : ''}`}>Admin</Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <Outlet />
        </div>
      </main>

      <footer className="bg-gray-100 py-6 text-center text-gray-600 text-sm">
        © {new Date().getFullYear()} Prediction Market Portal. All rights reserved.
      </footer>

      <Snackbar />
    </div>
  );
}
