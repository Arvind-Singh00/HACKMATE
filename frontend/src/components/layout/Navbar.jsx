import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Menu, X, ChevronDown, Users, Search, Trophy, LogOut, User, Layers } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import useNotifStore from '../../store/notifStore';
import Button from '../ui/Button';
import { cn } from '../../utils/cn';

export default function Navbar() {
  const { isLoggedIn, user, logout } = useAuthStore();
  const unreadCount = useNotifStore((s) => s.unreadCount);
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate('/');
  };

  const navLinks = user?.accountType === 'organizer' 
    ? [ { to: '/organizer/dashboard', label: 'Organizer Dashboard', icon: Trophy } ]
    : [
        { to: '/browse', label: 'Browse', icon: Search },
        { to: '/hackathons', label: 'Hackathons', icon: Trophy },
        { to: '/teams', label: 'Teams', icon: Layers },
      ];

  return (
    <nav className="sticky top-0 z-40 glass border-b border-white/[0.06] backdrop-blur-2xl">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-lg shadow-primary-500/20">
              <Users className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold gradient-text">HackMate</span>
          </Link>

          {/* Desktop Nav */}
          {isLoggedIn ? (
            <>
              {/* Nav Links */}
              <div className="hidden md:flex items-center gap-1">
                {navLinks.map(({ to, label, icon: Icon }) => (
                  <Link
                    key={to}
                    to={to}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-dark-300 hover:text-dark-100 hover:bg-dark-800/50 rounded-lg transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </Link>
                ))}
              </div>

              {/* Right Section */}
              <div className="hidden md:flex items-center gap-3">
                {/* Notification Bell */}
                <Link
                  to="/notifications"
                  className="relative p-2 rounded-lg hover:bg-dark-800/50 text-dark-400 hover:text-dark-200 transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-primary-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-lg shadow-primary-500/40">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                {/* Avatar Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-dark-800/50 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-sm font-bold">
                      {user?.name?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                    <ChevronDown className={cn(
                      'w-4 h-4 text-dark-400 transition-transform',
                      dropdownOpen && 'rotate-180'
                    )} />
                  </button>

                  {dropdownOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setDropdownOpen(false)}
                      />
                      <div className="absolute right-0 mt-2 w-52 bg-dark-900 border border-dark-700 rounded-xl shadow-2xl shadow-black/50 p-1.5 z-50 animate-fade-in">
                        <div className="px-3 py-2 border-b border-dark-700 mb-1">
                          <p className="text-sm font-medium text-dark-100 truncate">{user?.name}</p>
                          <p className="text-xs text-dark-400 truncate">{user?.email}</p>
                        </div>
                        <Link
                          to="/profile"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-sm text-dark-300 hover:text-dark-100 hover:bg-dark-700/50 rounded-lg transition-colors"
                        >
                          <User className="w-4 h-4" /> Profile
                        </Link>
                        {user?.accountType !== 'organizer' && (
                          <Link
                            to="/teams"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 text-sm text-dark-300 hover:text-dark-100 hover:bg-dark-700/50 rounded-lg transition-colors"
                          >
                            <Layers className="w-4 h-4" /> My Teams
                          </Link>
                        )}
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                        >
                          <LogOut className="w-4 h-4" /> Logout
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </>
          ) : (
            /* Unauthenticated */
            <div className="hidden md:flex items-center gap-3">
              <Link to="/login">
                <Button variant="ghost" size="sm">Login</Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">Get Started</Button>
              </Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-dark-800/50 text-dark-300"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/[0.06] animate-fade-in">
          <div className="px-4 py-3 space-y-1">
            {isLoggedIn ? (
              <>
                {navLinks.map(({ to, label, icon: Icon }) => (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-dark-300 hover:text-dark-100 hover:bg-dark-800/50 rounded-lg transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </Link>
                ))}
                <Link
                  to="/notifications"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-dark-300 hover:text-dark-100 hover:bg-dark-800/50 rounded-lg transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  Notifications
                  {unreadCount > 0 && (
                    <span className="ml-auto w-5 h-5 bg-primary-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-dark-300 hover:text-dark-100 hover:bg-dark-800/50 rounded-lg transition-colors"
                >
                  <User className="w-4 h-4" />
                  Profile
                </Link>
                <button
                  onClick={() => { handleLogout(); setMobileOpen(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="ghost" size="md" className="w-full justify-center">Login</Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  <Button variant="primary" size="md" className="w-full justify-center">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
