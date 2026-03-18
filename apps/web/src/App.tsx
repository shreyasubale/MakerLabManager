import { Routes, Route } from 'react-router';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<div className="p-8 text-white bg-slate-900 min-h-screen">MakerLabManager</div>} />
    </Routes>
  );
}
