'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

interface ThemeToggleButtonProps {
  className?: string;
  label?: string;
}

export const ThemeToggleButton = ({
  className = '',
  label = 'Toggle Theme',
}: ThemeToggleButtonProps) => {
  const { resolvedTheme, setTheme } = useTheme();

  const handleToggle = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={label}
      aria-label={label}
      className={
        className ||
        'flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs transition hover:border-blue-300 hover:text-blue-600 sm:h-9 sm:w-9 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:border-blue-400 dark:hover:text-blue-400'
      }
    >
      <Moon size={14} className="block dark:hidden" />
      <Sun size={14} className="hidden text-amber-400 dark:block" />
    </button>
  );
};
