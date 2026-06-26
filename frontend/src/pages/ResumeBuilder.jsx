import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Save, 
  Download, 
  Plus, 
  Trash2, 
  ChevronLeft,
  Layout,
  Type,
  Briefcase,
  GraduationCap,
  Wrench
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import html2pdf from 'html2pdf.js';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import { saveAs } from 'file-saver';
import { resumeAPI } from '../services/api';

const ResumeBuilder = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const resumeRef = useRef();
  const [loading, setLoading] = useState(false);
  const initialData = location.state?.resume || {};
  const [resumeData, setResumeData] = useState({
    personalInfo: initialData.personalInfo || {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '+1 234 567 890',
      location: 'New York, NY',
      links: []
    },
    summary: initialData.summary || 'Experienced Software Engineer with a passion for building scalable web applications.',
    skills: initialData.skills || ['React', 'Node.js', 'MongoDB', 'Tailwind CSS'],
    experience: initialData.experience || [
      {
        jobTitle: 'Senior Dev',
        company: 'Vercel',
        startDate: '2021',
        endDate: 'Present',
        description: ['Led the development of Next.js features', 'Improved performance by 40%']
      }
    ],
    education: initialData.education || [
      {
        school: 'Tech University',
        degree: 'BS in Computer Science',
        startDate: '2016',
        endDate: '2020'
      }
    ],
    projects: initialData.projects || [],
    certifications: initialData.certifications || []
  });

  const handleAddExperience = () => {
    setResumeData({
      ...resumeData,
      experience: [...resumeData.experience, {
        jobTitle: '',
        company: '',
        startDate: '',
        endDate: '',
        description: ['']
      }]
    });
  };

  const handleDeleteExperience = (index) => {
    const newExp = resumeData.experience.filter((_, i) => i !== index);
    setResumeData({ ...resumeData, experience: newExp });
  };

  const handleSkillChange = (index, value) => {
    const newSkills = [...resumeData.skills];
    newSkills[index] = value;
    setResumeData({ ...resumeData, skills: newSkills });
  };

  const handleAddSkill = () => {
    setResumeData({ ...resumeData, skills: [...resumeData.skills, ''] });
  };

  const handleRemoveSkill = (index) => {
    setResumeData({ ...resumeData, skills: resumeData.skills.filter((_, i) => i !== index) });
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      if (resumeData._id) {
        await resumeAPI.update(resumeData._id, resumeData);
      } else {
        await resumeAPI.create({ ...resumeData, name: `Resume_${Date.now()}` });
      }
      alert('Resume saved successfully!');
      navigate('/resumes');
    } catch (err) {
      console.error(err);
      alert('Failed to save resume');
    } finally {
      setLoading(false);
    }
  };

  const handleJSONExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(resumeData, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `${resumeData.personalInfo.fullName}_resume.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleDOCXExport = async () => {
    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          new Paragraph({
            text: resumeData.personalInfo.fullName,
            heading: HeadingLevel.TITLE,
          }),
          new Paragraph({
            children: [
              new TextRun(`${resumeData.personalInfo.email} | ${resumeData.personalInfo.phone} | ${resumeData.personalInfo.location}`),
            ],
          }),
          new Paragraph({ text: "Summary", heading: HeadingLevel.HEADING_1 }),
          new Paragraph({ text: resumeData.summary }),
          new Paragraph({ text: "Experience", heading: HeadingLevel.HEADING_1 }),
          ...resumeData.experience.flatMap(exp => [
            new Paragraph({
              children: [
                new TextRun({ text: `${exp.jobTitle} at ${exp.company}`, bold: true }),
                new TextRun({ text: ` (${exp.startDate} - ${exp.endDate})`, italics: true }),
              ]
            }),
            ...exp.description.map(desc => new Paragraph({ text: `• ${desc}`, bullet: { level: 0 } }))
          ]),
          new Paragraph({ text: "Skills", heading: HeadingLevel.HEADING_1 }),
          new Paragraph({ text: resumeData.skills.join(', ') }),
        ],
      }],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${resumeData.personalInfo.fullName}_resume.docx`);
  };

  const handleDownload = () => {
    const element = resumeRef.current;
    const opt = {
      margin: 0,
      filename: `${resumeData.personalInfo.fullName}_Resume.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    html2pdf().from(element).set(opt).save();
  };

  return (
    <div className="flex bg-dark h-screen overflow-hidden">
      {/* Sidebar Editor */}
      <div className="w-1/3 border-r border-white/10 bg-dark/50 backdrop-blur-xl overflow-y-auto p-6 space-y-8">
        <header className="flex items-center gap-4 mb-4">
          <button onClick={() => navigate('/resumes')} className="p-2 hover:bg-white/5 rounded-full transition-all">
            <ChevronLeft size={20} />
          </button>
          <h1 className="text-xl font-bold">Resume Builder</h1>
        </header>

        <section className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
            <Type size={14} /> Personal Info
          </h2>
          <div className="space-y-3">
            <input 
              className="input-field w-full text-sm" 
              placeholder="Full Name"
              value={resumeData.personalInfo.fullName}
              onChange={(e) => setResumeData({...resumeData, personalInfo: {...resumeData.personalInfo, fullName: e.target.value}})}
            />
            <input 
              className="input-field w-full text-sm" 
              placeholder="Email"
              value={resumeData.personalInfo.email}
              onChange={(e) => setResumeData({...resumeData, personalInfo: {...resumeData.personalInfo, email: e.target.value}})}
            />
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
            <Briefcase size={14} /> Experience
          </h2>
          {resumeData.experience.map((exp, i) => (
            <div key={i} className="p-4 bg-white/5 rounded-xl border border-white/5 relative group">
              <button 
                onClick={() => handleDeleteExperience(i)}
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 text-red-500 hover:bg-red-500/10 rounded"
              >
                <Trash2 size={14} />
              </button>
              <input 
                className="bg-transparent border-none p-0 focus:ring-0 text-sm font-bold w-full" 
                placeholder="Job Title"
                value={exp.jobTitle}
                onChange={(e) => {
                  const newExp = [...resumeData.experience];
                  newExp[i].jobTitle = e.target.value;
                  setResumeData({...resumeData, experience: newExp});
                }}
              />
              <input 
                className="bg-transparent border-none p-0 focus:ring-0 text-xs text-zinc-400 w-full" 
                placeholder="Company"
                value={exp.company}
                onChange={(e) => {
                  const newExp = [...resumeData.experience];
                  newExp[i].company = e.target.value;
                  setResumeData({...resumeData, experience: newExp});
                }}
              />
            </div>
          ))}
          <button 
            onClick={handleAddExperience}
            className="w-full py-2 border border-dashed border-white/10 rounded-xl text-xs text-zinc-500 hover:text-white transition-all flex items-center justify-center gap-2"
          >
            <Plus size={14} /> Add Experience
          </button>
        </section>

        <section className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
            <Wrench size={14} /> Skills
          </h2>
          <div className="flex flex-wrap gap-2">
            {resumeData.skills.map((skill, i) => (
              <div key={i} className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-lg px-2 py-1">
                <input 
                  className="bg-transparent border-none p-0 focus:ring-0 text-xs w-20" 
                  value={skill}
                  onChange={(e) => handleSkillChange(i, e.target.value)}
                />
                <button onClick={() => handleRemoveSkill(i)} className="text-zinc-500 hover:text-red-500">
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
            <button onClick={handleAddSkill} className="p-1 hover:bg-white/5 rounded border border-dashed border-white/10 text-zinc-500">
              <Plus size={12} />
            </button>
          </div>
        </section>

        <div className="pt-8 space-y-3">
          <button 
            onClick={handleSave} 
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            <Save size={18} /> {loading ? 'Saving...' : 'Save Changes'}
          </button>
          <div className="grid grid-cols-3 gap-2">
            <button onClick={handleDownload} className="btn-secondary text-[10px] py-2 flex flex-col items-center gap-1">
              <Download size={14} /> PDF
            </button>
            <button onClick={handleJSONExport} className="btn-secondary text-[10px] py-2 flex flex-col items-center gap-1">
              <Download size={14} /> JSON
            </button>
            <button onClick={handleDOCXExport} className="btn-secondary text-[10px] py-2 flex flex-col items-center gap-1">
              <Download size={14} /> DOCX
            </button>
          </div>
        </div>
      </div>

      {/* Live Preview */}
      <div className="flex-1 overflow-y-auto p-12 bg-zinc-900/50">
        <div 
          ref={resumeRef}
          className="max-w-[8.5in] min-h-[11in] mx-auto bg-white text-black p-12 shadow-2xl space-y-8"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          <header className="text-center border-b-2 border-black pb-8">
            <h1 className="text-4xl font-bold mb-2 uppercase tracking-tight">{resumeData.personalInfo.fullName}</h1>
            <div className="flex justify-center gap-4 text-sm text-zinc-600">
              <span>{resumeData.personalInfo.email}</span>
              <span>•</span>
              <span>{resumeData.personalInfo.phone}</span>
              <span>•</span>
              <span>{resumeData.personalInfo.location}</span>
            </div>
          </header>

          <section>
            <h2 className="text-lg font-bold uppercase tracking-widest border-b border-zinc-200 mb-4 pb-1">Summary</h2>
            <p className="text-sm leading-relaxed text-zinc-800">{resumeData.summary}</p>
          </section>

          <section>
            <h2 className="text-lg font-bold uppercase tracking-widest border-b border-zinc-200 mb-4 pb-1">Experience</h2>
            <div className="space-y-6">
              {resumeData.experience.map((exp, i) => (
                <div key={i}>
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="font-bold text-base">{exp.jobTitle}</h3>
                    <span className="text-sm text-zinc-600 font-medium">{exp.startDate} – {exp.endDate}</span>
                  </div>
                  <p className="text-sm font-semibold text-zinc-700 mb-2">{exp.company}</p>
                  <ul className="list-disc pl-5 space-y-1">
                    {exp.description.map((point, j) => (
                      <li key={j} className="text-sm text-zinc-800 leading-snug">{point}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold uppercase tracking-widest border-b border-zinc-200 mb-4 pb-1">Skills</h2>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {resumeData.skills.map((skill, i) => (
                <span key={i} className="text-sm font-medium text-zinc-800">• {skill}</span>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold uppercase tracking-widest border-b border-zinc-200 mb-4 pb-1">Education</h2>
            {resumeData.education.map((edu, i) => (
              <div key={i} className="flex justify-between items-baseline mb-2">
                <div>
                  <h3 className="font-bold text-sm tracking-tight">{edu.school}</h3>
                  <p className="text-sm text-zinc-700">{edu.degree}</p>
                </div>
                <span className="text-sm text-zinc-600 font-medium">{edu.startDate} – {edu.endDate}</span>
              </div>
            ))}
          </section>

          {resumeData.projects && resumeData.projects.length > 0 && (
            <section>
              <h2 className="text-lg font-bold uppercase tracking-widest border-b border-zinc-200 mb-4 pb-1">Projects</h2>
              <div className="space-y-4">
                {resumeData.projects.map((proj, i) => (
                  <div key={i}>
                    <div className="flex justify-between items-baseline mb-1">
                      <h3 className="font-bold text-sm">{proj.name}</h3>
                      {proj.link && <span className="text-xs text-blue-600">{proj.link}</span>}
                    </div>
                    <p className="text-sm text-zinc-800 leading-snug mb-1">{proj.description}</p>
                    {proj.technologies && proj.technologies.length > 0 && (
                      <p className="text-xs text-zinc-600">Technologies: {proj.technologies.join(', ')}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {resumeData.certifications && resumeData.certifications.length > 0 && (
            <section>
              <h2 className="text-lg font-bold uppercase tracking-widest border-b border-zinc-200 mb-4 pb-1">Certifications</h2>
              <div className="space-y-2">
                {resumeData.certifications.map((cert, i) => (
                  <div key={i} className="flex justify-between items-baseline">
                    <div>
                      <h3 className="font-bold text-sm tracking-tight">{cert.name}</h3>
                      <p className="text-sm text-zinc-700">{cert.issuer}</p>
                    </div>
                    <span className="text-sm text-zinc-600 font-medium">{cert.date}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
