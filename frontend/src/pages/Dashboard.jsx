import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { analysisAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Spinner from '../components/Spinner';
import RadialGauge from '../components/RadialGauge';
import { 
  TrendingUp, 
  BookOpen, 
  FileText, 
  HelpCircle, 
  Award, 
  AlertCircle, 
  ChevronRight,
  Sparkles,
  Search,
  CheckCircle2
} from 'lucide-react';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await analysisAPI.getDashboard();
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Error fetching dashboard details:', err.message);
      setError('Failed to load dashboard metrics. Try executing a resume analysis.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Spinner message="Retrieving placement analytics..." />
        </div>
      </div>
    );
  }

  // If user has not uploaded/analyzed a resume yet
  if (error || !data || !data.hasData) {
    return (
      <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
        <Navbar />
        <div className="flex-1 flex flex-col md:flex-row">
          <Sidebar />
          <main className="flex-1 p-6 md:p-10 flex flex-col items-center justify-center text-center max-w-2xl mx-auto">
            <div className="bg-primary/10 border border-primary/20 p-4 rounded-full text-primary-light mb-6 shadow-neonPrimary animate-pulse">
              <Sparkles className="w-12 h-12" />
            </div>
            <h2 className="text-3xl font-extrabold text-white mb-3">No Placement Profile Found</h2>
            <p className="text-slate-400 mb-8 leading-relaxed">
              Before the AI Agents can run audit checks, you must upload your resume and select a target job role.
            </p>
            <Link 
              to="/upload-resume" 
              className="px-8 py-4 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl transition-all shadow-neonPrimary flex items-center gap-2"
            >
              Upload & Setup Profile
              <ChevronRight className="w-5 h-5" />
            </Link>
          </main>
        </div>
      </div>
    );
  }

  const { metrics, roleTitle, analysis, skillGap, recommendations, roadmap } = data;

  return (
    <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row">
        <Sidebar />

        <main className="flex-1 p-6 md:p-10 overflow-y-auto space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-darkBorder pb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-accent mb-2">
                <Award className="w-3.5 h-3.5" />
                Target Role: {roleTitle}
              </div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">Placement Dashboard</h1>
              <p className="text-slate-400 text-sm mt-1">Real-time stats compiled from the 10 specialized AI agents.</p>
            </div>
            <div className="flex gap-3">
              <Link 
                to="/upload-resume" 
                className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-sm text-slate-300 font-semibold border border-darkBorder rounded-xl transition-colors"
              >
                Change Role / Resume
              </Link>
              <Link 
                to="/mock-interviews" 
                className="px-4 py-2.5 bg-primary hover:bg-primary-dark text-sm text-white font-semibold rounded-xl shadow-neonPrimary transition-all"
              >
                Start Mock Interview
              </Link>
            </div>
          </div>

          {/* Scores Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <RadialGauge 
              value={metrics.placementReadinessScore} 
              title="Placement Readiness" 
              subtitle="Overall Index"
              colorClass="stroke-accent"
              size={130}
            />
            <RadialGauge 
              value={metrics.resumeScore} 
              title="Resume Quality" 
              subtitle="AI Scored"
              colorClass="stroke-primary-light"
              size={130}
            />
            <RadialGauge 
              value={metrics.atsScore} 
              title="ATS Compatibility" 
              subtitle="Parser Fit"
              colorClass="stroke-success"
              size={130}
            />
            <RadialGauge 
              value={metrics.problemSolvingScore} 
              title="DSA Readiness" 
              subtitle="Coding Score"
              colorClass="stroke-warning"
              size={130}
            />
          </div>

          {/* Core Analytics Blocks */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Column 1: Strengths & Weaknesses */}
            <div className="glass-panel p-6 rounded-2xl md:col-span-2 space-y-6">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Search className="w-5 h-5 text-accent" />
                Resume Audit Summary
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Strengths */}
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-success flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Key Strengths
                  </h4>
                  <ul className="space-y-2">
                    {analysis.strengths.slice(0, 4).map((str, idx) => (
                      <li key={idx} className="text-xs text-slate-300 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                        {str}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Weaknesses */}
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-error flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    Critical Weaknesses
                  </h4>
                  <ul className="space-y-2">
                    {analysis.weaknesses.slice(0, 4).map((weak, idx) => (
                      <li key={idx} className="text-xs text-slate-300 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                        {weak}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="text-center pt-2">
                <Link to="/resume-evaluation" className="text-xs font-semibold text-accent hover:text-accent-light transition-colors inline-flex items-center gap-1">
                  View Detailed AI Bullet Rewrites & Density Chart
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Column 2: Roadmap Progress & Skill Gaps */}
            <div className="glass-panel p-6 rounded-2xl space-y-6 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
                  <BookOpen className="w-5 h-5 text-primary-light" />
                  Roadmap & Skill Gaps
                </h3>

                {/* Progress bar */}
                <div className="mb-6 bg-slate-900 p-4 rounded-xl border border-darkBorder">
                  <div className="flex justify-between items-center text-xs font-semibold mb-2">
                    <span className="text-slate-400">Roadmap Completion</span>
                    <span className="text-primary-light">{metrics.learningProgress}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary animate-progress rounded-full"
                      style={{ width: `${metrics.learningProgress}%` }}
                    ></div>
                  </div>
                </div>

                {/* Critical Gaps List */}
                <div className="space-y-3">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Gaps to Bridge</span>
                  <div className="space-y-2">
                    {skillGap?.gaps.slice(0, 3).map((gap, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-slate-900/40 border border-slate-800 p-3 rounded-xl">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-white">{gap.concept}</span>
                          <span className="text-[10px] text-slate-400 mt-0.5 truncate max-w-[150px]">{gap.description}</span>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          gap.severity === 'Critical' 
                            ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          {gap.severity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="text-center pt-4 border-t border-darkBorder mt-4">
                <Link to="/roadmap" className="text-xs font-semibold text-primary-light hover:text-white transition-colors inline-flex items-center gap-1">
                  Go to Weekly Study Checklist
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
