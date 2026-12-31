'use client';
import {
  createContext, useContext, useState, ReactNode,
  InputHTMLAttributes, TextareaHTMLAttributes, ButtonHTMLAttributes,
} from 'react';
import { X, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

// ---------- Toast ----------
type Toast = { id: string; msg: string; type: 'success' | 'error' };
const ToastContext = createContext<{ show: (msg: string, type?: 'success' | 'error') => void }>({
  show: () => {},
});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const show = (msg: string, type: 'success' | 'error' = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  };
  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              'flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl animate-slide-up',
              t.type === 'error' ? 'bg-red-500' : 'bg-emerald-500'
            )}
          >
            {t.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
            {t.msg}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
export const useToast = () => useContext(ToastContext);

// ---------- Button ----------
interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
}
export function Button({
  variant = 'primary', size = 'md', className, children, ...rest
}: BtnProps) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]';
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2.5 text-sm', lg: 'px-6 py-3 text-base' };
  const variants = {
    primary: 'bg-gradient-to-r from-electric-500 to-violet-500 hover:from-electric-600 hover:to-violet-600 text-white shadow-lg shadow-electric-500/20',
    secondary: 'bg-navy-700 hover:bg-navy-600 text-white dark:bg-navy-700',
    ghost: 'hover:bg-navy-700/50 text-slate-700 dark:text-slate-200',
    danger: 'bg-red-500 hover:bg-red-600 text-white',
    outline: 'border border-navy-600 hover:bg-navy-700/50 text-slate-700 dark:text-slate-200',
  };
  return (
    <button className={cn(base, sizes[size], variants[variant], className)} {...rest}>
      {children}
    </button>
  );
}

// ---------- Input ----------
export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'w-full rounded-xl border border-navy-600 bg-white/5 px-4 py-2.5 text-sm outline-none transition-all',
        'placeholder:text-slate-500 focus:border-electric-500 focus:ring-2 focus:ring-electric-500/20',
        'text-slate-900 dark:text-white',
        className
      )}
      {...rest}
    />
  );
}

export function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        'w-full rounded-xl border border-navy-600 bg-white/5 px-4 py-2.5 text-sm outline-none transition-all',
        'placeholder:text-slate-500 focus:border-electric-500 focus:ring-2 focus:ring-electric-500/20',
        'text-slate-900 dark:text-white',
        className
      )}
      rows={3}
      {...rest}
    />
  );
}

export function Select({ className, children, ...rest }: any) {
  return (
    <select
      className={cn(
        'w-full rounded-xl border border-navy-600 bg-white/5 px-4 py-2.5 text-sm outline-none',
        'focus:border-electric-500 focus:ring-2 focus:ring-electric-500/20',
        'text-slate-900 dark:text-white',
        className
      )}
      {...rest}
    >
      {children}
    </select>
  );
}

// ---------- Card ----------
export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-navy-700/60 bg-white/5 p-5 backdrop-blur-sm dark:bg-navy-800/60',
        className
      )}
    >
      {children}
    </div>
  );
}

// ---------- Badge ----------
export function Badge({
  children, color = 'blue', className,
}: { children: ReactNode; color?: 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'gray'; className?: string }) {
  const colors = {
    blue: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    green: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    red: 'bg-red-500/15 text-red-400 border-red-500/30',
    yellow: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
    purple: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
    gray: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
  };
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium', colors[color], className)}>
      {children}
    </span>
  );
}

// ---------- Modal ----------
export function Modal({
  open, onClose, title, children,
}: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-navy-700 bg-navy-900 p-6 shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold">{title}</h3>
          <button onClick={onClose} className="rounded-lg p-1 hover:bg-navy-700">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ---------- EmptyState ----------
export function EmptyState({
  icon, title, description, action,
}: { icon?: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-navy-700 p-12 text-center">
      {icon && <div className="mb-3 text-slate-400">{icon}</div>}
      <h3 className="mb-1 font-semibold">{title}</h3>
      {description && <p className="mb-4 text-sm text-slate-400">{description}</p>}
      {action}
    </div>
  );
}
