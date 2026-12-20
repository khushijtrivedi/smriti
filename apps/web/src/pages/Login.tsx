import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import { authClient } from "../lib/auth-client";
import GoogleButton from "../components/GoogleButton";

type CodeType = "sign-in" | "email-verification";

const inputClass =
  "w-full rounded-lg border border-stone-300 bg-transparent px-3 py-2 text-sm dark:border-stone-700";
const buttonClass =
  "w-full rounded-full bg-stone-800 px-4 py-2 text-sm text-stone-50 hover:bg-stone-700 disabled:opacity-50 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-300";

export default function Login() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next") ?? "/";
  const nextQuery = `?next=${encodeURIComponent(next)}`;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [withCode, setWithCode] = useState(false);
  const [codeFor, setCodeFor] = useState<CodeType | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const { data: session, isPending } = authClient.useSession();

  if (isPending) return null;
  if (session) return <Navigate to={next} replace />;

  async function sendCode(type: CodeType) {
    const { error } = await authClient.emailOtp.sendVerificationOtp({
      email,
      type,
    });
    if (error) return setError(error.message ?? "Could not send the code");
    setCodeFor(type);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (codeFor === "sign-in") {
        const { error } = await authClient.signIn.emailOtp({ email, otp });
        if (error) return setError(error.message ?? "Wrong or expired code");
        return navigate(next);
      }
      if (codeFor === "email-verification") {
        const { error } = await authClient.emailOtp.verifyEmail({ email, otp });
        if (error) return setError(error.message ?? "Wrong or expired code");
        const res = await authClient.signIn.email({ email, password });
        if (res.error) return setError(res.error.message ?? "Could not log in");
        return navigate(next);
      }
      if (withCode) return await sendCode("sign-in");

      const { error } = await authClient.signIn.email({ email, password });
      if (error?.status === 403) return await sendCode("email-verification"); // never verified
      if (error) return setError(error.message ?? "Wrong email or password");
      navigate(next);
    } finally {
      setBusy(false);
    }
  }

  if (codeFor) {
    return (
      <div className="mx-auto max-w-sm">
        <h1 className="mb-6 text-2xl">
          {codeFor === "sign-in" ? "Check your email" : "Verify your email"}
        </h1>
        <form onSubmit={handleSubmit} className="space-y-3">
          <p className="text-sm text-stone-600 dark:text-stone-300">
            We sent a 6-digit code to{" "}
            <span className="font-medium">{email}</span>
          </p>
          <input
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="Code"
            required
            className={inputClass}
          />
          {error && (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          )}
          <button type="submit" disabled={busy} className={buttonClass}>
            Log in
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-stone-600 dark:text-stone-300">
          <button onClick={() => sendCode(codeFor)} className="underline">
            Resend code
          </button>
          <span className="mx-2">·</span>
          <button onClick={() => setCodeFor(null)} className="underline">
            Change email
          </button>
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-6 text-2xl">Welcome back</h1>
      <GoogleButton next={next} />

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          autoComplete="email"
          required
          className={inputClass}
        />
        {!withCode && (
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            autoComplete="current-password"
            required
            className={inputClass}
          />
        )}
        {error && (
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        )}
        <button type="submit" disabled={busy} className={buttonClass}>
          {withCode ? "Email me a code" : "Log in"}
        </button>
      </form>

      <div className="mt-4 space-y-2 text-center text-sm text-stone-600 dark:text-stone-300">
        <p>
          <button onClick={() => setWithCode((w) => !w)} className="underline">
            {withCode ? "Use password instead" : "Email me a code instead"}
          </button>
          <span className="mx-2">·</span>
          <Link to={`/forgot-password${nextQuery}`} className="underline">
            Forgot password?
          </Link>
        </p>
        <p>
          New to Smriti?{" "}
          <Link to={`/signup${nextQuery}`} className="underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
