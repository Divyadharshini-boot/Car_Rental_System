import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      scrolled ? 'glass shadow-lg shadow-primary-900/20' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <span className="text-xl sm:text-3xl font-black text-primary-400">INDUS</span>
            <span className="text-xl sm:text-3xl font-black text-white">GO</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-1 lg:space-x-4">
            <NavLink to="/">Home</NavLink>
            <NavLink to="/cars">Cars</NavLink>
            <NavLink to="/offers">
              <span className="flex items-center gap-1">Offers <span className="bg-[#c4d600] text-gray-900 text-[10px] font-black px-1.5 py-0.5 rounded-full leading-none">HOT</span></span>
            </NavLink>
            {user && !isAdmin() && <NavLink to="/dashboard">Dashboard</NavLink>}
            {user && isAdmin() && <NavLink to="/admin">Admin Dashboard</NavLink>}
          </div>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-3">
                <Link to="/dashboard" className="flex items-center space-x-2 px-3 py-1.5 rounded-lg glass-light hover:bg-white/10 transition-colors cursor-pointer">
                  <div className="w-7 h-7 rounded-full bg-primary-500 flex items-center justify-center text-xs font-bold text-dark-900">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-white">{user.name}</span>
                </Link>
                <button onClick={handleLogout}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-white hover:text-primary-400 hover:bg-dark-700/50 transition-all duration-300">
                  Logout
                </button>
              </div>
            ) : (
              <Link to="/login" className="text-white hover:text-primary-400 font-medium transition-colors">
                Login / Sign up
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-dark-300 hover:text-white hover:bg-dark-700/50 transition-all">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden glass rounded-2xl mb-4 p-4 animate-slide-down">
            <div className="space-y-1">
              <MobileNavLink to="/" onClick={() => setMobileOpen(false)}>Home</MobileNavLink>
              <MobileNavLink to="/cars" onClick={() => setMobileOpen(false)}>Cars</MobileNavLink>
              <MobileNavLink to="/offers" onClick={() => setMobileOpen(false)}>🔥 Offers &amp; Promo Codes</MobileNavLink>
              {user && !isAdmin() && <MobileNavLink to="/dashboard" onClick={() => setMobileOpen(false)}>Dashboard</MobileNavLink>}
              {user && isAdmin() && <MobileNavLink to="/admin" onClick={() => setMobileOpen(false)}>Admin</MobileNavLink>}
            </div>
            <div className="mt-4 pt-4 border-t border-dark-600">
              {user ? (
                <button onClick={handleLogout}
                  className="w-full text-left px-4 py-2 rounded-lg text-dark-300 hover:text-white hover:bg-dark-700/50 transition-all">
                  Logout ({user.name})
                </button>
              ) : (
                <div className="space-y-2">
                  <Link to="/login" onClick={() => setMobileOpen(false)}
                    className="block px-4 py-2 rounded-lg text-white hover:text-primary-400 hover:bg-dark-700/50 transition-all">
                    Login / Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

const NavLink = ({ to, children }) => (
  <Link to={to}
    className="px-2 lg:px-4 py-2 rounded-lg text-sm font-medium text-white hover:text-primary-400 transition-all duration-300">
    {children}
  </Link>
);

const MobileNavLink = ({ to, onClick, children }) => (
  <Link to={to} onClick={onClick}
    className="block px-4 py-2 rounded-lg text-dark-300 hover:text-white hover:bg-dark-700/50 transition-all">
    {children}
  </Link>
);

export default Navbar;
