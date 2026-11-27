import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { 
  ShoppingBag, 
  Package, 
  Layers, 
  ClipboardList, 
  LogOut, 
  Menu, 
  X, 
  User as UserIcon, 
  ShieldCheck 
} from 'lucide-react';

export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/login');
    } catch (err) {
      toast.error('Failed to logout');
    }
  };

  const navLinkClasses = ({ isActive }) =>
    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-700 text-white shadow-sm'
        : 'text-indigo-100 hover:bg-indigo-600 hover:text-white'
    }`;

  const mobileNavLinkClasses = ({ isActive }) =>
    `block px-3 py-2 rounded-md text-base font-medium transition-colors ${
      isActive
        ? 'bg-indigo-700 text-white'
        : 'text-indigo-100 hover:bg-indigo-600 hover:text-white'
    }`;

  return (
    <nav className="bg-indigo-600 text-white shadow-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <Link to="/products" className="flex items-center gap-2 text-xl font-bold tracking-tight">
              <ShoppingBag className="w-6 h-6 text-amber-300" />
              <span>MiniStore</span>
            </Link>
          </div>

          {/* Desktop Nav Items */}
          {isAuthenticated && (
            <div className="hidden md:flex items-center space-x-1">
              <NavLink to="/products" className={navLinkClasses}>
                Products
              </NavLink>
              <NavLink to="/orders" className={navLinkClasses}>
                My Orders
              </NavLink>

              {/* Admin-only links */}
              {isAdmin && (
                <div className="flex items-center space-x-1 pl-3 border-l border-indigo-500/60 ml-2">
                  <span className="text-xs uppercase tracking-wider text-indigo-200 font-semibold px-2 py-0.5 bg-indigo-800/60 rounded">
                    Admin
                  </span>
                  <NavLink to="/admin/products" className={navLinkClasses}>
                    Manage Products
                  </NavLink>
                  <NavLink to="/admin/categories" className={navLinkClasses}>
                    Categories
                  </NavLink>
                  <NavLink to="/admin/orders" className={navLinkClasses}>
                    All Orders
                  </NavLink>
                </div>
              )}
            </div>
          )}

          {/* Desktop Right Side Auth / User badge */}
          <div className="hidden md:flex items-center space-x-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-indigo-700/60 px-3 py-1.5 rounded-full border border-indigo-500/50 text-sm">
                  {isAdmin ? (
                    <ShieldCheck className="w-4 h-4 text-amber-300" />
                  ) : (
                    <UserIcon className="w-4 h-4 text-indigo-200" />
                  )}
                  <span className="font-medium truncate max-w-[140px]">{user?.name}</span>
                  <span className="text-xs px-1.5 py-0.5 rounded bg-indigo-800 text-indigo-200 uppercase font-semibold">
                    {user?.role}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium text-indigo-100 hover:bg-rose-600 hover:text-white transition"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-md text-sm font-medium text-white hover:bg-indigo-700 transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1.5 rounded-md text-sm font-medium bg-amber-400 text-gray-900 hover:bg-amber-300 font-semibold shadow-sm transition"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger button */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md text-indigo-200 hover:text-white hover:bg-indigo-700 focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-indigo-700 bg-indigo-800 px-4 pt-3 pb-5 space-y-2">
          {isAuthenticated ? (
            <>
              <div className="flex items-center justify-between pb-3 border-b border-indigo-700">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-full bg-indigo-700 text-amber-300">
                    {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <UserIcon className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white leading-tight">{user?.name}</div>
                    <div className="text-xs text-indigo-300">{user?.email}</div>
                  </div>
                </div>
                <span className="text-xs px-2 py-0.5 rounded bg-indigo-900 text-amber-300 font-bold uppercase">
                  {user?.role}
                </span>
              </div>

              <div className="space-y-1 pt-1">
                <NavLink
                  to="/products"
                  onClick={() => setMobileMenuOpen(false)}
                  className={mobileNavLinkClasses}
                >
                  Products
                </NavLink>
                <NavLink
                  to="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className={mobileNavLinkClasses}
                >
                  My Orders
                </NavLink>

                {isAdmin && (
                  <div className="pt-2 border-t border-indigo-700/60 mt-2">
                    <div className="text-xs font-semibold uppercase tracking-wider text-indigo-300 px-3 py-1">
                      Admin Management
                    </div>
                    <NavLink
                      to="/admin/products"
                      onClick={() => setMobileMenuOpen(false)}
                      className={mobileNavLinkClasses}
                    >
                      Manage Products
                    </NavLink>
                    <NavLink
                      to="/admin/categories"
                      onClick={() => setMobileMenuOpen(false)}
                      className={mobileNavLinkClasses}
                    >
                      Manage Categories
                    </NavLink>
                    <NavLink
                      to="/admin/orders"
                      onClick={() => setMobileMenuOpen(false)}
                      className={mobileNavLinkClasses}
                    >
                      All Orders
                    </NavLink>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-indigo-700">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium bg-rose-600 text-white hover:bg-rose-700 transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center w-full px-4 py-2.5 rounded-md text-sm font-medium bg-indigo-700 text-white hover:bg-indigo-600 transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center w-full px-4 py-2.5 rounded-md text-sm font-medium bg-amber-400 text-gray-900 font-semibold hover:bg-amber-300 transition"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};
