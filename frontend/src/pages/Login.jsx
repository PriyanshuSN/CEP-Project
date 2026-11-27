import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import LiquidGlass from '../components/LiquidGlass';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeRescues, setActiveRescues] = useState('...');
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch live rescues count
    axios.get('/api/v1/stats/public')
      .then(res => setActiveRescues(res.data.active_rescues))
      .catch(() => setActiveRescues('0')); // fallback to 0

    const role = localStorage.getItem('role');
    const token = localStorage.getItem('token');
    if (token && role) {
      if (role === 'DONOR') navigate('/donor');
      else if (role === 'VOLUNTEER') navigate('/volunteer');
      else if (role === 'NGO') navigate('/ngo');
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Replace with actual API call once connected
      const response = await axios.post('/api/v1/auth/login', {
        email,
        password
      });
      
      const { access_token, role } = response.data;
      localStorage.setItem('token', access_token);
      localStorage.setItem('role', role);

      // Redirect based on role
      if (role === 'DONOR') navigate('/donor');
      else if (role === 'VOLUNTEER') navigate('/volunteer');
      else if (role === 'NGO') navigate('/ngo');
      else navigate('/');
      
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center py-4 sm:py-8 px-4 sm:px-0">
      <LiquidGlass className="w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden border border-white/20">
        <div className="flex flex-col md:flex-row w-full h-full">
          {/* Left Side: Beautiful Graphic / Image */}
          <div 
            className="w-full md:w-1/2 relative min-h-[250px] md:min-h-full bg-cover bg-center overflow-hidden"
            style={{ backgroundImage: `url('/bg-food-donation.jpg')` }}
          >
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-green-900/80 to-black/80">
              <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-green-500/20 blur-3xl"></div>
              <div className="absolute bottom-0 right-0 w-full h-1/2 bg-gradient-to-t from-black/80 to-transparent"></div>
            </div>
            <div className="relative z-10 p-8 md:p-12 h-full flex flex-col justify-center text-white">
            <h2 className="text-4xl font-black mb-6 leading-tight">Rescue Food.<br/>Save Lives.</h2>
            <p className="text-green-50 text-lg leading-relaxed font-medium">Join our network of Donors, Volunteers, and NGOs working together to eliminate food waste and feed our community.</p>
            
            <div className="mt-12 space-y-4">
              <div className="flex items-center space-x-3 bg-white/10 backdrop-blur-sm p-3 rounded-xl border border-white/20">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                <p className="text-sm font-bold">{activeRescues} Active Rescues right now</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="w-full md:w-1/2 p-8 sm:p-12 flex flex-col justify-center bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl">
          <div>
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Welcome Back
            </h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 font-medium">
              Sign in to your portal to continue
            </p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleLogin}>
            {error && (
              <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-4 rounded-xl text-sm font-bold border border-red-100 dark:border-red-800">
                {error}
              </div>
            )}
            
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Email address</label>
                <input
                  type="email"
                  required
                  className="appearance-none rounded-xl block w-full px-4 py-3.5 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 placeholder-gray-400 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm transition-all font-medium"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">Password</label>
                  <Link to="/forgot-password" className="text-xs font-bold text-green-600 hover:text-green-700 dark:text-green-400 hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <input
                  type="password"
                  required
                  className="appearance-none rounded-xl block w-full px-4 py-3.5 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 placeholder-gray-400 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm transition-all font-medium"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3.5 px-4 text-sm font-black rounded-xl text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all disabled:opacity-50 shadow-lg shadow-green-600/30"
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-slate-700 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400 font-bold mb-4">New to Food Rescue Connect?</p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <Link to="/register?role=DONOR" className="text-xs font-bold bg-gray-100 hover:bg-green-50 text-gray-700 hover:text-green-700 dark:bg-slate-800 dark:text-gray-300 dark:hover:text-green-400 py-2 px-4 rounded-lg transition-colors border border-gray-200 dark:border-slate-700">
                Register as Restaurant
              </Link>
              <Link to="/register?role=NGO" className="text-xs font-bold bg-gray-100 hover:bg-blue-50 text-gray-700 hover:text-blue-700 dark:bg-slate-800 dark:text-gray-300 dark:hover:text-blue-400 py-2 px-4 rounded-lg transition-colors border border-gray-200 dark:border-slate-700">
                Register as NGO
              </Link>
              <Link to="/register?role=VOLUNTEER" className="text-xs font-bold bg-gray-100 hover:bg-purple-50 text-gray-700 hover:text-purple-700 dark:bg-slate-800 dark:text-gray-300 dark:hover:text-purple-400 py-2 px-4 rounded-lg transition-colors border border-gray-200 dark:border-slate-700">
                Register as Volunteer
              </Link>
            </div>
          </div>
        </div>
        </div>
      </LiquidGlass>
    </div>
  );
}
