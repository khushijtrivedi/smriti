import { useState } from "react";
import { Link, useLocation } from "react-router";
import { authClient } from "../lib/auth-client";

export default function UserMenu() {
  const { data: session, isPending } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const location = useLocation();

  if (isPending) return null;

  if (!session) {
    return (
      <Link
        to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`}
        className="rounded-full border border-stone-300 px-4 py-1.5 text-sm hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
      >
        Sign in
      </Link>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setMenuOpen((o) => !o)}
        aria-label="Account"
        className="grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800"
      >
        {session.user.image && !imgFailed ? (
          <img
            src={session.user.image}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="text-sm font-medium uppercase">
            {(session.user.name || session.user.email).charAt(0)}
          </span>
        )}
      </button>

      {menuOpen && (
        <div className="absolute right-0 z-20 mt-2 w-60 rounded-xl border border-stone-200 bg-stone-50 p-2 shadow-lg dark:border-stone-800 dark:bg-stone-900">
          <div className="px-3 py-2">
            <p className="text-sm">{session.user.name}</p>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {session.user.email}
            </p>
          </div>
          <Link
            to="/account"
            onClick={() => setMenuOpen(false)}
            className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-stone-200 dark:hover:bg-stone-800"
          >
            Account
          </Link>
          <button
            onClick={async () => {
              await authClient.signOut();
              setMenuOpen(false);
            }}
            className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-stone-200 dark:hover:bg-stone-800"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
