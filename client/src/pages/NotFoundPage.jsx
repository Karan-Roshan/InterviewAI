// 404 page for unknown URLs.
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

// Shows "Page not found" with a link back home.
export default function NotFoundPage() {
  return (
    <div className="py-24 text-center">
      <p className="text-gradient text-7xl font-extrabold">404</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Page not found</h1>
      <p className="mt-2 text-slate-600">The page you're looking for doesn't exist.</p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> Back to home
      </Link>
    </div>
  );
}
