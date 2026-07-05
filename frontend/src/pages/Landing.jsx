import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Bot, 
  Sparkles, 
  UploadCloud, 
  TrendingUp, 
  Terminal, 
  ShieldCheck, 
  ArrowRight,
  Gauge,
  Briefcase
} from 'lucide-react';
import Navbar from '../components/Navbar';

const Landing = () => {
  const agents = [
    { title: 'Resume Parser', desc: 'Structures raw text into technical, project, and experience sections.' },
    { title: 'Evaluation Agent', desc: 'Audits formatting inconsistencies, sections, and grammatical tone.' },
    { title: 'ATS Optimizer', desc: 'Evaluates template, tables, columns, and layout readability scores.' },
    { title: 'Keyword Matcher', desc: 'Runs density analytics comparing skills with real-world requirements.' },
    { title: 'Resume Rewriter', desc: 'Converts weak descriptions into STAR-method action bullets with metrics.' },
    { title: 'Skill Gap Analyzer', desc: 'Maps and flags missing tech concepts into Critical or Important gaps.' },
    { title: 'Course Advisor', desc: 'Curates specific playlists, docs, books, and roadmap tutorials.' },
    { title: 'Roadmap Generator', desc: 'Builds customized 4-week study paths with topic checklists.' },
    { title: 'Mock Interviewer', desc: 'Simulates technical/behavioral tests with real-time response grading.' },
    { title: 'Performance Analyzer', desc: 'Aggregates statistics into a unified placement readiness index.' }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
      <Navbar />

      {/* Hero Section */}
      <header className="relative flex flex-col items-center justify-center px-6 py-20 md:py-32 text-center overflow-hidden max-w-6xl mx-auto">
        <div className="absolute top-1/4 w-[300px] h-[300px] bg-primary/10 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-1/4 w-[250px] h-[250px] bg-accent/5 rounded-full blur-[80px] animate-pulse-ring"></div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-accent mb-6 animate-bounce">
          <Sparkles className="w-3.5 h-3.5" />
          Multi-Agent AI Placement Platform
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-6 leading-tight max-w-4xl">
          Supercharge Your Placement Prep with{' '}
          <span className="bg-gradient-to-r from-primary-light via-accent to-indigo-400 bg-clip-text text-transparent">
            10 AI Agents
          </span>
        </h1>

        <p className="text-lg text-slate-400 max-w-2xl mb-10 leading-relaxed">
          Upload your resume, select a target role, and let our specialized agent collective audit keywords, resolve skill gaps, construct custom roadmaps, and conduct mock interviews.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link 
            to="/register" 
            className="flex items-center gap-2 px-8 py-4 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl transition-all duration-300 shadow-neonPrimary transform hover:-translate-y-0.5"
          >
            Start Free Evaluation
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link 
            to="/login" 
            className="px-8 py-4 bg-slate-900/80 hover:bg-slate-800 text-slate-300 font-semibold border border-darkBorder rounded-xl transition-all duration-300"
          >
            Login to Account
          </Link>
        </div>
      </header>

      {/* Feature Showcase Grid */}
      <section className="px-6 py-16 bg-darkCard/20 border-y border-darkBorder">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-white mb-4">
            Unified Preparation Workflow
          </h2>
          <p className="text-slate-400 text-center max-w-xl mx-auto mb-12">
            Instead of general tips, our system guides you through the actual recruiter stages.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass-panel p-6 rounded-2xl flex flex-col items-start">
              <div className="p-3 bg-accent/10 border border-accent/20 rounded-xl mb-4 text-accent">
                <UploadCloud className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">1. Upload & Role Selection</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Provide your PDF/DOCX and choose from 15 target roles including Java Developer, AI Engineer, Full Stack, and DevOps.
              </p>
            </div>

            <div className="glass-panel p-6 rounded-2xl flex flex-col items-start">
              <div className="p-3 bg-primary/10 border border-primary/20 rounded-xl mb-4 text-primary-light">
                <Gauge className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">2. Multi-Agent Audit</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Specialized agents score grammar, layouts, missing keywords, density, and rewrite paragraphs to STAR bullet standards.
              </p>
            </div>

            <div className="glass-panel p-6 rounded-2xl flex flex-col items-start">
              <div className="p-3 bg-success/10 border border-success/20 rounded-xl mb-4 text-success">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">3. Study Roadmaps & Mocks</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Bridge identified gaps with custom playlists and documentation checklists, then practice interactive, AI-graded interviews.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Agents Collective Grid */}
      <section className="px-6 py-20 max-w-6xl mx-auto w-full">
        <h2 className="text-3xl font-extrabold text-white text-center mb-4">
          Meet the Agent Collective
        </h2>
        <p className="text-slate-400 text-center max-w-xl mx-auto mb-16">
          Each agent has a dedicated prompt pipeline returning structured JSON responses.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-6">
          {agents.map((agent, index) => (
            <div key={index} className="glass-panel glass-panel-hover p-5 rounded-2xl flex flex-col h-full">
              <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center text-primary-light mb-3 text-xs font-bold font-mono">
                {(index + 1).toString().padStart(2, '0')}
              </div>
              <h4 className="text-sm font-bold text-white mb-1 tracking-wide">{agent.title}</h4>
              <p className="text-slate-400 text-xs leading-relaxed mt-1">{agent.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 border-t border-darkBorder bg-darkBg text-center text-slate-500 text-xs">
        <p>© 2026 PlaceAssist. Engineered for modern software recruits.</p>
      </footer>
    </div>
  );
};

export default Landing;
