import { Link } from 'react-router';

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-stone-50 font-serif text-stone-800 dark:bg-stone-950 dark:text-stone-100">
      <div className="text-center">
        <h1 className="text-3xl font-medium">This page doesn't exist</h1>
        <p className="mt-3 text-stone-500 dark:text-stone-400">The link may be wrong, or the page has moved.</p>
        <Link to="/" className="mt-6 inline-block underline underline-offset-4">
          Back to Smriti
        </Link>
      </div>
    </div>
  );
}