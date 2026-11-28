import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen grid place-items-center text-center p-6">
      <div>
        <div className="text-7xl font-display font-extrabold text-brand-600">404</div>
        <p className="text-slate-500 mt-2 mb-6">This page does not exist.</p>
        <Link href="/" className="px-5 h-11 inline-grid place-items-center rounded-xl bg-brand-600 text-white font-semibold">Go home</Link>
      </div>
    </div>
  );
}
