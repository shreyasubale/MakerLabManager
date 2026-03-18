import { Routes, Route } from 'react-router';
import { AppLayout } from './components/layout/AppLayout';
import DashboardPage from './pages/DashboardPage';
import ComponentsPage from './pages/ComponentsPage';
import ComponentDetailPage from './pages/ComponentDetailPage';
import ConsumablesPage from './pages/ConsumablesPage';
import ConsumableDetailPage from './pages/ConsumableDetailPage';
import EquipmentPage from './pages/EquipmentPage';
import EquipmentDetailPage from './pages/EquipmentDetailPage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import LocationsPage from './pages/LocationsPage';
import LocationDetailPage from './pages/LocationDetailPage';
import ScannerPage from './pages/ScannerPage';
import ImportPage from './pages/ImportPage';
import SupplierSearchPage from './pages/SupplierSearchPage';

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/components" element={<ComponentsPage />} />
        <Route path="/components/:id" element={<ComponentDetailPage />} />
        <Route path="/consumables" element={<ConsumablesPage />} />
        <Route path="/consumables/:id" element={<ConsumableDetailPage />} />
        <Route path="/equipment" element={<EquipmentPage />} />
        <Route path="/equipment/:id" element={<EquipmentDetailPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:id" element={<ProjectDetailPage />} />
        <Route path="/locations" element={<LocationsPage />} />
        <Route path="/locations/:id" element={<LocationDetailPage />} />
        <Route path="/scan" element={<ScannerPage />} />
        <Route path="/import" element={<ImportPage />} />
        <Route path="/suppliers" element={<SupplierSearchPage />} />
      </Routes>
    </AppLayout>
  );
}
