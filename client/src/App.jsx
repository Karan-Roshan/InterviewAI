// The app shell: top navigation bar, page routes and footer.
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { AudioLines, History, House, Plus } from "lucide-react";
import HomePage from "./pages/HomePage.jsx";
import HistoryPage from "./pages/HistoryPage.jsx";
import InterviewPage from "./pages/InterviewPage.jsx";
import ReportPage from "./pages/ReportPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import ScrollToHash from "./components/ScrollToHash.jsx";

// Current year, shown in the footer.
const YEAR = new Date().getFullYear();

// Style for a nav link: gradient pill when it's the current page, plain text otherwise.
const navClass = ({ isActive }) =>
  `inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 sm:px-4 sm:py-2 ${
    isActive
      ? "bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 text-white shadow-md shadow-indigo-500/30"
      : "text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
  }`;

// Lays out the header, the current page and the footer.
export default function App() {
  const { pathname, hash } = useLocation();
  // Highlight "New interview" when the URL ends in #setup, otherwise "Home".
  const onHome = pathname === "/";
  const atSetup = onHome && hash === "#setup";
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToHash />
      <div className="app-backdrop" aria-hidden />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:shadow"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-slate-900/5 bg-white/70 backdrop-blur-xl">
        <nav aria-label="Main" className="flex w-full items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:px-14 xl:px-24">
          <Link to="/" className="group flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/30 transition-transform group-hover:scale-105">
              <AudioLines className="h-5 w-5" aria-hidden />
            </span>
            <span className="text-[15px] font-bold tracking-tight text-slate-900">
              Interview<span className="text-gradient">AI</span>
            </span>
          </Link>
          <div className="flex items-center gap-1 rounded-full bg-white/80 p-1 shadow-sm ring-1 ring-slate-900/10 backdrop-blur">
            <Link
              to="/"
              className={navClass({ isActive: onHome && !atSetup })}
              aria-current={onHome && !atSetup ? "page" : undefined}
            >
              <House className="h-4 w-4" aria-hidden />
              <span className="hidden sm:inline">Home</span>
              <span className="sr-only sm:hidden">Home</span>
            </Link>
            <Link to="/#setup" className={navClass({ isActive: atSetup })} aria-current={atSetup ? "page" : undefined}>
              <Plus className="h-4 w-4" aria-hidden />
              <span className="hidden sm:inline">New interview</span>
              <span className="sm:hidden">New</span>
            </Link>
            <NavLink to="/sessions" className={navClass}>
              <History className="h-4 w-4" aria-hidden />
              History
            </NavLink>
          </div>
        </nav>
      </header>

      <main
        id="main"
        key={pathname}
        className="w-full flex-1 px-5 py-8 animate-fade-up sm:px-8 sm:py-12 lg:px-14 xl:px-24"
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/sessions" element={<HistoryPage />} />
          <Route path="/interview/:id" element={<InterviewPage />} />
          <Route path="/interview/:id/report" element={<ReportPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <footer className="border-t border-slate-900/5 bg-white/50 backdrop-blur">
        <div className="flex w-full justify-center px-5 py-6 text-xs text-slate-500 sm:px-8 lg:px-14 xl:px-24">
          <p>
            © {YEAR}{" "}
            <span className="font-bold tracking-tight text-slate-900">
              Interview<span className="text-gradient">AI</span>
            </span>
          </p>
        </div>
      </footer>
    </div>
  );
}
