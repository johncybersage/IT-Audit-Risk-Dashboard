import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, ScrollText, ShieldAlert,
  Database, FileBarChart2, Shield,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/',              label: 'Audit Overview',         icon: LayoutDashboard },
  { to: '/access-logs',  label: 'Access Control Logs',    icon: ScrollText },
  { to: '/violations',   label: 'Security Violations',    icon: ShieldAlert },
  { to: '/sql-queries',  label: 'Audit Query Engine',     icon: Database },
  { to: '/audit-summary',label: 'Risk & Findings Report', icon: FileBarChart2 },
];

const Sidebar = () => (
  <aside className="w-60 min-h-screen bg-slate-900 border-r border-slate-800 flex flex-col">
    {/* Brand */}
    <div className="px-6 py-5 border-b border-slate-800 flex items-center gap-3">
      <Shield size={22} className="text-blue-400" />
      <div>
        <div className="text-white font-bold text-sm leading-tight">IT Infrastructure</div>
        <div className="text-slate-500 text-xs">Audit & Compliance Hub</div>
      </div>
    </div>

    {/* Nav */}
    <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive
                ? 'bg-blue-600/20 text-blue-300 border border-blue-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`
          }
        >
          <Icon size={16} />
          {label}
        </NavLink>
      ))}
    </nav>

    <div className="px-6 py-4 border-t border-slate-800 text-slate-600 text-xs">
      Portfolio Project · IT Audit 2025
    </div>
  </aside>
);

export default Sidebar;
