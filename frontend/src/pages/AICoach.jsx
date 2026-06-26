import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  Target, 
  FileEdit, 
  MessageSquare,
  FileText,
  Search,
  CheckCircle2,
  XCircle,
  Copy,
  ChevronRight,
  BrainCircuit,
  Rocket
} from 'lucide-react';
import { resumeAPI, aiAPI } from '../services/api';
import { cn } from '../utils/cn';

const AICoach = () => {
  const [activeTab, setActiveTab] = useState('match');
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [position, setPosition] = useState('');
  const [tone, setTone] = useState('professional');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState({});

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const { data } = await resumeAPI.getAll();
        setResumes(data);
        if (data.length > 0) setSelectedResume(data[0]._id);
      } catch (err) {
        console.error(err);
      }
    };
    fetchResumes();
  }, []);

  const handleAction = async (type) => {
    if (!selectedResume || !jobDescription) return;
    setLoading(true);
    setLoading(true);
    try {
      let data;
      if (type === 'match') {
        ({ data } = await aiAPI.match({ resumeId: selectedResume, jobDescription }));
      } else if (type === 'letter') {
        ({ data } = await aiAPI.coverLetter({ 
          resumeId: selectedResume, 
          jobDescription, 
          companyName: companyName || 'Hiring Manager', 
          position: position || 'Suitable Position', 
          tone 
        }));
      } else if (type === 'interview') {
        ({ data } = await aiAPI.interview({ resumeId: selectedResume, jobDescription }));
      } else if (type === 'roadmap') {
        ({ data } = await aiAPI.careerRoadmap(selectedResume));
      }
      setResults(prev => ({ ...prev, [type]: { type, data } }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'match', label: 'Match Score', icon: Target },
    { id: 'letter', label: 'Cover Letter', icon: FileEdit },
    { id: 'interview', label: 'Interview Prep', icon: MessageSquare },
    { id: 'roadmap', label: 'Career Map', icon: Rocket },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Sparkles className="text-white" size={28} />
          AI Career Coach
        </h1>
        <p className="text-zinc-400">Optimize your application strategy with Gemini-powered insights</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Inputs */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-6 space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Select Resume</label>
              <select 
                className="input-field w-full"
                value={selectedResume}
                onChange={(e) => setSelectedResume(e.target.value)}
              >
                {resumes.map(r => (
                  <option key={r._id} value={r._id}>{r.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Job Description</label>
                <button 
                  onClick={async () => {
                    const text = await navigator.clipboard.readText();
                    setJobDescription(text);
                  }}
                  className="text-[10px] text-zinc-500 hover:text-white flex items-center gap-1 transition-all"
                >
                  <Copy size={10} /> Paste from clipboard
                </button>
              </div>
              <textarea 
                className="input-field w-full h-64 text-sm resize-none"
                placeholder="Paste the job description here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </div>

            {activeTab === 'letter' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-4 pt-4 border-t border-white/5">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Company Name</label>
                  <input className="input-field w-full" placeholder="e.g. Google" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Position</label>
                  <input className="input-field w-full" placeholder="e.g. Software Engineer" value={position} onChange={(e) => setPosition(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Tone</label>
                  <select className="input-field w-full" value={tone} onChange={(e) => setTone(e.target.value)}>
                    <option value="professional">Professional</option>
                    <option value="confident">Confident</option>
                    <option value="creative">Creative</option>
                    <option value="enthusiastic">Enthusiastic</option>
                  </select>
                </div>
              </motion.div>
            )}
            
            <button 
              onClick={() => handleAction(activeTab)}
              disabled={loading || !selectedResume || !jobDescription}
              className="btn-primary w-full mt-6 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <BrainCircuit size={18} />
              {loading ? 'Analyzing...' : `Generate ${tabs.find(t => t.id === activeTab).label}`}
            </button>
          </div>
        </div>

        {/* Right Side: Results */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex gap-2 p-1 bg-white/5 rounded-xl border border-white/10">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-medium transition-all",
                    activeTab === tab.id ? "bg-white/10 text-white" : "text-zinc-500 hover:text-white"
                  )}
                >
                  <Icon size={18} />
                  <span className="hidden md:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="min-h-[400px]">
            {!results[activeTab] && !loading ? (
              <div className="glass-card p-12 text-center h-full flex flex-col items-center justify-center">
                <BrainCircuit size={48} className="text-zinc-700 mb-4" />
                <h3 className="text-lg font-medium mb-2">Ready to analyze</h3>
                <p className="text-zinc-400 mb-6 max-w-sm">
                  Select a resume and paste a job description to generate AI-powered insights.
                </p>
                <button 
                  onClick={() => handleAction(activeTab)}
                  className="btn-primary"
                >
                  Analyze with AI
                </button>
              </div>
            ) : loading ? (
              <div className="glass-card p-12 text-center h-full flex flex-col items-center justify-center">
                <div className="w-12 h-12 border-t-2 border-white rounded-full animate-spin mb-4" />
                <p className="text-zinc-400">AI is thinking...</p>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  {results[activeTab]?.type === 'match' && <MatchResults data={results[activeTab].data} />}
                  {results[activeTab]?.type === 'letter' && <LetterResults data={results[activeTab].data} />}
                  {results[activeTab]?.type === 'interview' && <InterviewResults data={results[activeTab].data} />}
                  {results[activeTab]?.type === 'roadmap' && <RoadmapResults data={results[activeTab].data} />}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const MatchResults = ({ data }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-2 gap-4">
      <div className="glass-card p-6 text-center">
        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Match Score</p>
        <p className="text-5xl font-black text-white">{data.matchScore}%</p>
      </div>
      <div className="glass-card p-6 text-center">
        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">ATS Score</p>
        <p className="text-5xl font-black text-white">{data.atsCompatibilityScore}%</p>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="glass-card p-6">
        <h4 className="font-semibold mb-4 flex items-center gap-2">
          <CheckCircle2 size={18} className="text-green-500" />
          Strengths
        </h4>
        <ul className="space-y-2">
          {data.strengths.map((s, i) => (
            <li key={i} className="text-sm text-zinc-400 flex items-start gap-2">
              <span className="w-1 h-1 rounded-full bg-zinc-600 mt-2 flex-shrink-0" />
              {s}
            </li>
          ))}
        </ul>
      </div>
      <div className="glass-card p-6">
        <h4 className="font-semibold mb-4 flex items-center gap-2">
          <XCircle size={18} className="text-red-500" />
          Weaknesses
        </h4>
        <ul className="space-y-2">
          {data.weaknesses.map((w, i) => (
            <li key={i} className="text-sm text-zinc-400 flex items-start gap-2">
              <span className="w-1 h-1 rounded-full bg-zinc-600 mt-2 flex-shrink-0" />
              {w}
            </li>
          ))}
        </ul>
      </div>
    </div>

    <div className="glass-card p-6">
      <h4 className="font-semibold mb-4">Improvement Suggestions</h4>
      <div className="space-y-3">
        {data.improvementSuggestions.map((s, i) => (
          <div key={i} className="p-3 bg-white/5 rounded-lg border border-white/5 text-sm text-zinc-400">
            {s}
          </div>
        ))}
      </div>
    </div>
  </div>
);

const LetterResults = ({ data }) => (
  <div className="glass-card p-8">
    <div className="flex items-center justify-between mb-6">
      <h4 className="font-semibold">Generated Cover Letter</h4>
      <button className="p-2 hover:bg-white/5 rounded-lg text-zinc-400 hover:text-white transition-all flex items-center gap-2 text-xs">
        <Copy size={16} /> Copy Text
      </button>
    </div>
    <div className="bg-dark/50 p-6 rounded-xl border border-white/5 whitespace-pre-wrap text-sm text-zinc-300 leading-relaxed font-serif">
      {data.coverLetter}
    </div>
  </div>
);

const InterviewResults = ({ data }) => (
  <div className="space-y-6">
    {Object.entries(data).map(([category, questions], i) => (
      <div key={i} className="glass-card p-6">
        <h4 className="font-semibold mb-4 capitalize">{category.replace(/([A-Z])/g, ' $1')}</h4>
        <div className="space-y-6">
          {Array.isArray(questions) && questions.map((q, j) => (
            <div key={j} className="space-y-2">
              <p className="text-sm font-medium text-white flex items-start gap-2">
                <span className="text-zinc-500 font-bold">Q:</span>
                {q.question}
              </p>
              <div className="text-xs text-zinc-400 bg-white/[0.02] p-4 rounded-lg border border-white/5">
                <span className="text-zinc-500 font-bold uppercase block mb-2 tracking-widest text-[9px]">Sample Answer</span>
                {q.answer}
              </div>
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

const RoadmapResults = ({ data }) => (
  <div className="space-y-6">
    <div className="glass-card p-6">
      <h4 className="font-semibold mb-4">Target Career Paths</h4>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {data.careerPaths?.map((path, i) => (
          <div key={i} className="p-4 bg-white/5 rounded-xl border border-white/5">
            <p className="font-bold text-white mb-1">{path.title}</p>
            <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-tighter">Probable Fit: {path.fit}%</p>
          </div>
        ))}
      </div>
    </div>

    <div className="glass-card p-6">
      <h4 className="font-semibold mb-4">Skill Gap Analysis</h4>
      <div className="space-y-4">
        {data.missingSkills?.map((skill, i) => (
          <div key={i} className="flex items-center justify-between">
            <span className="text-sm text-zinc-400">{skill.name}</span>
            <div className="w-48 h-2 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-white/20" style={{ width: `${skill.gap}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default AICoach;
