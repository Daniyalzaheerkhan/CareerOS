import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register(formData);
      navigate('/');
    } catch (err) {
      console.error('Register error:', err);
      setError(err.response?.data?.message || err.message || 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center p-4">
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-white/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-white/5 rounded-full blur-[100px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/5 border border-white/10 mb-4">
            <Sparkles size={24} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Create an account</h1>
          <p className="text-zinc-400">Join thousands of job seekers today</p>
        </div>

        <div className="glass-card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm p-3 rounded-lg">
                {error}
              </div>
            )}
            <div className="space-y-1">
              <label className="text-sm font-medium text-zinc-400">Full Name</label>
              <input
                name="name"
                type="text"
                required
                className="input-field w-full"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-zinc-400">Email address</label>
              <input
                name="email"
                type="email"
                required
                className="input-field w-full"
                placeholder="name@example.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-zinc-400">Password</label>
              <input
                name="password"
                type="password"
                required
                className="input-field w-full"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
              />
              <p className="text-[10px] text-zinc-500 pt-1">Must be at least 6 characters long.</p>
            </div>
            
            <button
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-t-2 border-black rounded-full animate-spin" />
              ) : (
                <>
                  Get started
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-dark px-2 text-zinc-500">Or continue with</span>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => {
              const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID || 'client_id_placeholder_here';
              window.location.href = `https://github.com/login/oauth/authorize?client_id=${clientId}&scope=user:email`;
            }}
            className="btn-secondary w-full flex items-center justify-center gap-2"
          >
            Sign up with GitHub
          </button>
        </div>

        <p className="text-center text-zinc-400 mt-8 text-sm">
          Already have an account? <Link to="/login" className="text-white underline-offset-4 hover:underline">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
