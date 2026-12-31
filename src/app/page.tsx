'use client';
import Link from 'next/link';
import {
  BookOpen, Timer, Trophy, Library, BarChart3, Shield, ArrowLeft, Sparkles,
} from 'lucide-react';
import { useI18n } from '@/context/I18nContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui';

export default function LandingPage() {
  const { t, locale, setLocale } = useI18n();
  const { user } = useAuth();

  const features = [
    { icon: BookOpen, title: t('f1.title'), desc: t('f1.desc') },
    { icon: Timer, title: t('f2.title'), desc: t('f2.desc') },
    { icon: Trophy, title: t('f3.title'), desc: t('f3.desc') },
    { icon: Library, title: t('f4.title'), desc: t('f4.desc') },
    { icon: BarChart3, title: t('f5.title'), desc: t('f5.desc') },
    { icon: Shield, title: t('f6.title'), desc: t('f6.desc') },
  ];

  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-0 right-1/4 h-96 w-96 rounded-full bg-electric-500/20 blur-[120px]" />
        <div className="absolute bottom-0 left-1/4 h-96 w-96 rounded-full bg-violet-500/20 blur-[120px]" />
      </div>

      {/* Nav */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-electric-500 to-violet-500 font-bold text-white">
            A
          </div>
          <span className="text-lg font-extrabold tracking-tight">{t('brand')}</span>
        </Link>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
            className="rounded-lg border border-navy-700 px-3 py-1.5 text-sm hover:bg-navy-800"
          >
            {locale === 'ar' ? 'EN' : 'ع'}
          </button>
          {user ? (
            <Link href="/dashboard">
              <Button size="sm">{t('dashboard')}</Button>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">{t('login')}</Button>
              </Link>
              <Link href="/register">
                <Button size="sm">{t('register')}</Button>
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-6 pt-16 pb-24 text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-electric-500/30 bg-electric-500/10 px-4 py-1.5 text-sm text-electric-400">
          <Sparkles size={14} />
          {t('tagline')}
        </div>
        <h1 className="mx-auto max-w-3xl bg-gradient-to-br from-white via-slate-200 to-slate-400 bg-clip-text text-5xl font-extrabold leading-tight text-transparent sm:text-6xl md:text-7xl">
          {t('hero.title')}
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
          {t('hero.sub')}
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link href="/register">
            <Button size="lg">
              {t('hero.cta.start')}
              <ArrowLeft size={18} className={locale === 'en' ? 'rotate-180' : ''} />
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="lg">{t('hero.cta.login')}</Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">{t('features.title')}</h2>
          <p className="mt-3 text-slate-400">{t('features.sub')}</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="group rounded-2xl border border-navy-700/60 bg-white/[0.03] p-6 transition-all hover:border-electric-500/40 hover:bg-white/[0.06]"
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-electric-500/20 to-violet-500/20 text-electric-400 group-hover:scale-110 transition-transform">
                  <Icon size={22} />
                </div>
                <h3 className="mb-1.5 font-bold">{f.title}</h3>
                <p className="text-sm leading-relaxed text-slate-400">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-6 py-20">
        <div className="relative overflow-hidden rounded-3xl border border-electric-500/30 bg-gradient-to-br from-electric-500/10 via-violet-500/10 to-transparent p-10 text-center sm:p-16">
          <h2 className="text-3xl font-bold sm:text-4xl">{t('cta.title')}</h2>
          <p className="mt-3 text-slate-400">{t('cta.sub')}</p>
          <Link href="/register" className="mt-8 inline-block">
            <Button size="lg">{t('hero.cta.start')}</Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-navy-800 py-8">
        <div className="mx-auto max-w-7xl px-6 text-center text-sm text-slate-500">
          <p>© {new Date().getFullYear()} {t('brand')} — {t('footer.rights')}</p>
          <p className="mt-1">{t('footer.dev')}</p>
        </div>
      </footer>
    </main>
  );
}
