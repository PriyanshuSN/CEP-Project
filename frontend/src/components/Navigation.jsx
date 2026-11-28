import { Link, useNavigate } from 'react-router-dom';
import { LogOut, UserCircle, HeartHandshake, Globe } from 'lucide-react';
import { useEffect, useState } from 'react';
import LiquidGlass from './LiquidGlass';
import { applyLanguage, getSavedLanguage } from '../utils/translator';

export default function Navigation() {
  const navigate = useNavigate();
  // We'll mock the auth role for now. Later this will come from context/localStorage
  const role = localStorage.getItem('role') || 'GUEST';
  const [lang, setLang] = useState(getSavedLanguage);

  useEffect(() => {
    applyLanguage(lang);
  }, [lang]);

  const handleLanguageChange = (e) => {
    const next = e.target.value;
    setLang(next);
    applyLanguage(next);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  return (
    <div className="sticky top-0 z-50 p-2 sm:p-4">
      <LiquidGlass className="w-full max-w-7xl mx-auto rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70">
        <nav className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center space-x-2">
              <HeartHandshake className="w-6 h-6 sm:w-8 sm:h-8 text-green-600 dark:text-green-500" />
              <span className="text-lg sm:text-2xl font-black text-gray-900 dark:text-white tracking-tighter drop-shadow-md">FOOD RESCUE <span className="text-green-600 dark:text-green-400">CONNECT</span></span>
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            <div className="notranslate flex items-center space-x-1.5 bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 mr-1 sm:mr-2">
              <Globe className="w-4 h-4 text-green-600 dark:text-green-400 shrink-0" />
              <select
                aria-label="Select Language"
                value={lang}
                onChange={handleLanguageChange}
                className="bg-transparent text-xs sm:text-sm font-bold text-gray-800 dark:text-gray-200 focus:outline-none cursor-pointer"
              >
                <option value="en" className="dark:bg-slate-800">English</option>
                <option value="hi" className="dark:bg-slate-800">हिंदी (Simple)</option>
                <option value="mr" className="dark:bg-slate-800">मराठी (सोपे)</option>
              </select>
            </div>
            <div className="hidden md:flex items-center space-x-4 mr-2">
              <Link to="/help" className="text-sm font-bold text-gray-700 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-400">Help</Link>
              <Link to="/contact" className="text-sm font-bold text-gray-700 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-400">Contact</Link>
              <Link to="/privacy" className="text-sm font-bold text-gray-700 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-400">Privacy</Link>
            </div>
            <button
              onClick={() => {
                if (document.documentElement.classList.contains('dark')) {
                  document.documentElement.classList.remove('dark');
                  localStorage.setItem('theme', 'light');
                } else {
                  document.documentElement.classList.add('dark');
                  localStorage.setItem('theme', 'dark');
                }
              }}
              title="Toggle Dark/Light Mode"
              className="p-2 rounded-lg text-gray-600 dark:text-white/80 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200/50 dark:hover:bg-white/10 transition-colors"
            >
              <svg className="w-5 h-5 hidden dark:block" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              <svg className="w-5 h-5 block dark:hidden" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
            </button>
            {role !== 'GUEST' ? (
              <>
                <div className="flex items-center space-x-1 sm:space-x-2 px-2 sm:px-3 py-1 sm:py-2 rounded-md text-xs sm:text-sm font-medium text-gray-800 dark:text-white bg-gray-200/50 dark:bg-white/10 shadow-sm border border-gray-300 dark:border-white/20" title={`Logged in as ${role}`}>
                  <UserCircle className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600 dark:text-gray-200" />
                  <span className="uppercase font-bold tracking-wider">{role}</span>
                </div>
                <button
                  onClick={handleLogout}
                  title="Sign out of your account"
                  className="flex items-center space-x-1 px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                title="Sign in to your account"
                className="px-6 py-2 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-green-600 hover:bg-green-700 transition-colors"
              >
                Login
              </Link>
            )}
          </div>
        </div>
        </nav>
      </LiquidGlass>
    </div>
  );
}
