import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader2, AlertCircle, Presentation } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext';
import type { AppRole, AppUserProfile } from '@/lib/repositories/types';
import { toast } from 'sonner';

const DEMO_ROLES: { role: AppRole; label: string }[] = [
  { role: 'requester', label: 'Requester' },
  { role: 'procurement', label: 'Procurement' },
  { role: 'audit', label: 'Internal Audit' },
  { role: 'finance', label: 'Finance' },
  { role: 'executive', label: 'Executive (GMD)' },
];

function dashboardPath(role: AppRole) {
  if (role === 'executive') return '/executives';
  if (role === 'procurement') return '/procurement';
  if (role === 'audit') return '/audit';
  if (role === 'finance') return '/finance';
  return '/requester';
}

export default function Login() {
  const { login, demoLoginAsRole, loading: authLoading, isAuthenticated, profile, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  if (!authLoading && isAuthenticated && profile?.role) {
    return <Navigate to={dashboardPath(profile.role)} replace />;
  }

  const finishLogin = (data: AppUserProfile) => {
    toast.success(`Welcome, ${data.name}`);
    navigate(dashboardPath(data.role));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSubmitting(true);

    try {
      const res = await login(email, password);
      if (res.success && res.data) {
        finishLogin(res.data);
      } else {
        setLocalError(res.error || 'Invalid credentials.');
      }
    } catch (err) {
      console.error(err);
      setLocalError('Login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (role: AppRole) => {
    setLocalError(null);
    setSubmitting(true);
    try {
      const res = await demoLoginAsRole(role);
      if (res.success && res.data) {
        finishLogin(res.data);
      } else {
        setLocalError(res.error || 'Demo login failed.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-[#fe0000] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      <div className="absolute top-6 right-6 z-20">
        <Link to="/">
          <Button
            variant="outline"
            className="gap-2 border-slate-200 text-slate-600 hover:text-[#fe0000] hover:bg-red-50 hover:border-red-100 transition-colors"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Button>
        </Link>
      </div>

      <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-red-50 rounded-full blur-3xl opacity-50 pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-orange-50 rounded-full blur-3xl opacity-50 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-8 relative z-10 ${isDemoMode ? 'max-w-lg' : 'max-w-md'}`}
      >
        <div className="text-center mb-8">
          <img src="/saps.png" alt="SAPS" className="h-12 mx-auto mb-4 object-contain" />
          <h1 className="font-display text-2xl font-bold text-slate-900">Welcome Back</h1>
          <p className="text-slate-500 text-sm mt-2">
            {isDemoMode ? 'Presentation mode — no backend required' : 'Sign in to access your dashboard'}
          </p>
        </div>

        {isDemoMode && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-100 rounded-lg">
            <div className="flex items-center gap-2 text-amber-800 text-sm font-medium mb-3">
              <Presentation size={16} />
              Quick demo access
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DEMO_ROLES.map(({ role, label }) => (
                <Button
                  key={role}
                  type="button"
                  variant="outline"
                  disabled={submitting}
                  onClick={() => handleDemoLogin(role)}
                  className="h-10 text-xs justify-start border-amber-200 hover:bg-amber-100 hover:text-amber-900"
                >
                  {label}
                </Button>
              ))}
            </div>
            <p className="text-xs text-amber-700/80 mt-3">
              Or use any demo email below with password <strong>demo</strong>
            </p>
          </div>
        )}

        {localError && (
          <div className="mb-6 p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-sm text-red-600">
            <AlertCircle size={16} />
            {localError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
            <Input
              type="email"
              placeholder={isDemoMode ? 'requester@demo.saps' : 'name@company.com'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 bg-slate-50 border-slate-200 focus:border-[#fe0000] focus:ring-[#fe0000]"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Password</label>
            <Input
              type="password"
              placeholder={isDemoMode ? 'demo' : '••••••••'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 bg-slate-50 border-slate-200 focus:border-[#fe0000] focus:ring-[#fe0000]"
              required
            />
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full h-11 bg-[#fe0000] hover:bg-[#d50000] text-white font-medium shadow-lg shadow-red-200 transition-all mt-2"
          >
            {submitting ? <Loader2 className="animate-spin h-5 w-5" /> : 'Sign In'}
          </Button>
        </form>

        {!isDemoMode && (
          <div className="mt-6 text-center">
            <p className="text-sm text-slate-400">
              Don't have an account?{' '}
              <Link to="/signup" className="text-slate-900 font-medium hover:underline">
                Sign up
              </Link>
            </p>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-slate-50 text-center">
          <span className="text-xs text-slate-300">© 2025 TechZ. All rights reserved.</span>
        </div>
      </motion.div>
    </div>
  );
}
