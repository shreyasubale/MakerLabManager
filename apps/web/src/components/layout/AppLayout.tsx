import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />
      <main className="md:ml-60 pb-20 md:pb-0 p-4 md:p-6">
        {children}
      </main>
      <MobileNav />
    </div>
  );
}
