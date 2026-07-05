import React, { useState, useEffect } from 'react';
import { analysisAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Spinner from '../components/Spinner';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  AlertTriangle,
  Info,
  CheckCircle,
  ChevronRight,
  Target,
  Clock,
  Zap,
  BookOpen,
} from 'lucide-react';

const SEVERITY_CONFIG = {
  Critical: {
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    barColor: 'bg-red-400',
    icon: AlertTriangle,
    pillClass: 'pill pill-danger',
    barWidth: 90,
  },
  Important: {
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
    barColor: 'bg-amber-400',
    icon: Info,
    pillClass: 'pill pill-warning',
    barWidth: 60,
  },
  Optional: {
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    barColor: 'bg-emerald-400',
    icon: CheckCircle,
    pillClass: 'pill pill-success',
    barWidth: 30,
  },
};

const ESTIMATED_TIME = {
  Critical: '4-6 weeks',
  Important: '2-4 weeks',
  Optional: '1-2 weeks',
};

const SkillGapAnalysis = () => {
  const [gaps, setGaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await analysisAPI.getDashboard();
      if (res.data.success && res.data.hasData) {
        setGaps(res.data.skillGap?.gaps || []);
        setRoleTitle(res.data.roleTitle || '');
      } else {
        setError('No skill gap data found. Please complete resume analysis first.');
      }
    } catch (err) {
      console.error('Failed to load skill gap data:', err.message);
      setError('Failed to load skill gap analysis.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Spinner message="Skill Gap Analyzer evaluating competencies..." />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
        <Navbar />
        <div className="flex-1 flex flex-col md:flex-row">
          <Sidebar />
          <main className="flex-1 p-6 md:p-10 flex flex-col items-center justify-center text-center max-w-2xl mx-auto">
            <TrendingUp className="w-16 h-16 text-primary mb-4 opacity-50" />
            <h2 className="text-2xl font-bold text-white mb-2">No Skill Gap Data</h2>
            <p className="text-slate-400 mb-6">{error}</p>
            <Link
              to="/upload-resume"
              className="px-6 py-3 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl shadow-neonPrimary transition-all flex items-center gap-2"
            >
              Start Analysis <ChevronRight className="w-4 h-4" />
            </Link>
          </main>
        </div>
      </div>
    );
  }

  const filtered = activeFilter === 'All' ? gaps : gaps.filter(g => g.severity === activeFilter);
  const criticalCount = gaps.filter(g => g.severity === 'Critical').length;
  const importantCount = gaps.filter(g => g.severity === 'Important').length;
  const optionalCount = gaps.filter(g => g.severity === 'Optional').length;
  const totalEstWeeks = criticalCount * 5 + importantCount * 3 + optionalCount * 1.5;

  return (
    <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 md:p-10 overflow-y-auto overflow-x-hidden max-w-7xl">
          {/* Header */}
          <div className="border-b border-darkBorder pb-5 mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-accent mb-2">
              <Target className="w-3.5 h-3.5" />
              Role: {roleTitle}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Skill Gap Analysis</h1>
            <p className="text-slate-400 text-sm mt-1">
              Identified competency gaps between your current skills and the requirements for {roleTitle}.
            </p>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
            {[
              { label: 'Total Gaps', value: gaps.length, color: 'text-white' },
              { label: 'Critical', value: criticalCount, color: 'text-red-400' },
              { label: 'Important', value: importantCount, color: 'text-amber-400' },
              { label: 'Optional', value: optionalCount, color: 'text-emerald-400' },
            ].map((s) => (
              <div key={s.label} className="glass-panel p-4 rounded-2xl text-center">
                <div className={`text-2xl font-extrabold ${s.color}`}>{s.value}</div>
                <div className="text-xs text-slate-400 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Gap list */}
            <div className="lg:col-span-2 space-y-4">
              {/* Filter buttons */}
              <div className="flex gap-2 flex-wrap mb-4">
                {['All', 'Critical', 'Important', 'Optional'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setActiveFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      activeFilter === f
                        ? 'bg-primary text-white shadow-neonPrimary'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-darkBorder'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              {filtered.length === 0 ? (
                <div className="text-center py-12 text-slate-500">No gaps in this category.</div>
              ) : (
                <div className="space-y-3">
                  {filtered.map((gap, idx) => {
                    const config = SEVERITY_CONFIG[gap.severity] || SEVERITY_CONFIG.Optional;
                    const IconComp = config.icon;
                    return (
                      <div
                        key={idx}
                        className={`glass-panel p-5 rounded-2xl border ${config.border} transition-all hover:shadow-sm`}
                      >
                        <div className="flex items-start gap-4">
                          <div className={`p-2 rounded-lg ${config.bg} flex-shrink-0`}>
                            <IconComp className={`w-4 h-4 ${config.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
                              <h3 className="text-sm font-bold text-white">{gap.concept}</h3>
                              <span className={config.pillClass}>{gap.severity}</span>
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed mb-3">{gap.description}</p>

                            {/* Severity progress bar */}
                            <div className="space-y-1">
                              <div className="flex justify-between text-[10px] text-slate-500">
                                <span>Gap Severity</span>
                                <span>{config.barWidth}%</span>
                              </div>
                              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                <div
                                  className={`h-full ${config.barColor} rounded-full transition-all duration-1000`}
                                  style={{ width: `${config.barWidth}%` }}
                                />
                              </div>
                            </div>

                            <div className="flex items-center gap-1 mt-2 text-[10px] text-slate-500">
                              <Clock className="w-3 h-3" />
                              <span>Estimated: {ESTIMATED_TIME[gap.severity]}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right: Summary panel */}
            <div className="space-y-4">
              {/* Timeline card */}
              <div className="glass-panel p-5 rounded-2xl border border-darkBorder">
                <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
                  <Clock className="w-4 h-4 text-accent" />
                  Estimated Learning Path
                </h3>
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between items-center p-2.5 bg-red-500/5 border border-red-500/10 rounded-xl">
                    <span className="text-slate-300">Critical gaps bridged</span>
                    <span className="font-bold text-red-400">{criticalCount * 5} wks</span>
                  </div>
                  <div className="flex justify-between items-center p-2.5 bg-amber-500/5 border border-amber-500/10 rounded-xl">
                    <span className="text-slate-300">Important gaps filled</span>
                    <span className="font-bold text-amber-400">{importantCount * 3} wks</span>
                  </div>
                  <div className="flex justify-between items-center p-2.5 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                    <span className="text-slate-300">Optional gaps covered</span>
                    <span className="font-bold text-emerald-400">{Math.round(optionalCount * 1.5)} wks</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-primary/10 border border-primary/20 rounded-xl">
                    <span className="font-bold text-white">Total Estimated</span>
                    <span className="font-extrabold text-primary-light">{Math.round(totalEstWeeks)} wks</span>
                  </div>
                </div>
              </div>

              {/* Priority guide */}
              <div className="glass-panel p-5 rounded-2xl border border-darkBorder">
                <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
                  <Zap className="w-4 h-4 text-accent" />
                  Priority Guide
                </h3>
                <div className="space-y-2 text-xs text-slate-400">
                  <p className="flex items-start gap-2">
                    <span className="text-red-400 font-bold flex-shrink-0">Critical</span>
                    Skills that are fundamental requirements. Will directly impact hiring decisions.
                  </p>
                  <p className="flex items-start gap-2">
                    <span className="text-amber-400 font-bold flex-shrink-0">Important</span>
                    Strongly preferred by employers. Missing these reduces your interview score.
                  </p>
                  <p className="flex items-start gap-2">
                    <span className="text-emerald-400 font-bold flex-shrink-0">Optional</span>
                    Nice-to-have skills that can differentiate you from other candidates.
                  </p>
                </div>
              </div>

              {/* CTA */}
              <Link
                to="/roadmap"
                className="block w-full py-3 bg-primary hover:bg-primary-dark text-white text-sm font-bold rounded-xl shadow-neonPrimary transition-all text-center"
              >
                View Personalized Roadmap →
              </Link>
              <Link
                to="/courses"
                className="block w-full py-3 bg-slate-900 hover:bg-slate-800 text-accent text-sm font-bold rounded-xl border border-darkBorder transition-all text-center flex items-center justify-center gap-2"
              >
                <BookOpen className="w-4 h-4" />
                Browse Course Resources
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default SkillGapAnalysis;
