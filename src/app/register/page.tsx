'use client';
import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/I18nContext';
import { useToast } from '@/components/ui';
import { Button, Input, Card } from '@/components/ui';
import { UserPlus } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name || !email || password.length < 6) {
      toast.show(t('error'), 'error');
      return;
    }
    setLoading(true);
    try {
      await register(name, email, password);
      toast.show(t('success'), 'success');
      router.push('/dashboard');
    } catch {
      toast.show(t('auth.registerFailed'), 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-electric-500 to-violet-500">
            <UserPlus size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold">{t('register')}</h1>
            <p className="text-sm text-slate-400">{t('brand')}</p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium">{t('name')}</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Aman Bahaa" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">{t('email')}</label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">{t('password')}</label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="6+ characters" />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? t('loading') : t('submit')}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          {t('auth.haveAccount')}{' '}
          <Link href="/login" className="text-electric-400 hover:underline">
            {t('login')}
          </Link>
        </p>
      </Card>
    </main>
  );
}
