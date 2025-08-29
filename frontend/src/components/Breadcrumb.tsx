'use client';

import Link from 'next/link';
import { ChevronRightIcon, HomeIcon } from '@heroicons/react/24/outline';

interface BreadcrumbItem {
  name: string;
  href?: string;
  current?: boolean;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export default function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav className="flex mb-6" aria-label="Breadcrumb">
      <ol className="inline-flex items-center space-x-1 md:space-x-2 rtl:space-x-reverse">
        {/* Home link */}
        <li className="inline-flex items-center">
          <Link
            href="/"
            className="inline-flex items-center text-sm font-medium text-tech-dark-400 hover:text-tech-cyan-400 transition-colors"
          >
            <HomeIcon className="w-3 h-3 me-2.5" />
            主页
          </Link>
        </li>
        
        {items.map((item, index) => (
          <li key={index}>
            <div className="flex items-center">
              <ChevronRightIcon className="rtl:rotate-180 w-3 h-3 text-tech-dark-500 mx-1" />
              {item.href && !item.current ? (
                <Link
                  href={item.href}
                  className="ms-1 text-sm font-medium text-tech-dark-400 hover:text-tech-cyan-400 md:ms-2 transition-colors"
                >
                  {item.name}
                </Link>
              ) : (
                <span className="ms-1 text-sm font-medium text-tech-cyan-300 md:ms-2" aria-current="page">
                  {item.name}
                </span>
              )}
            </div>
          </li>
        ))}
      </ol>
    </nav>
  );
}