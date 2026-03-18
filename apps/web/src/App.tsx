import { Routes, Route } from 'react-router';
import { AppLayout } from './components/layout/AppLayout';
import DashboardPage from './pages/DashboardPage';
import ComponentsPage from './pages/ComponentsPage';
import ComponentDetailPage from './pages/ComponentDetailPage';

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/components" element={<ComponentsPage />} />
        <Route path="/components/:id" element={<ComponentDetailPage />} />
        <Route path="/consumables" element={<div>Consumables</div>} />
        <Route path="/consumables/:id" element={<div>Consumable Detail</div>} />
        <Route path="/equipment" element={<div>Equipment</div>} />
        <Route path="/equipment/:id" element={<div>Equipment Detail</div>} />
        <Route path="/projects" element={<div>Projects</div>} />
        <Route path="/projects/:id" element={<div>Project Detail</div>} />
        <Route path="/locations" element={<div>Locations</div>} />
        <Route path="/locations/:id" element={<div>Location Detail</div>} />
        <Route path="/scan" element={<div>QR Scanner</div>} />
        <Route path="/import" element={<div>Import</div>} />
        <Route path="/suppliers" element={<div>Supplier Search</div>} />
      </Routes>
    </AppLayout>
  );
}
