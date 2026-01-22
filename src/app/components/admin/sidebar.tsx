'use client';

import React from 'react';
import Link from 'next/link';
import OptimizedImage from '../OptimizedImage';
import { Package, BarChart2, Users, ShoppingBag, Settings, LogOut, Star, Layers } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';

const menuItems = [
  {
    name: 'Dashboard',
    icon: BarChart2,
    href: '/admin/dashboard',
  },
  {
    name: 'Produits',
    icon: Package,
    href: '/admin/products',
  },
  {
    name: 'Catégories',
    icon: Layers,
    href: '/admin/categories-v2',
  },
  {
    name: 'Top Ventes',
    icon: Star,
    href: '/admin/vrvente',
  },
  {
    name: 'Commandes',
    icon: ShoppingBag,
    href: '/admin/orders',
  },
  {
    name: 'Utilisateurs',
    icon: Users,
    href: '/admin/users',
  },
  {
    name: 'Paramètres',
    icon: Settings,
    href: '/admin/parametres',
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <div className="w-64 bg-white border-r border-gray-200 min-h-screen">
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="p-6 border-b border-gray-200">
          <Link href="/home" className="flex items-center">
            <OptimizedImage 
              src="/56.png" 
              alt="Loupex Logo" 
              width={32} 
              height={32}
              sizes="32px"
              quality={90}
              priority={true}
            />
            <span className="ml-3 text-lg font-semibold text-gray-900">Admin</span>
          </Link>
        </div>

        {/* Menu items */}
        <nav className="flex-1 p-4 space-y-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                  isActive
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Déconnexion */}
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={() => signOut()}
            className="flex items-center gap-3 px-4 py-3 w-full text-left text-gray-600 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-colors duration-200"
          >
            <LogOut size={20} />
            <span className="font-medium">Déconnexion</span>
          </button>
        </div>
      </div>
    </div>
  );
}
