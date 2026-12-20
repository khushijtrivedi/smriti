import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { authClient } from '../lib/auth-client';

const inputClass = 'w-full rounded-lg border border-stone-300 bg-transparent px-3 py-2 text-sm dark:border-stone-700';
const buttonClass =
  'w-full rounded-full bg-stone-800 px-4 py-2 text-sm text-stone-50 hover:bg-stone-700 disabled:opacity-50 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-300';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') ?? '/';

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const { data: session, isPending } = authClient.useSession();

  if (isPending) return null;
  if (session) return <Navigate to={next} replace />;

  async function sendCode() {
    const { error } = await authClient.emailOtp.sendVerificationOtp({ email, type: 'forget-password' });
    if (error) return setError(error.message ?? 'Could not send the code');
    setCodeSent(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (!codeSent) return await sendCode();
      const { error } = await authClient.emailOtp.resetPassword({ email, otp, password });
      if (error) return setError(error.message ?? 'Wrong or expired code');
      const res = await authClient.signIn.email({ email, password });
      if (res.error) return setError(res.error.message ?? 'Password set, but could not log in');
      navigate(next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-6 text-2xl">Reset your password</h1>

      <form onSubmit={handleSubmit} className="space-y-3">
        {codeSent ? (
          <>
            <p className="text-sm text-stone-600 dark:text-stone-300">
              We sent a 6-digit code to <span className="font-medium">{email}</span>
            </p>
            <input
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="Code"
              required
              className={inputClass}
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New password (8+ characters)"
              autoComplete="new-password"
              minLength={8}
              required
              className={inputClass}
            />
          </>
        ) : (
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            autoComplete="email"
            required
            className={inputClass}
          />
        )}
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        <button type="submit" disabled={busy} className={buttonClass}>
          {codeSent ? 'Set new password' : 'Email me a code'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-stone-600 dark:text-stone-300">
        {codeSent ? (
          <button onClick={sendCode} className="underline">Resend code</button>
        ) : (
          <Link to={`/login?next=${encodeURIComponent(next)}`} className="underline">Back to log in</Link>
        )}
      </p>
    </div>
  );
}