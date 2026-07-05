import React, { useState, useEffect } from 'react';
import { companyAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Spinner from '../components/Spinner';
import {
  Building2,
  ChevronRight,
  ArrowLeft,
  Calendar,
  Code,
  BrainCircuit,
  ListChecks,
  ExternalLink,
  Clock,
  Star,
  Zap,
  BookOpen,
} from 'lucide-react';

const DIFFICULTY_COLOR = {
  Easy: 'pill pill-success',
  Medium: 'pill pill-warning',
  Hard: 'pill pill-danger',
  'Very Hard': 'bg-purple-500/15 text-purple-400 border border-purple-500/20 pill',
};

const CATEGORY_COLOR = {
  Service: 'pill pill-success',
  Product: 'pill pill-primary',
  MAANG: 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300 border border-amber-500/20 pill',
  Startup: 'pill pill-accent',
};

const CompanyCard = ({ company, onClick }) => (
  <button
    onClick={() => onClick(company)}
    className="glass-panel p-5 rounded-2xl border border-darkBorder hover:border-primary/40 transition-all duration-300 text-left group glass-panel-hover w-full"
  >
    <div className="flex items-start justify-between mb-3">
      <div className="w-12 h-12 rounded-xl bg-slate-900 border border-darkBorder flex items-center justify-center text-lg font-black text-primary-light">
        {company.name.charAt(0)}
      </div>
      <span className={CATEGORY_COLOR[company.category] || 'pill pill-success'}>
        {company.category}
      </span>
    </div>
    <h3 className="text-base font-bold text-white mb-2 group-hover:text-primary-light transition-colors">
      {company.name}
    </h3>
    <div className="flex flex-wrap gap-2">
      <span className={DIFFICULTY_COLOR[company.codingDifficulty] || 'pill pill-success'}>
        {company.codingDifficulty} Coding
      </span>
      <span className="pill pill-accent">
        <Clock className="w-3 h-3" />
        {company.preparationTimeline}
      </span>
    </div>
  </button>
);

const CompanyDetail = ({ company, onBack }) => {
  const [prepPlan, setPrepPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPrepPlan();
  }, [company.name]);

  const fetchPrepPlan = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await companyAPI.getPrepPlan(company.name);
      if (res.data.success) {
        setPrepPlan(res.data.company.prepPlan);
      }
    } catch (err) {
      console.error('Failed to load prep plan:', err.message);
      setError('Failed to generate preparation plan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Companies
      </button>

      {/* Company Header */}
      <div className="glass-panel p-6 rounded-2xl border border-darkBorder">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-2xl font-black text-primary-light flex-shrink-0">
            {company.name.charAt(0)}
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <h1 className="text-2xl font-extrabold text-white">{company.name}</h1>
              <span className={CATEGORY_COLOR[company.category] || 'pill pill-success'}>
                {company.category}
              </span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">{company.interviewPattern}</p>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5 pt-5 border-t border-darkBorder">
          <div className="text-center">
            <div className="text-xs text-slate-400 mb-1">Coding Difficulty</div>
            <span className={DIFFICULTY_COLOR[company.codingDifficulty] || 'pill pill-success'}>
              {company.codingDifficulty}
            </span>
          </div>
          <div className="text-center">
            <div className="text-xs text-slate-400 mb-1">Aptitude Level</div>
            <span className="pill pill-warning">{company.aptitudeLevel}</span>
          </div>
          <div className="text-center">
            <div className="text-xs text-slate-400 mb-1">Timeline</div>
            <span className="text-sm font-bold text-primary-light">{company.preparationTimeline}</span>
          </div>
        </div>
      </div>

      {/* Interview Rounds */}
      <div className="glass-panel p-6 rounded-2xl border border-darkBorder">
        <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4">
          <ListChecks className="w-5 h-5 text-accent" />
          Interview Rounds
        </h2>
        <div className="space-y-2">
          {company.rounds.map((round, idx) => (
            <div key={idx} className="flex items-center gap-3 p-3 bg-slate-900/60 rounded-xl border border-darkBorder">
              <div className="w-6 h-6 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-xs font-bold text-primary-light flex-shrink-0">
                {idx + 1}
              </div>
              <span className="text-sm text-slate-300">{round}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Frequently Asked Topics */}
      <div className="glass-panel p-6 rounded-2xl border border-darkBorder">
        <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4">
          <BrainCircuit className="w-5 h-5 text-primary-light" />
          Frequently Asked Topics
        </h2>
        <div className="flex flex-wrap gap-2">
          {company.frequentlyAskedTopics.map((topic, idx) => (
            <span key={idx} className="pill pill-primary">
              {topic}
            </span>
          ))}
        </div>
      </div>

      {/* AI-Generated Prep Plan */}
      {loading ? (
        <div className="glass-panel p-8 rounded-2xl border border-darkBorder flex items-center justify-center">
          <Spinner message={`Generating AI prep plan for ${company.name}...`} />
        </div>
      ) : error ? (
        <div className="glass-panel p-6 rounded-2xl border border-red-500/20 text-red-400 text-sm text-center">
          {error}
        </div>
      ) : prepPlan ? (
        <>
          {/* Weekly Plan */}
          {prepPlan.weeklyPlan && (
            <div className="glass-panel p-6 rounded-2xl border border-darkBorder">
              <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-accent" />
                Weekly Preparation Plan
              </h2>
              <div className="space-y-3">
                {prepPlan.weeklyPlan.map((week) => (
                  <div key={week.week} className="p-4 bg-slate-900/60 rounded-xl border border-darkBorder">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-bold text-primary-light bg-primary/10 px-2 py-0.5 rounded-lg">
                        Week {week.week}
                      </span>
                      <span className="text-sm font-bold text-white">{week.focus}</span>
                    </div>
                    <ul className="space-y-1">
                      {week.tasks.map((task, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-slate-400">
                          <span className="text-accent mt-0.5">→</span>
                          {task}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Resources */}
          {prepPlan.resources && prepPlan.resources.length > 0 && (
            <div className="glass-panel p-6 rounded-2xl border border-darkBorder">
              <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4">
                <BookOpen className="w-5 h-5 text-primary-light" />
                Recommended Resources
              </h2>
              <div className="space-y-2">
                {prepPlan.resources.map((r, idx) => (
                  <a
                    key={idx}
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 bg-slate-900/60 hover:bg-slate-900 rounded-xl border border-darkBorder hover:border-slate-700 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <BookOpen className="w-4 h-4 text-primary-light" />
                      </div>
                      <div>
                        <span className="text-sm font-semibold text-white group-hover:text-primary-light transition-colors">
                          {r.title}
                        </span>
                        <span className="text-[10px] text-slate-400 block">{r.type}</span>
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-accent transition-colors flex-shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Tips & Mistakes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {prepPlan.tips && (
              <div className="glass-panel p-5 rounded-2xl border border-darkBorder">
                <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
                  <Star className="w-4 h-4 text-accent" />
                  Pro Tips
                </h3>
                <ul className="space-y-2">
                  {prepPlan.tips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-400">
                      <span className="text-accent flex-shrink-0">✓</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {prepPlan.commonMistakes && (
              <div className="glass-panel p-5 rounded-2xl border border-red-500/10">
                <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
                  <Zap className="w-4 h-4 text-red-400" />
                  Common Mistakes
                </h3>
                <ul className="space-y-2">
                  {prepPlan.commonMistakes.map((m, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-400">
                      <span className="text-red-400 flex-shrink-0">✗</span>
                      {m}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
};

const CompanyPrep = () => {
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const res = await companyAPI.getList();
      if (res.data.success) {
        setCompanies(res.data.companies);
      }
    } catch (err) {
      console.error('Failed to load companies:', err.message);
      setError('Failed to load company list.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Spinner message="Loading company preparation data..." />
        </div>
      </div>
    );
  }

  const filteredCompanies = companies.filter((c) => {
    const matchSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCategory = categoryFilter === 'All' || c.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  return (
    <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 md:p-10 overflow-y-auto overflow-x-hidden max-w-7xl">
          {selectedCompany ? (
            <CompanyDetail
              company={selectedCompany}
              onBack={() => setSelectedCompany(null)}
            />
          ) : (
            <>
              {/* Header */}
              <div className="border-b border-darkBorder pb-5 mb-6">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Company Prep Center</h1>
                <p className="text-slate-400 text-sm mt-1">
                  Click any company to get an AI-generated tailored preparation plan.
                </p>
              </div>

              {/* Search + Filter */}
              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search companies..."
                  className="flex-1 px-4 py-2.5 bg-slate-900 border border-darkBorder rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-primary-light transition-all"
                />
                <div className="flex gap-2 flex-wrap">
                  {['All', 'Service', 'Product', 'MAANG'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                        categoryFilter === cat
                          ? 'bg-primary text-white shadow-neonPrimary'
                          : 'bg-slate-900 text-slate-400 hover:text-white border border-darkBorder'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {error ? (
                <div className="text-center py-12 text-red-400">{error}</div>
              ) : filteredCompanies.length === 0 ? (
                <div className="text-center py-12 text-slate-500">No companies found.</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredCompanies.map((company) => (
                    <CompanyCard
                      key={company._id || company.name}
                      company={company}
                      onClick={setSelectedCompany}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default CompanyPrep;
