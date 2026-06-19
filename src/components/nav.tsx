'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, PackageSearch, Settings, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Nav() {
  const pathname = usePathname();

  const links = [
    { href: '/', label: 'Diário', icon: Home },
    { href: '/plan', label: 'Planejamento', icon: Calendar },
    { href: '/products', label: 'Produtos & IA', icon: PackageSearch },
    { href: '/profile', label: 'Perfil & TMB', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 flex h-16 bg-zinc-900 border-t border-zinc-800 md:hidden">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex flex-1 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors",
                isActive ? "text-emerald-500" : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              <Icon className="h-5 w-5" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      {/* Desktop Sidebar */}
      <nav className="hidden md:flex flex-col w-64 bg-zinc-900 border-r border-zinc-800 h-screen fixed top-0 left-0">
        <div className="p-6">
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <span className="text-emerald-500">NicolasIA</span> Diet
          </h1>
        </div>
        <div className="flex-1 px-4 space-y-2">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors",
                  isActive 
                    ? "bg-emerald-500/10 text-emerald-500" 
                    : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200"
                )}
              >
                <Icon className="h-5 w-5" />
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
