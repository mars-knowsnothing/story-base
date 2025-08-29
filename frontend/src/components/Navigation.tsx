'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpenIcon, Cog6ToothIcon, PencilSquareIcon, UserGroupIcon, DocumentTextIcon, HomeIcon, SparklesIcon } from '@heroicons/react/24/outline';

export default function Navigation() {
  const pathname = usePathname();

  const navItems = [
    { name: '主页', href: '/', icon: HomeIcon, isHome: true },
    { name: '故事设定', href: '/settings', icon: Cog6ToothIcon },
    { name: '角色管理', href: '/characters', icon: UserGroupIcon },
    { name: '小说分析', href: '/novels', icon: DocumentTextIcon },
    { name: '创作工具', href: '/create', icon: PencilSquareIcon },
  ];

  return (
    <nav className="bg-tech-dark-800 border-b border-tech-dark-600 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <h1 className="text-xl font-bold text-tech-cyan-400 font-tech tracking-wider">
                <span className="text-tech-cyan-300">[</span>
                Story Base
                <span className="text-tech-cyan-300">]</span>
              </h1>
            </div>
            <div className="ml-8 flex space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 relative group ${
                      isActive
                        ? 'bg-tech-dark-600 text-tech-cyan-300 border border-tech-cyan-500/30 tech-glow'
                        : 'text-tech-dark-200 hover:text-tech-cyan-400 hover:bg-tech-dark-700/50 border border-transparent hover:border-tech-dark-500'
                    }`}
                  >
                    <Icon className={`h-4 w-4 mr-2 transition-colors ${
                      isActive ? 'text-tech-cyan-400' : 'text-tech-dark-300 group-hover:text-tech-cyan-500'
                    }`} />
                    {item.name}
                    {isActive && (
                      <div className="absolute inset-0 rounded-lg bg-tech-cyan-500/5 animate-pulse-glow" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
          {/* Tech status indicator and quick actions */}
          <div className="flex items-center space-x-4">
            {/* Quick AI Generate Button */}
            {pathname !== '/create' && (
              <Link
                href="/create"
                className="inline-flex items-center px-3 py-1.5 border border-tech-green-500/50 rounded-md text-xs font-medium text-tech-green-300 bg-tech-green-500/10 hover:bg-tech-green-500/20 hover:border-tech-green-400 transition-all duration-300 tech-glow"
                title="快速创作"
              >
                <SparklesIcon className="h-3 w-3 mr-1" />
                AI创作
              </Link>
            )}
            
            {/* Status Indicator */}
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-tech-green-400 rounded-full animate-pulse" />
              <span className="text-xs text-tech-dark-300 font-mono">ONLINE</span>
            </div>
          </div>
        </div>
      </div>
      {/* Subtle gradient line */}
      <div className="h-px bg-gradient-to-r from-transparent via-tech-cyan-500/50 to-transparent" />
    </nav>
  );
}