import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { Sparkles } from 'lucide-react';

export default function AuthGate({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => listener.subscription.unsubscribe();
  }, []);

  async function submit(event) {
    event.preventDefault();
    setBusy(true); setError(''); setMessage('');
    const result = mode === 'sign-in'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/` } });
    setBusy(false);
    if (result.error) setError(result.error.message);
    else if (mode === 'sign-up' && !result.data.session) setMessage('Check your inbox to confirm your email, then come back to sign in.');
  }

  if (loading) return <div className="auth-loading">Opening your creative space…</div>;
  if (session) return children({ session, signOut: () => supabase.auth.signOut() });

  return <main className="auth-screen"><section className="auth-card">
    <div className="auth-brand"><span className="brand-mark">b<span>✳</span></span><div><b>boopboard!</b><small>YOUR CREATIVE PLAYGROUND</small></div></div>
    <div className="auth-sparkle"><Sparkles size={20}/></div>
    <p className="eyebrow">YOUR IDEAS, ALL IN ONE LITTLE PLACE</p>
    <h1>{mode === 'sign-in' ? 'Welcome back!' : 'Make yourself at home.'}</h1>
    <p className="auth-intro">{mode === 'sign-in' ? 'Sign in to see your pillars and keep the ideas flowing.' : 'Create an account to start building your creative space.'}</p>
    <form onSubmit={submit} className="auth-form">
      <label>Email address<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"/></label>
      <label>Password<input type="password" autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'} minLength="6" required value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 6 characters"/></label>
      {error && <p className="auth-error" role="alert">{error}</p>}{message && <p className="auth-message" role="status">{message}</p>}
      <button className="primary-btn auth-submit" disabled={busy}>{busy ? 'One little moment…' : mode === 'sign-in' ? 'Sign in' : 'Create account'}</button>
    </form>
    <p className="auth-switch">{mode === 'sign-in' ? 'New to BoopBoard?' : 'Already have an account?'} <button onClick={() => { setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in'); setError(''); setMessage(''); }}>{mode === 'sign-in' ? 'Create an account' : 'Sign in'}</button></p>
  </section></main>;
}
