import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import loginBg from '../assets/login-bg.png';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const userData = await login({ email: form.email, password: form.password });
      const returnTo = location.state?.returnTo;
      if (returnTo) {
        navigate(returnTo);
      } else {
        navigate(userData.role === 'ADMIN' ? '/admin' : '/cars');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 text-white relative bg-[#050505] pt-20">
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-black/60 z-10"></div>
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${loginBg})` }} />
      </div>

      <div className="relative z-20 w-full max-w-md mx-auto animate-fade-in text-center">
        <div className="bg-[#0a0a0a]/90 backdrop-blur-xl border border-gray-700/50 rounded-3xl p-8 lg:p-10 shadow-2xl relative">
          
          <div className="mb-10">
            <h1 className="text-4xl font-extrabold text-white tracking-tight mb-2">Welcome Back</h1>
            <p className="text-gray-400 font-medium">Sign in to your account to continue</p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 font-bold text-sm text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5 text-left">
            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">Email Address</label>
              <input type="email" value={form.email} onChange={e => setForm(prev => ({ ...prev, email: e.target.value }))}
                className="w-full px-5 py-4 rounded-xl border border-gray-600 bg-black/50 text-white focus:outline-none focus:border-[#c4d600] transition-colors text-sm" placeholder="e.g. admin@indusgo.com" required />
            </div>
            
            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">Password</label>
              <input type="password" value={form.password} onChange={e => setForm(prev => ({ ...prev, password: e.target.value }))}
                className="w-full px-5 py-4 rounded-xl border border-gray-600 bg-black/50 text-white focus:outline-none focus:border-[#c4d600] transition-colors text-sm" placeholder="••••••••" required />
            </div>

            <button type="submit" disabled={loading || !form.email || !form.password}
              className="w-full mt-4 bg-[#c4d600] hover:bg-[#d4e600] text-black font-extrabold py-4 rounded-xl transition-all disabled:opacity-50 text-base flex justify-center items-center">
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-8 text-sm font-medium text-gray-400">
            Don&apos;t have an account?{' '}
            <Link to="/register" state={{ returnTo: location.state?.returnTo }} className="text-[#c4d600] hover:text-[#e4f600] font-bold">Sign Up</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
