import { useState, type FormEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { getSupabase } from '../lib/supabase';

export function Gate({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="flex min-h-svh flex-col bg-ink">
      <div className="flex flex-1 items-center justify-center px-5 py-16">
        <div className="w-full max-w-sm">
          <h1 className="text-heading">{title}</h1>
          {children}
        </div>
      </div>
    </main>
  );
}

export function Login() {
  const [mode, setMode] = useState<'sign-in' | 'reset' | 'reset-sent'>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const db = await getSupabase();
      if (mode === 'sign-in') {
        const { error } = await db.auth.signInWithPassword({ email: email.trim(), password });
        if (error) {
          setError(
            error.status === 429
              ? 'Too many attempts. Wait a few minutes, then try again.'
              : error.status === 400
                ? 'That email and password do not match.'
                : 'Sign-in is not available right now. Try again shortly.',
          );
        }
      } else {
        const { error } = await db.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/admin/new-password`,
        });
        if (error) setError('The email could not be sent. Wait a minute, then try again.');
        else setMode('reset-sent');
      }
    } catch {
      setError('Could not connect. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  if (mode === 'reset-sent') {
    return (
      <Gate title="Check your email">
        <p className="mt-4 text-mute">If {email} has an account, a link to set a new password is on its way.</p>
        <Button variant="outline" className="mt-7" onClick={() => setMode('sign-in')}>
          Back to sign in
        </Button>
      </Gate>
    );
  }
  return (
    <Gate title={mode === 'sign-in' ? 'Sign in to the dashboard' : 'Reset your password'}>
      <form onSubmit={submit} className="mt-8 space-y-5">
        <Field label="Email">
          {(props) => (
            <input {...props} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
          )}
        </Field>
        {mode === 'sign-in' && (
          <Field label="Password">
            {(props) => (
              <input {...props} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="field" />
            )}
          </Field>
        )}
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <Button type="submit" busy={busy} className="w-full">
          {mode === 'sign-in' ? 'Sign in' : 'Send reset link'}
        </Button>
      </form>
      <div className="mt-6 flex items-center justify-between text-sm text-mute">
        <button
          type="button"
          className="link-line py-2 hover:text-fg"
          onClick={() => {
            setError('');
            setMode(mode === 'sign-in' ? 'reset' : 'sign-in');
          }}
        >
          {mode === 'sign-in' ? 'Forgot your password?' : 'Back to sign in'}
        </button>
        <a href="/" className="link-line py-2 hover:text-fg">
          View site
        </a>
      </div>
    </Gate>
  );
}

/** Opened from the reset email, which signs the person in for this one change. */
export function NewPassword() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (password.length < 12) return setError('Use at least 12 characters.');
    setBusy(true);
    try {
      const db = await getSupabase();
      const { error } = await db.auth.updateUser({ password });
      if (error) setError(error.message);
      else navigate('/admin', { replace: true });
    } catch {
      setError('Could not connect. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Gate title="Set a new password">
      <form onSubmit={submit} className="mt-8 space-y-5">
        <Field label="New password" hint="At least 12 characters." error={error}>
          {(props) => (
            <input {...props} type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="field" />
          )}
        </Field>
        <Button type="submit" busy={busy} className="w-full">
          Save password
        </Button>
      </form>
    </Gate>
  );
}
