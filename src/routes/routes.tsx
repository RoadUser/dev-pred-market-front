import { Routes, Route } from 'react-router-dom';
import Layout from '@/components/Layout/Layout';
import MarketsList from '@/components/Markets/MarketsList';
import MarketDetail from '@/components/Markets/MarketDetail';
import CreateMarket from '@/components/Markets/CreateMarket';
import Portfolio from '@/components/Portfolio/Portfolio';
import AdminResolve from '@/components/Admin/AdminResolve';
import NotFound from '@/components/Shared/NotFound';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}> 
        <Route index element={<MarketsList />} />
        <Route path="markets" element={<MarketsList />} />
        <Route path="markets/:eventId" element={<MarketDetail />} />
        <Route path="create" element={<CreateMarket />} />
        <Route path="portfolio" element={<Portfolio />} />
        <Route path="admin/resolve" element={<AdminResolve />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
