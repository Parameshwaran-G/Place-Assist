import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { resumeAPI, analysisAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Spinner from '../components/Spinner';
import { UploadCloud, CheckCircle, FileText, Trash2, ShieldAlert } from 'lucide-react';

const UploadResume = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [roleTitle, setRoleTitle] = useState('Software Engineer');
  const [existingResume, setExistingResume] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const roles = [
    'Software Engineer',
    'Java Developer',
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer',
    'Data Analyst',
    'Data Engineer',
    'AI Engineer',
    'Machine Learning Engineer',
    'DevOps Engineer',
    'Cloud Engineer',
    'Salesforce Developer',
    'SAP ABAP Developer',
    'Cyber Security Engineer',
    'Mobile App Developer'
  ];

  useEffect(() => {
    fetchResumeMetadata();
  }, []);

  const fetchResumeMetadata = async () => {
    try {
      const res = await resumeAPI.get();
      if (res.data.success && res.data.resume) {
        setExistingResume(res.data.resume);
      }
    } catch (err) {
      console.error('Failed to load resume details:', err.message);
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setMessage({ type: '', text: '' });
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setMessage({ type: 'error', text: 'Please select a file to upload first.' });
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);

    setUploading(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await resumeAPI.upload(formData);
      if (res.data.success) {
        setExistingResume(res.data.resume);
        setFile(null);
        setMessage({ type: 'success', text: 'Resume uploaded and parsed successfully!' });
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'File upload failed. Ensure format is .pdf or .docx.'
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to remove your uploaded resume?')) return;

    try {
      const res = await resumeAPI.delete();
      if (res.data.success) {
        setExistingResume(null);
        setMessage({ type: 'success', text: 'Resume removed successfully.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to delete resume.' });
    }
  };

  const handleTriggerAnalysis = async () => {
    if (!existingResume) {
      setMessage({ type: 'error', text: 'You must upload a resume before starting analysis.' });
      return;
    }

    setLoading(true);
    setLoadingMessage('AI Agents coordinating analysis...');

    try {
      const res = await analysisAPI.trigger(roleTitle);
      if (res.data.success) {
        // Redirect to dashboard on complete
        navigate('/dashboard');
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Analysis pipeline encountered an error. Please try again.'
      });
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Spinner message={loadingMessage} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row">
        <Sidebar />

        <main className="flex-1 p-6 md:p-10 max-w-4xl">
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Upload Resume & Target Role</h1>
            <p className="text-slate-400 mt-2">Upload your career profile and select your goal role to initiate AI analysis.</p>
          </div>

          {message.text && (
            <div className={`p-4 rounded-xl flex items-center gap-3 mb-6 border ${
              message.type === 'success' 
                ? 'bg-success/10 border-success/20 text-success' 
                : 'bg-red-500/10 border-red-500/20 text-red-400'
            }`}>
              {message.type === 'success' ? <CheckCircle className="w-5 h-5 shrink-0" /> : <ShieldAlert className="w-5 h-5 shrink-0" />}
              <span className="text-sm font-medium">{message.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left: Upload file card */}
            <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-white mb-4">Resume File (.pdf / .docx)</h3>
                
                {existingResume ? (
                  <div className="p-4 bg-slate-900/60 border border-darkBorder rounded-xl mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileText className="w-8 h-8 text-primary-light" />
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-bold text-white truncate max-w-[180px]">{existingResume.fileName}</span>
                        <span className="text-xs text-slate-400">{(existingResume.fileSize / 1024).toFixed(1)} KB</span>
                      </div>
                    </div>
                    <button 
                      onClick={handleDelete}
                      className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                      title="Delete Resume"
                    >
                      <Trash2 className="w-4.5 h-4.5" />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleUpload}>
                    <div className="border-2 border-dashed border-darkBorder hover:border-accent/40 rounded-xl p-8 flex flex-col items-center justify-center gap-3 transition-colors mb-4 relative cursor-pointer group">
                      <input 
                        type="file" 
                        onChange={handleFileChange}
                        accept=".pdf,.docx"
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <UploadCloud className="w-10 h-10 text-slate-500 group-hover:text-accent transition-colors" />
                      <span className="text-sm font-semibold text-slate-300">
                        {file ? file.name : 'Select or Drag file here'}
                      </span>
                      <span className="text-xs text-slate-500">PDF or DOCX (Max 5MB)</span>
                    </div>

                    {file && (
                      <button
                        type="submit"
                        disabled={uploading}
                        className="w-full py-2.5 bg-accent hover:bg-accent-dark text-darkBg font-bold rounded-xl transition-all shadow-neonAccent flex items-center justify-center gap-2"
                      >
                        {uploading ? 'Parsing File...' : 'Upload & Parse Resume'}
                      </button>
                    )}
                  </form>
                )}
              </div>
              <div className="text-xs text-slate-500 mt-4 leading-relaxed">
                Note: Uploading a new resume will replace any existing document and its evaluations.
              </div>
            </div>

            {/* Right: Select Role and Analyze */}
            <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-white mb-4">Target Job Role</h3>
                <p className="text-slate-400 text-sm mb-4 leading-relaxed">
                  Choose the job profile you are prepping for. The 10 AI Agents will compare your resume against the industry standards for this exact role.
                </p>

                <div className="mb-6">
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Select Target Profile</label>
                  <select 
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-900 border border-darkBorder rounded-xl text-slate-100 focus:outline-none focus:border-primary-light transition-colors"
                  >
                    {roles.map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <button
                  onClick={handleTriggerAnalysis}
                  disabled={!existingResume}
                  className="w-full py-4 bg-primary hover:bg-primary-dark disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-extrabold rounded-xl transition-all shadow-neonPrimary flex items-center justify-center gap-2"
                >
                  Start AI Audit Collective
                </button>
                {!existingResume && (
                  <p className="text-xs text-center text-red-400 mt-2">Upload a resume file to unlock evaluation.</p>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default UploadResume;
