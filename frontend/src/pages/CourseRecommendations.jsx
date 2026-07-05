import React, { useState, useEffect } from 'react';
import { analysisAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Spinner from '../components/Spinner';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  ExternalLink,
  Youtube,
  Globe,
  BookMarked,
  Monitor,
  Code,
  Filter,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

const TYPE_ICONS = {
  'YouTube': Youtube,
  'Course': Monitor,
  'Documentation': Globe,
  'Book': BookMarked,
  'Practice Website': Code,
  'Roadmap': BookOpen,
};

const PRIORITY_STYLES = {
  High: 'pill pill-danger',
  Medium: 'pill pill-warning',
  Low: 'pill pill-success',
};

const DIFFICULTY_STYLES = {
  Beginner: 'pill pill-success',
  Intermediate: 'pill pill-warning',
  Advanced: 'pill pill-danger',
};

const CourseRecommendations = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [activeFilter, setActiveFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [roleTitle, setRoleTitle] = useState('');

  const FILTERS = ['All', 'YouTube', 'Course', 'Documentation', 'Book', 'Practice Website', 'Roadmap'];

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (activeFilter === 'All') {
      setFiltered(recommendations);
    } else {
      setFiltered(recommendations.filter(r => r.type === activeFilter));
    }
  }, [activeFilter, recommendations]);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await analysisAPI.getDashboard();
      if (res.data.success && res.data.hasData) {
        const recs = res.data.recommendations?.recommendations || [];
        setRecommendations(recs);
        setFiltered(recs);
        setRoleTitle(res.data.roleTitle || '');
      } else {
        setError('No recommendations found. Please complete resume analysis first.');
      }
    } catch (err) {
      console.error('Failed to load recommendations:', err.message);
      setError('Failed to load course recommendations.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Spinner message="Course Recommendation Agent loading resources..." />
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
            <Sparkles className="w-16 h-16 text-accent mb-4 opacity-50" />
            <h2 className="text-2xl font-bold text-white mb-2">No Recommendations Yet</h2>
            <p className="text-slate-400 mb-6">{error}</p>
            <Link
              to="/upload-resume"
              className="px-6 py-3 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl shadow-neonPrimary transition-all flex items-center gap-2"
            >
              Start Analysis
              <ChevronRight className="w-4 h-4" />
            </Link>
          </main>
        </div>
      </div>
    );
  }

  const highPriority = filtered.filter(r => r.priority === 'High');
  const otherPriority = filtered.filter(r => r.priority !== 'High');

  return (
    <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 md:p-10 overflow-y-auto overflow-x-hidden max-w-7xl">
          {/* Header */}
          <div className="border-b border-darkBorder pb-5 mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-accent mb-2">
              <BookOpen className="w-3.5 h-3.5" />
              Role: {roleTitle || 'General'}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Course Recommendations</h1>
            <p className="text-slate-400 text-sm mt-1">
              Curated resources from the Course Recommendation Agent, matched to your skill gaps.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
            {[
              { label: 'Total Resources', value: recommendations.length, color: 'text-primary-light' },
              { label: 'High Priority', value: recommendations.filter(r => r.priority === 'High').length, color: 'text-red-400' },
              { label: 'Free Resources', value: recommendations.filter(r => r.type === 'YouTube' || r.type === 'Documentation').length, color: 'text-success' },
              { label: 'Practice Sites', value: recommendations.filter(r => r.type === 'Practice Website').length, color: 'text-accent' },
            ].map((stat) => (
              <div key={stat.label} className="glass-panel p-4 rounded-2xl text-center">
                <div className={`text-2xl font-extrabold ${stat.color}`}>{stat.value}</div>
                <div className="text-xs text-slate-400 mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2 scrollbar-none">
            <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <div className="flex gap-2 flex-nowrap">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeFilter === f
                      ? 'bg-primary text-white shadow-neonPrimary'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-darkBorder hover:border-slate-700'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              No resources found for this filter.
            </div>
          ) : (
            <div className="space-y-8">
              {/* High Priority */}
              {highPriority.length > 0 && (
                <div>
                  <h2 className="text-base font-bold text-white mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-400 inline-block"></span>
                    High Priority Resources
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {highPriority.map((rec, idx) => (
                      <ResourceCard key={idx} rec={rec} />
                    ))}
                  </div>
                </div>
              )}

              {/* Other */}
              {otherPriority.length > 0 && (
                <div>
                  <h2 className="text-base font-bold text-white mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-slate-400 inline-block"></span>
                    Additional Resources
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {otherPriority.map((rec, idx) => (
                      <ResourceCard key={idx} rec={rec} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

const ResourceCard = ({ rec }) => {
  const IconComp = TYPE_ICONS[rec.type] || BookOpen;

  return (
    <div className="glass-panel p-5 rounded-2xl border border-darkBorder hover:border-slate-700 transition-all duration-300 flex flex-col gap-4 glass-panel-hover">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-primary/10 border border-primary/20 flex-shrink-0">
            <IconComp className="w-4 h-4 text-primary-light" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white leading-tight line-clamp-2">{rec.title}</h3>
            <span className="text-[10px] text-slate-400">{rec.type}</span>
          </div>
        </div>
        <span className={PRIORITY_STYLES[rec.priority] || 'pill pill-success'}>
          {rec.priority}
        </span>
      </div>

      {/* Meta */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className={DIFFICULTY_STYLES[rec.difficulty] || 'pill pill-success'}>
          {rec.difficulty}
        </span>
        {rec.duration && (
          <span className="text-[10px] text-slate-400 flex items-center gap-1">
            ⏱ {rec.duration}
          </span>
        )}
      </div>

      {/* CTA */}
      {rec.url ? (
        <a
          href={rec.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto flex items-center justify-center gap-1.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-xs font-bold text-accent hover:text-accent-light border border-slate-800 hover:border-slate-700 rounded-xl transition-all"
        >
          Open Resource
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      ) : (
        <div className="mt-auto py-2.5 text-center text-xs text-slate-500">No link available</div>
      )}
    </div>
  );
};

export default CourseRecommendations;
