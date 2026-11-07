"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Activity, LayoutDashboard, Lightbulb, MonitorPlay, AlertTriangle, Map, Save, Accessibility, BrainCircuit, Settings } from 'lucide-react';

const routes = [
  { name: 'Home', path: '/', icon: Home },
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Analyzer', path: '/analyzer', icon: Activity },
  { name: 'AI Suggestions', path: '/ai-suggestions', icon: Lightbulb },
  { name: 'Simulations', path: '/simulations', icon: MonitorPlay },
  { name: 'Smart Fix Center', path: '/smart-fix-center', icon: BrainCircuit },
  { name: 'Journey Map', path: '/journey-map', icon: Map },
  { name: 'Saved Reports', path: '/saved-reports', icon: Save },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 h-screen bg-zinc-900 text-white flex flex-col border-r border-zinc-800 fixed left-0 top-0">
      <div className="p-6">
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
          AccessiGen AI
        </h1>
      </div>
      <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
        {routes.map((route) => {
          const isActive = pathname === route.path;
          const Icon = route.icon;
          return (
            <Link
              key={route.path}
              href={route.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
              }`}
            >
              <Icon size={20} />
              <span className="font-medium">{route.name}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
