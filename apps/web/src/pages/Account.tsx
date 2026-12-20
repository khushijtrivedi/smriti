import { useEffect, useState, type FormEvent } from 'react';
import { Navigate } from 'react-router';
import { authClient } from '../lib/auth-client';

const inputClass = 'w-full rounded-lg border border-stone-300 bg-transparent px-3 py-2 text-sm dark:border-stone-700';
const buttonClass =
  'rounded-full bg-stone-800 px-4 py-2 text-sm text-stone-50 hover:bg-stone-700 disabled:opacity-50 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-300';

export default function Account() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) return null;
  if (!session) return <Navigate to="/login?next=%2Faccount" replace />;

  return (
    <div className="mx-auto max-w-md space-y-10">
      <h1 className="text-2xl">Account</h1>
      <Profile initialName={session.user.name} email={session.user.email} />
      <Password email={session.user.email} />
    </div>
  );
}

function Profile({ initialName, email }: { initialName: string; email: string }) {
  const [name, setName] = useState(initialName);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage('');
    setError('');
    setBusy(true);
    const { error } = await authClient.updateUser({ name });
    setBusy(false);
    if (error) return setError(error.message ?? 'Could not save');
    setMessage('Saved');
  }

  return (
    <section>
      <h2 className="mb-3 text-lg">Profile</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" required className={inputClass} />
        <input value={email} disabled className={`${inputClass} opacity-60`} />
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        {message && <p className="text-sm text-green-700 dark:text-green-400">{message}</p>}
        <button type="submit" disabled={busy} className={buttonClass}>Save</button>
      </form>
    </section>
  );
}

function Password({ email }: { email: string }) {
  // null = still checking whether this account already has a password
  const [hasPassword, setHasPassword] = useState<boolean | null>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    authClient.listAccounts().then(({ data }) => {
      setHasPassword(Boolean(data?.some((a) => a.providerId === 'credential')));
    });
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage('');
    setError('');
    setBusy(true);
    try {
      if (hasPassword) {
        const { error } = await authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true });
        if (error) return setError(error.message ?? 'Could not change password');
        setCurrentPassword('');
        setNewPassword('');
        return setMessage('Password changed. Other devices were logged out.');
      }

      // Google-only account: set a first password with an emailed code
      if (!codeSent) {
        const { error } = await authClient.emailOtp.sendVerificationOtp({ email, type: 'forget-password' });
        if (error) return setError(error.message ?? 'Could not send the code');
        return setCodeSent(true);
      }
      const { error } = await authClient.emailOtp.resetPassword({ email, otp, password: newPassword });
      if (error) return setError(error.message ?? 'Wrong or expired code');
      setHasPassword(true);
      setCodeSent(false);
      setOtp('');
      setNewPassword('');
      setMessage('Password set. You can now log in with email and password too.');
    } finally {
      setBusy(false);
    }
  }

  if (hasPassword === null) return null;

  return (
    <section>
      <h2 className="mb-1 text-lg">{hasPassword ? 'Change password' : 'Set a password'}</h2>
      {!hasPassword && (
        <p className="mb-3 text-sm text-stone-600 dark:text-stone-300">
          You signed up with Google. Set a password to also log in with your email.
        </p>
      )}
      <form onSubmit={handleSubmit} className="space-y-3">
        {hasPassword && (
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current password"
            autoComplete="current-password"
            required
            className={inputClass}
          />
        )}
        {!hasPassword && codeSent && (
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
          </>
        )}
        {(hasPassword || codeSent) && (
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (8+ characters)"
            autoComplete="new-password"
            minLength={8}
            required
            className={inputClass}
          />
        )}
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        {message && <p className="text-sm text-green-700 dark:text-green-400">{message}</p>}
        <button type="submit" disabled={busy} className={buttonClass}>
          {hasPassword ? 'Change password' : codeSent ? 'Set password' : 'Email me a code'}
        </button>
      </form>
    </section>
  );
}