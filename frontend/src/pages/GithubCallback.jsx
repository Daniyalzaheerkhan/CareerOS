import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Sparkles } from 'lucide-react';

const GithubCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth(); // We'll bypass the usual login and inject the token manually if need be, or add a method.
  // Actually it's easier to just set the token and user using the internal auth mechanics, 
  // but since useAuth might not expose it directly, let's see. 
  // Usually login expects email/password. We will instead directly set localStorage and dispatch or reload.
  // Alternatively, we can use the same context set mechanism if available.
  
  const hasFetched = useRef(false);

  useEffect(() => {
    const code = searchParams.get('code');
    if (!code) {
      navigate('/login');
      return;
    }

    if (hasFetched.current) return;
    hasFetched.current = true;

    const authenticateWithGithub = async () => {
      try {
        const { data } = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/github`, { code });
        
        localStorage.setItem('token', data.token);
        window.location.href = '/';
      } catch (err) {
        console.error('GitHub auth failed:', err.response?.data || err.message);
        alert('GitHub authentication failed');
        navigate('/login');
      }
    };

    authenticateWithGithub();
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen bg-dark flex flex-col items-center justify-center p-4 text-white">
      <div className="animate-pulse flex flex-col items-center gap-4">
        <Sparkles size={48} className="text-zinc-400" />
        <h2 className="text-xl font-medium tracking-tight text-zinc-300">Authenticating with GitHub...</h2>
      </div>
    </div>
  );
};

export default GithubCallback;
