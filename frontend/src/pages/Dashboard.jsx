import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Briefcase, 
  FileCheck, 
  Calendar, 
  TrendingUp, 
  ChevronRight,
  Plus
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { applicationAPI } from '../services/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total: 0,
    interviews: 0,
    offers: 0,
    matchRate: 0
  });
  const [chartData, setChartData] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data: apps } = await applicationAPI.getAll();
        const scoredApps = apps.filter(a => a.matchScore);
        const avgMatch = scoredApps.length > 0 
          ? Math.round(scoredApps.reduce((acc, curr) => acc + curr.matchScore, 0) / scoredApps.length)
          : 0;

        setStats(prev => ({
          ...prev,
          total: apps.length,
          interviews: apps.filter(a => a.status === 'Interview').length,
          offers: apps.filter(a => a.status === 'Offer').length,
          matchRate: avgMatch
        }));

        const monthCounts = {};
        apps.forEach(app => {
           const d = new Date(app.createdAt || Date.now());
           const month = d.toLocaleString('default', { month: 'short' });
           monthCounts[month] = (monthCounts[month] || 0) + 1;
        });

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        
        let cData = months
          .filter(m => monthCounts[m] !== undefined || m === new Date().toLocaleString('default', { month: 'short' }))
          .map(m => ({ name: m, applications: monthCounts[m] || 0 }));
          
        if (cData.length === 0) {
           cData.push({ name: new Date().toLocaleString('default', { month: 'short' }), applications: 0 });
        }
        
        setChartData(cData);

        const sortedApps = [...apps].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 4);
        setRecentActivities(sortedApps);
      } catch (err) {
        console.error(err);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    { label: 'Total Applications', value: stats.total, icon: Briefcase, color: 'text-blue-500' },
    { label: 'Interviews', value: stats.interviews, icon: Calendar, color: 'text-purple-500' },
    { label: 'Match Average', value: `${stats.matchRate}%`, icon: FileCheck, color: 'text-green-500' },
    { label: 'Offers Received', value: stats.offers, icon: TrendingUp, color: 'text-amber-500' },
  ];

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
          <p className="text-zinc-400">Track your application progress and AI insights</p>
        </div>
        <button onClick={() => navigate('/applications')} className="btn-primary flex items-center gap-2">
          <Plus size={18} />
          New Application
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-2 rounded-lg bg-white/5 ${stat.color}`}>
                <stat.icon size={20} />
              </div>
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Live</span>
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm text-zinc-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold">Application Trend</h3>
            <select className="bg-transparent text-xs text-zinc-400 border-none outline-none focus:ring-0">
              <option>Last 6 Months</option>
              <option>Last Year</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ffffff" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#ffffff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#71717a" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#71717a" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #ffffff10', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="applications" 
                  stroke="#ffffff" 
                  fillOpacity={1} 
                  fill="url(#colorApps)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold">Recent Activity</h3>
            <button className="text-xs text-zinc-400 hover:text-white flex items-center gap-1">
              View all <ChevronRight size={14} />
            </button>
          </div>
          <div className="space-y-6">
            {recentActivities.length === 0 ? (
              <p className="text-sm text-zinc-500">No recent activity found.</p>
            ) : (
              recentActivities.map((activity, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-2" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Applied for {activity.jobTitle}</p>
                    <p className="text-xs text-zinc-500">at {activity.company} • {new Date(activity.createdAt || Date.now()).toLocaleDateString()}</p>
                  </div>
                  <div className="text-[10px] font-bold text-zinc-500 bg-white/5 px-2 py-1 rounded uppercase">
                    {activity.status || 'APPLIED'}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
