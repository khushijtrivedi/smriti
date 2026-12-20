import { authClient } from '../lib/auth-client';

export default function GoogleButton({ next }: { next: string }) {
  return (
    <>
      <button
        onClick={() => authClient.signIn.social({ provider: 'google', callbackURL: window.location.origin + next })}
        className="w-full rounded-full border border-stone-300 px-4 py-2 text-sm hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
      >
        Continue with Google
      </button>
      <p className="my-4 text-center text-xs text-stone-500 dark:text-stone-400">or</p>
    </>
  );
}