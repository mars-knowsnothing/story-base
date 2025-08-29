'use client';

import Link from 'next/link';
import { SparklesIcon, PlusIcon, ArrowRightIcon } from '@heroicons/react/24/outline';

interface QuickActionProps {
  className?: string;
}

export default function QuickActions({ className = '' }: QuickActionProps) {
  return (
    <div className={`bg-tech-dark-800/50 rounded-lg border border-tech-dark-600 p-4 ${className}`}>
      <h3 className="text-sm font-medium text-tech-cyan-300 mb-3 flex items-center">
        <SparklesIcon className="h-4 w-4 mr-2" />
        快速操作
      </h3>
      <div className="space-y-2">
        <Link
          href="/create"
          className="flex items-center justify-between p-2 text-sm text-tech-dark-200 hover:text-tech-green-300 hover:bg-tech-green-500/5 rounded-md transition-all duration-200 group"
        >
          <span>AI创建故事</span>
          <ArrowRightIcon className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>
        <Link
          href="/characters"
          className="flex items-center justify-between p-2 text-sm text-tech-dark-200 hover:text-tech-purple-300 hover:bg-tech-purple-500/5 rounded-md transition-all duration-200 group"
        >
          <span>管理角色</span>
          <ArrowRightIcon className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>
        <Link
          href="/settings"
          className="flex items-center justify-between p-2 text-sm text-tech-dark-200 hover:text-tech-cyan-300 hover:bg-tech-cyan-500/5 rounded-md transition-all duration-200 group"
        >
          <span>故事设定</span>
          <ArrowRightIcon className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>
      </div>
    </div>
  );
}