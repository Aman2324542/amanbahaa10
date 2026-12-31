'use client';
import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/I18nContext';
import { useToast } from '@/components/ui';
import { Button, Input, Card } from '@/components/ui';
import { LogIn } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email || !password) {
      toast.show(t('error'), 'error');
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
      toast.show(t('success'), 'success');
      router.push('/dashboard');
    } catch {
      toast.show(t('auth.loginFailed'), 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-electric-500 to-violet-500">
            <LogIn size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold">{t('login')}</h1>
            <p className="text-sm text-slate-400">{t('brand')}</p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium">{t('email')}</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">{t('password')}</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? t('loading') : t('submit')}
          </Button>
        </form>

        <div className="mt-6 rounded-xl border border-navy-700/60 bg-navy-800/50 p-3 text-xs">
          <p className="mb-1 font-semibold text-electric-400">{t('auth.demoNote')}:</p>
          <p className="font-mono">student@amanbahaa10.com / student123</p>
          <p className="font-mono">admin@amanbahaa10.com / admin123</p>
        </div>

        <p className="mt-6 text-center text-sm text-slate-400">
          {t('auth.noAccount')}{' '}
          <Link href="/register" className="text-electric-400 hover:underline">
            {t('register')}
          </Link>
        </p>
      </Card>
    </main>
  );
}
