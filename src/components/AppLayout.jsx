import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Apple, Dumbbell, BrainCircuit, BarChart3,
  CreditCard, Settings, Bell, Menu, X, LogOut, ChevronRight,
  Zap, User
} from 'lucide-react';

/* ── notification seed data ── */
const NOTIFICATIONS = [
  { id: 1, icon: '🏋️', title: 'Workout Reminder', body: 'Time for your daily upper-body session.', time: '8 min ago', unread: true },
  { id: 2, icon: '🥗', title: 'Meal Log', body: 'Don\'t forget to log your lunch!', time: '2 h ago', unread: true },
  { id: 3, icon: '🧠', title: 'Brain Game', body: 'Daily mental wellness score saved.', time: 'Yesterday', unread: false },
];

/* ── nav items ── */
const NAV = [
  { name: 'Dashboard',      path: '/dashboard',       icon: LayoutDashboard },
  { name: 'Diet Plan',      path: '/diet-plan',        icon: Apple           },
  { name: 'Workouts',       path: '/workout-plans',    icon: Dumbbell        },
  { name: 'Mental Wellness',path: '/mental-wellness',  icon: BrainCircuit    },
  { name: 'Analytics',      path: '/analytics',        icon: BarChart3       },
  { name: 'View Plans',     path: '/plans',            icon: CreditCard      },
];

/* ── avatar helper ── */
const Avatar = ({ user, size = 'md', className = '' }) => {
  const dims = size === 'sm' ? 'w-8 h-8 text-sm' : size === 'lg' ? 'w-14 h-14 text-2xl' : 'w-10 h-10 text-base';
  return user?.profilePicture
    ? <img src={user.profilePicture} alt="avatar" className={`${dims} rounded-full object-cover border-2 border-primary-500/40 shadow-lg ${className}`} />
    : (
      <div className={`${dims} rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-cyan-400 flex items-center justify-center text-white font-black shadow-lg shadow-indigo-500/30 ${className}`}>
        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
      </div>
    );
};

export { Avatar };

/* ═══════════════════════════════════════════════
   MAIN LAYOUT
   ═══════════════════════════════════════════════ */
const AppLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen]       = useState(false);
  const [notifOpen,   setNotifOpen]         = useState(false);
  const [profileOpen, setProfileOpen]       = useState(false);
  const [unread, setUnread] = useState(NOTIFICATIONS.filter(n => n.unread).length);
  const notifRef   = useRef(null);
  const profileRef = useRef(null);

  /* close dropdowns on outside click */
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current   && !notifRef.current.contains(e.target))   setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markAllRead = () => setUnread(0);

  const isActive = (path) => location.pathname === path;

  const getPageTitle = () => {
    const found = NAV.find(n => n.path === location.pathname);
    if (found) return found.name;
    if (location.pathname === '/profile')  return 'My Profile';
    if (location.pathname === '/settings') return 'Settings';
    return 'FitOrb';
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row overflow-hidden" style={{background:'var(--color-surface-0)'}}>

      {/* ── MOBILE TOPBAR ── */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 border-b" style={{background:'var(--color-surface-1)', borderColor:'var(--color-surface-border)'}}>
        <span className="text-xl font-black text-gradient-brand font-display tracking-tight">FitOrb</span>
        <div className="flex items-center gap-3">
          <button onClick={() => { setNotifOpen(o => !o); setProfileOpen(false); }} className="relative p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all">
            <Bell size={20} />
            {unread > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />}
          </button>
          <button onClick={() => setSidebarOpen(o => !o)} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all">
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* ── SIDEBAR ── */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col w-64 border-r transition-transform duration-300 ease-in-out
                    md:relative md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{background:'var(--color-surface-1)', borderColor:'var(--color-surface-border)'}}
      >
        {/* Logo */}
        <div className="px-6 pt-7 pb-5 hidden md:flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-brand flex items-center justify-center shadow-lg shadow-indigo-500/40">
            <Zap size={16} className="text-white" fill="currentColor" />
          </div>
          <span className="text-xl font-black text-gradient-brand font-display tracking-tight">FitOrb</span>
        </div>

        {/* User mini-card */}
        <div className="mx-3 mb-4 p-3 rounded-2xl flex items-center gap-3" style={{background:'var(--color-surface-3)'}}>
          <Avatar user={user} size="md" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-100 truncate">{user?.name || 'User'}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
          <Link to="/profile" onClick={() => setSidebarOpen(false)} className="text-slate-500 hover:text-indigo-400 transition-colors p-1 rounded-lg hover:bg-indigo-500/10">
            <ChevronRight size={14} />
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 space-y-1 pb-4">
          <p className="section-label px-3 pt-2 pb-3">Main Menu</p>
          {NAV.map(({ name, path, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              onClick={() => setSidebarOpen(false)}
              className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group
                         ${isActive(path)
                           ? 'bg-indigo-500/15 text-indigo-300 nav-active'
                           : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
            >
              <Icon size={18} className={isActive(path) ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'} />
              {name}
              {isActive(path) && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400" />}
            </Link>
          ))}

          <div className="h-px my-3" style={{background:'var(--color-surface-border)'}} />
          <p className="section-label px-3 pb-3">Account</p>

          <Link to="/profile"  onClick={() => setSidebarOpen(false)}
            className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${isActive('/profile') ? 'bg-indigo-500/15 text-indigo-300 nav-active' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}>
            <User size={18} className={isActive('/profile') ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'} />
            Profile
          </Link>
          <Link to="/settings" onClick={() => setSidebarOpen(false)}
            className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${isActive('/settings') ? 'bg-indigo-500/15 text-indigo-300 nav-active' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}>
            <Settings size={18} className={isActive('/settings') ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'} />
            Settings
          </Link>
        </nav>

        {/* Logout */}
        <div className="p-3 border-t" style={{borderColor:'var(--color-surface-border)'}}>
          <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all">
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <div className="flex-1 flex flex-col h-[calc(100vh-57px)] md:h-screen overflow-hidden">

        {/* TOPBAR (desktop) */}
        <header className="hidden md:flex items-center justify-between px-8 py-4 border-b sticky top-0 z-40 backdrop-blur-xl"
          style={{background:'rgba(10,14,26,.8)', borderColor:'var(--color-surface-border)'}}>
          <div>
            <h1 className="text-base font-bold text-slate-200">{getPageTitle()}</h1>
            <p className="text-xs text-slate-500 mt-0.5">{new Date().toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' })}</p>
          </div>

          <div className="flex items-center gap-3">

            {/* Notification button */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => { setNotifOpen(o => !o); setProfileOpen(false); }}
                className="relative p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all border border-transparent hover:border-white/10"
              >
                <Bell size={19} />
                {unread > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500">
                    <span className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-70" />
                  </span>
                )}
              </button>

              {/* Notification Panel */}
              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 card shadow-2xl shadow-black/40 animate-slide-up overflow-hidden z-50">
                  <div className="flex items-center justify-between px-4 py-3 border-b" style={{borderColor:'var(--color-surface-border)'}}>
                    <span className="font-bold text-slate-200">Notifications</span>
                    <button onClick={markAllRead} className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y" style={{divideColor:'var(--color-surface-border)'}}>
                    {NOTIFICATIONS.map(n => (
                      <div key={n.id} className={`flex gap-3 px-4 py-3 hover:bg-white/3 transition-colors cursor-pointer ${n.unread ? 'bg-indigo-500/5' : ''}`}>
                        <span className="text-xl leading-none mt-0.5">{n.icon}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-200">{n.title}</p>
                          <p className="text-xs text-slate-400 truncate">{n.body}</p>
                          <p className="text-xs text-slate-600 mt-1">{n.time}</p>
                        </div>
                        {n.unread && <span className="w-2 h-2 rounded-full bg-indigo-400 mt-1.5 flex-shrink-0" />}
                      </div>
                    ))}
                  </div>
                  <div className="px-4 py-2.5 border-t" style={{borderColor:'var(--color-surface-border)'}}>
                    <button className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold w-full text-center transition-colors">View all notifications</button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => { setProfileOpen(o => !o); setNotifOpen(false); }}
                className="flex items-center gap-2.5 pl-3 pr-2 py-1.5 rounded-xl transition-all border hover:bg-white/5"
                style={{borderColor:'var(--color-surface-border)'}}
              >
                <div className="text-right hidden lg:block">
                  <p className="text-sm font-bold text-slate-200 leading-tight">{user?.name?.split(' ')[0]}</p>
                  <p className="text-xs text-indigo-400 leading-tight">BMI {user?.bmi?.toFixed(1) || '—'}</p>
                </div>
                <Avatar user={user} size="sm" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 card shadow-2xl shadow-black/40 animate-slide-up overflow-hidden z-50">
                  <div className="px-4 py-3 border-b" style={{borderColor:'var(--color-surface-border)'}}>
                    <p className="font-bold text-slate-200 text-sm truncate">{user?.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                  </div>
                  <div className="py-1">
                    <Link to="/profile"  onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-all">
                      <User size={15} className="text-slate-500" /> My Profile
                    </Link>
                    <Link to="/settings" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-all">
                      <Settings size={15} className="text-slate-500" /> Settings
                    </Link>
                  </div>
                  <div className="border-t py-1" style={{borderColor:'var(--color-surface-border)'}}>
                    <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all">
                      <LogOut size={15} /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 md:p-8">
            {children}
          </div>
        </main>
      </div>

      {/* Sidebar overlay (mobile) */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  );
};

export default AppLayout;
