import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { RoutesProvider } from './context/RoutesContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { RouteCheckerPage } from './pages/RouteCheckerPage';
import { MapPage } from './pages/MapPage';
import { ComparePage } from './pages/ComparePage';
import { RainConditionsPage } from './pages/RainConditionsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <RoutesProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/checker" element={<RouteCheckerPage />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/conditions" element={<RainConditionsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </RoutesProvider>
  );
}
