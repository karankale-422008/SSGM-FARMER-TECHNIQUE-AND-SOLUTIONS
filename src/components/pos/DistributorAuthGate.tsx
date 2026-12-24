import type { Session } from '@supabase/supabase-js';
import { CheckCircle2, Lock, LogOut, Mail, ShieldAlert, Sprout } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { useAppStore } from '../../context/AppStoreContext';
import { supabase } from '../../lib/supabase';

export function DistributorAuthGate({ children }: { children: ReactNode }) {
  const {
    loading: storeLoading,
    distributors,
    setActiveDistributorId,
    upsertDistributorForAuth,
  } = useAppStore();

  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const [form, setForm] = useState({
    shopName: '',
    ownerName: '',
    mobile: '',
    gstNo: '',
    licenseNo: '',
    address: '',
    state: 'Maharashtra',
    district: '',
    taluka: '',
    village: '',
  });

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session?.user?.user_metadata?.full_name) {
        setForm((prev) => ({
          ...prev,
          ownerName: prev.ownerName || String(data.session?.user?.user_metadata?.full_name ?? ''),
        }));
      }
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user?.user_metadata?.full_name) {
        setForm((prev) => ({
          ...prev,
          ownerName: prev.ownerName || String(nextSession.user.user_metadata.full_name ?? ''),
        }));
      }
      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const linkedDistributor = session
    ? distributors.find((d) => d.authUserId === session.user.id)
    : undefined;

  useEffect(() => {
    if (linkedDistributor?.id) {
      setActiveDistributorId(linkedDistributor.id);
    }
  }, [linkedDistributor?.id, setActiveDistributorId]);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthInfo(null);
    if (!email.trim() || password.length < 6) {
      setAuthError('Enter a valid email and a password of at least 6 characters.');
      return;
    }
    setAuthSubmitting(true);
    try {
      if (authMode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) setAuthError(error.message);
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: `${window.location.origin}/pos` },
        });
        if (error) {
          setAuthError(error.message);
        } else if (!data.session) {
          setAuthInfo('Account created! Please check your email inbox to confirm, then sign in.');
        }
      }
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/pos`,
      },
    });
    if (error) {
      setAuthError(error.message);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
  };

  const handleSaveSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    if (!form.shopName.trim() || !form.ownerName.trim() || form.mobile.trim().length < 10 || !form.district.trim()) {
      setAuthError('Please fill Shop Name, Owner Name, 10-digit Mobile, and District.');
      return;
    }
    setAuthError(null);
    setSavingProfile(true);
    try {
      await upsertDistributorForAuth(session.user.id, session.user.email ?? '', {
        shopName: form.shopName.trim(),
        ownerName: form.ownerName.trim(),
        mobile: form.mobile.trim(),
        gstNo: form.gstNo.trim(),
        licenseNo: form.licenseNo.trim(),
        address: form.address.trim(),
        country: 'India',
        state: form.state.trim() || 'Maharashtra',
        district: form.district.trim(),
        taluka: form.taluka.trim(),
        village: form.village.trim(),
        lowStockThreshold: 10,
        active: true,
        profileCompleted: true,
      });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setSavingProfile(false);
    }
  };

  if (authLoading || storeLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#07120c] text-white">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
        <p className="mt-4 text-xs font-semibold text-emerald-300">
          Loading SSGM Distributor POS...
        </p>
      </div>
    );
  }

  // STEP 1: Google Sign-In Gate
  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#07120c] px-4 text-stone-100">
        <div className="w-full max-w-md rounded-2xl border border-emerald-800/60 bg-[#0d1e14] p-7 shadow-2xl">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-900 text-amber-300 shadow-md">
              <Sprout className="h-7 w-7" />
            </div>
            <p className="mt-4 text-[11px] font-bold tracking-widest text-emerald-400 uppercase">
              SSGM Farmer Technique &amp; Solutions
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-white">
              Distributor POS Login
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-stone-400">
              Sign in with your Google account to set up your distributor profile and start billing farmers.
            </p>
          </div>

          {authError && (
            <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-950/60 p-3 text-xs text-rose-200">
              {authError}
            </div>
          )}

          {authInfo && (
            <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-950/60 p-3 text-xs text-emerald-200">
              {authInfo}
            </div>
          )}

          {/* Sign In / Sign Up Mode Toggle */}
          <div className="mt-5 grid grid-cols-2 rounded-xl bg-[#07120c] p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setAuthMode('signin');
                setAuthError(null);
                setAuthInfo(null);
              }}
              className={`rounded-lg py-2 transition ${
                authMode === 'signin' ? 'bg-emerald-700 text-white' : 'text-stone-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('signup');
                setAuthError(null);
                setAuthInfo(null);
              }}
              className={`rounded-lg py-2 transition ${
                authMode === 'signup' ? 'bg-emerald-700 text-white' : 'text-stone-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleEmailAuth} className="mt-4 space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-stone-300">Email</label>
              <div className="relative mt-1">
                <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="distributor@example.com"
                  className="w-full rounded-xl border border-emerald-900/60 bg-[#07120c] py-2.5 pr-3 pl-9 text-xs text-white outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-300">Password</label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-500" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full rounded-xl border border-emerald-900/60 bg-[#07120c] py-2.5 pr-3 pl-9 text-xs text-white outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-extrabold text-white shadow-lg transition hover:bg-emerald-500 disabled:opacity-50"
            >
              {authSubmitting
                ? 'Please wait...'
                : authMode === 'signin'
                  ? 'Sign In to POS'
                  : 'Create Distributor Account'}
            </button>
          </form>

          <div className="my-4 flex items-center gap-3">
            <div className="h-px flex-1 bg-emerald-900/60" />
            <span className="text-[11px] font-semibold text-stone-500 uppercase">or</span>
            <div className="h-px flex-1 bg-emerald-900/60" />
          </div>

          <button
            onClick={handleGoogleSignIn}
            className="flex w-full items-center justify-center gap-3 rounded-xl bg-white py-3 text-sm font-bold text-stone-900 shadow-lg transition hover:bg-stone-100"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </button>

          <p className="mt-5 text-center text-[11px] text-stone-500">
            Authorized SSGM distributors only. All bills sync directly to Company Admin.
          </p>
        </div>
      </div>
    );
  }

  // STEP 2: Profile Setup (first-time distributor onboarding)
  if (!linkedDistributor || !linkedDistributor.profileCompleted) {
    return (
      <div className="min-h-screen bg-[#07120c] px-4 py-8 text-stone-100">
        <div className="mx-auto max-w-xl rounded-2xl border border-emerald-800/60 bg-[#0d1e14] p-6 shadow-2xl">
          <div className="flex items-center justify-between border-b border-emerald-900/60 pb-4">
            <div>
              <p className="text-[11px] font-bold tracking-wider text-emerald-400 uppercase">
                Step 2 of 2 • Distributor Setup
              </p>
              <h1 className="mt-0.5 text-xl font-extrabold text-white">
                Complete Your Distributor Profile
              </h1>
              <p className="mt-1 text-xs text-stone-400">
                Signed in as <span className="text-emerald-300">{session.user.email}</span>
              </p>
            </div>
            <button
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-800 px-3 py-1.5 text-xs font-bold text-stone-300 hover:bg-emerald-900/40"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>

          {authError && (
            <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-950/60 p-3 text-xs text-rose-200">
              {authError}
            </div>
          )}

          <form onSubmit={handleSaveSetup} className="mt-5 grid gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-stone-300">
                Business / Shop Name *
              </label>
              <input
                type="text"
                required
                value={form.shopName}
                onChange={(e) => setForm((p) => ({ ...p, shopName: e.target.value }))}
                placeholder="e.g. Krushna Agro Center"
                className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-300">
                Owner Full Name *
              </label>
              <input
                type="text"
                required
                value={form.ownerName}
                onChange={(e) => setForm((p) => ({ ...p, ownerName: e.target.value }))}
                placeholder="Full name"
                className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-300">
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                maxLength={10}
                value={form.mobile}
                onChange={(e) =>
                  setForm((p) => ({ ...p, mobile: e.target.value.replace(/\D/g, '') }))
                }
                placeholder="10-digit mobile"
                className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-300">
                GST No. (Optional)
              </label>
              <input
                type="text"
                value={form.gstNo}
                onChange={(e) => setForm((p) => ({ ...p, gstNo: e.target.value }))}
                placeholder="GSTIN"
                className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-300">
                License No.
              </label>
              <input
                type="text"
                value={form.licenseNo}
                onChange={(e) => setForm((p) => ({ ...p, licenseNo: e.target.value }))}
                placeholder="Agri License No."
                className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-stone-300">
                Shop Address
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                placeholder="Street / Market Yard / Area"
                className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-300">State</label>
              <input
                type="text"
                value={form.state}
                onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-300">District *</label>
              <input
                type="text"
                required
                value={form.district}
                onChange={(e) => setForm((p) => ({ ...p, district: e.target.value }))}
                placeholder="e.g. Nashik"
                className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-300">Taluka</label>
              <input
                type="text"
                value={form.taluka}
                onChange={(e) => setForm((p) => ({ ...p, taluka: e.target.value }))}
                placeholder="Taluka"
                className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-300">Village</label>
              <input
                type="text"
                value={form.village}
                onChange={(e) => setForm((p) => ({ ...p, village: e.target.value }))}
                placeholder="Village"
                className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={savingProfile}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-extrabold text-white shadow-lg transition hover:bg-emerald-500 disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" />
                {savingProfile ? 'Saving Profile...' : 'Save Profile & Start POS'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Suspended Account Check
  if (!linkedDistributor.active) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#07120c] px-4 text-stone-100">
        <div className="max-w-md rounded-2xl border border-rose-500/40 bg-[#0d1e14] p-7 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-rose-400" />
          <h2 className="mt-3 text-lg font-extrabold text-white">Account Suspended</h2>
          <p className="mt-2 text-xs text-stone-400">
            Your distributor account ({linkedDistributor.shopName}) has been suspended by SSGM Company Admin. Please contact support.
          </p>
          <button
            onClick={handleSignOut}
            className="mt-5 rounded-xl bg-emerald-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  // STEP 3: Authenticated & Profile Completed -> Render POS!
  return <>{children}</>;
}
