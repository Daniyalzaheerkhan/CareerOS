import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  ExternalLink,
  ChevronRight,
  TrendingDown,
  Clock,
  CheckCircle2,
  XCircle,
  LayoutGrid,
  List,
  Trash2
} from 'lucide-react';
import { applicationAPI, resumeAPI } from '../services/api';
import { cn } from '../utils/cn';

const statusColors = {
  Applied: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  Interview: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  Assessment: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  Offer: 'bg-green-500/10 text-green-500 border-green-500/20',
  Rejected: 'bg-red-500/10 text-red-500 border-red-500/20',
  Wishlist: 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20',
};

const Applications = () => {
  const [apps, setApps] = useState([]);
  const [view, setView] = useState('table');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [resumes, setResumes] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    company: '',
    position: '',
    status: 'Applied',
    jobLink: '',
    location: '',
    salary: '',
    resumeUsed: '',
    matchScore: ''
  });

  const handleAddClick = (status = 'Applied') => {
    setFormData({ ...formData, status });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData };
      if (!payload.resumeUsed) delete payload.resumeUsed;
      if (!payload.matchScore) delete payload.matchScore;
      
      await applicationAPI.create(payload);
      setIsModalOpen(false);
      setFormData({ company: '', position: '', status: 'Applied', jobLink: '', location: '', salary: '', resumeUsed: '', matchScore: '' });
      const { data } = await applicationAPI.getAll();
      setApps(data);
    } catch (err) {
      console.error(err);
      alert('Failed to add application');
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appsRes, resumesRes] = await Promise.all([
          applicationAPI.getAll(),
          resumeAPI.getAll()
        ]);
        setApps(appsRes.data);
        setResumes(resumesRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this application?')) return;
    try {
      await applicationAPI.delete(id);
      setApps(apps.filter(app => app._id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete application');
    }
  };

  const filteredApps = apps.filter(app => 
    app.company.toLowerCase().includes(search.toLowerCase()) || 
    app.position.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Applications</h1>
          <p className="text-zinc-400">Track your job applications and status</p>
        </div>
        <button onClick={() => handleAddClick()} className="btn-primary flex items-center gap-2">
          <Plus size={18} />
          Add Application
        </button>
      </header>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
          <input 
            type="text" 
            placeholder="Search company or position..." 
            className="input-field w-full pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 bg-white/5 p-1 rounded-lg border border-white/10">
          <button 
            onClick={() => setView('table')}
            className={cn(
              "p-2 rounded-md transition-all",
              view === 'table' ? "bg-white/10 text-white" : "text-zinc-500 hover:text-white"
            )}
          >
            <List size={18} />
          </button>
          <button 
            onClick={() => setView('kanban')}
            className={cn(
              "p-2 rounded-md transition-all",
              view === 'kanban' ? "bg-white/10 text-white" : "text-zinc-500 hover:text-white"
            )}
          >
            <LayoutGrid size={18} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="glass-card h-16 animate-pulse" />
          ))}
        </div>
      ) : view === 'table' ? (
        <div className="glass-card overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-white/5 text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
              <tr>
                <th className="px-6 py-4">Company</th>
                <th className="px-6 py-4">Position</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Match</th>
                <th className="px-6 py-4">Applied</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredApps.map((app) => (
                <tr key={app._id} className="hover:bg-white/[0.02] transition-all group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-white/5 flex items-center justify-center font-bold text-xs">
                        {app.company[0]}
                      </div>
                      <span className="font-medium">{app.company}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-400">{app.position}</td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-1 rounded-full text-[10px] font-bold border",
                      statusColors[app.status]
                    )}>
                      {app.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {app.matchScore ? (
                      <div className="flex items-center gap-2">
                        <div className="w-12 h-1.5 bg-white/5 rounded-full overflow-hidden">
                          <div 
                            className={cn(
                              "h-full rounded-full",
                              app.matchScore >= 80 ? "bg-green-500" : app.matchScore >= 60 ? "bg-amber-500" : "bg-red-500"
                            )}
                            style={{ width: `${app.matchScore}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-zinc-400">{app.matchScore}%</span>
                      </div>
                    ) : (
                      <span className="text-[10px] text-zinc-500">--</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-xs text-zinc-500">
                    {new Date(app.appliedDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 hover:bg-white/5 rounded-lg text-zinc-500 hover:text-white transition-all">
                        <MoreHorizontal size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(app._id)}
                        className="p-2 hover:bg-red-500/10 rounded-lg text-zinc-500 hover:text-red-500 transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {Object.keys(statusColors).map(status => (
            <div key={status} className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500">
                  {status} ({filteredApps.filter(a => a.status === status).length})
                </h3>
              </div>
              <div className="space-y-3">
                {filteredApps.filter(a => a.status === status).map(app => (
                  <motion.div 
                    layoutId={app._id}
                    key={app._id}
                    className="glass-card p-4 text-sm hover:border-white/20 transition-all cursor-grab active:cursor-grabbing"
                  >
                    <p className="font-semibold mb-1">{app.company}</p>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <p className="text-xs text-zinc-400">{app.position}</p>
                      {app.matchScore && (
                        <span className={cn(
                          "text-[9px] font-black px-1.5 py-0.5 rounded",
                          app.matchScore >= 80 ? "bg-green-500/10 text-green-500" : "bg-amber-500/10 text-amber-500"
                        )}>
                          {app.matchScore}%
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-zinc-500 mt-2">
                      <span>{new Date(app.appliedDate).toLocaleDateString()}</span>
                      <div className="flex items-center gap-2">
                        {app.jobLink && <ExternalLink size={12} className="hover:text-white cursor-pointer" />}
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(app._id);
                          }}
                          className="hover:text-red-500 transition-colors p-1"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
                <button 
                  onClick={() => handleAddClick(status)}
                  className="w-full py-2 border border-dashed border-white/10 rounded-xl text-zinc-500 hover:text-white hover:border-white/20 text-xs transition-all flex items-center justify-center gap-1"
                >
                  <Plus size={14} /> Add
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-card w-full max-w-md p-8 relative">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-zinc-500 hover:text-white"><XCircle size={24} /></button>
            <h2 className="text-2xl font-bold mb-6">New Application</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-zinc-500">Company</label>
                <input required className="input-field w-full" value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-zinc-500">Position</label>
                <input required className="input-field w-full" value={formData.position} onChange={e => setFormData({...formData, position: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-zinc-500">Status</label>
                  <select className="input-field w-full" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                    {Object.keys(statusColors).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-zinc-500">Location</label>
                  <input className="input-field w-full" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-zinc-500">Resume Used</label>
                  <select className="input-field w-full" value={formData.resumeUsed} onChange={e => setFormData({...formData, resumeUsed: e.target.value})}>
                    <option value="">Select Resume</option>
                    {resumes.map(r => <option key={r._id} value={r._id}>{r.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-zinc-500">ATS Match Score (%)</label>
                  <input 
                    type="number" 
                    min="0" 
                    max="100" 
                    className="input-field w-full" 
                    placeholder="e.g. 85"
                    value={formData.matchScore} 
                    onChange={e => setFormData({...formData, matchScore: e.target.value})} 
                  />
                </div>
              </div>
              <button className="btn-primary w-full py-3 mt-4">Add Application</button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Applications;
