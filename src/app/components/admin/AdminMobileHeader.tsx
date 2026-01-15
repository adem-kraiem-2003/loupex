'use client';

import { memo, useState } from 'react';
import OptimizedImage from '../OptimizedImage';
import { Menu, X, LogOut, Shield } from 'lucide-react';
import { signOut } from 'next-auth/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Package, BarChart2, Users, ShoppingBag, Settings, Star } from 'lucide-react';

interface AdminMobileHeaderProps {
  userEmail: string;
  timeLeft: number;
}

const menuItems = [
  { name: 'Dashboard', icon: BarChart2, href: '/admin/dashboard' },
  { name: 'Produits', icon: Package, href: '/admin/products' },
  { name: 'Top Ventes', icon: Star, href: '/admin/vrvente' },
  { name: 'Commandes', icon: ShoppingBag, href: '/admin/orders' },
  { name: 'Utilisateurs', icon: Users, href: '/admin/users' },
  { name: 'Paramètres', icon: Settings, href: '/admin/parametres' },
];

function AdminMobileHeader({ userEmail, timeLeft }: AdminMobileHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const handleLogout = () => {
    if (confirm('Quitter le mode administrateur ?')) {
      signOut({ callbackUrl: '/home' });
    }
  };

  return (
    <>
      {/* Header Mobile */}
      <div className="md:hidden bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 py-4">
          {/* Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 text-gray-600 hover:text-gray-900"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* Logo & Title */}
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-green-600" />
            <span className="font-semibold text-gray-900">Admin</span>
          </div>

          {/* Timer */}
          <div className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">
            {minutes}:{String(seconds).padStart(2, '0')}
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {menuOpen && (
          <div className="border-t border-gray-200 bg-white">
            <nav className="p-4 space-y-2">
              {menuItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                    onClick={() => setMenuOpen(false)}
                  >
                    <item.icon size={18} />
                    <span className="font-medium text-sm">{item.name}</span>
                  </Link>
                );
              })}
              <button
                onClick={() => {
                  handleLogout();
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors mt-4 border-t border-gray-200"
              >
                <LogOut size={18} />
                <span className="font-medium text-sm">Déconnexion</span>
              </button>
            </nav>
          </div>
        )}
      </div>
    </>
  );
}

export default memo(AdminMobileHeader);