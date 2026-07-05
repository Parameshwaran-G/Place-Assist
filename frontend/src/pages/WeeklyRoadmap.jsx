import React, { useState, useEffect } from 'react';
import { roadmapAPI, analysisAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Spinner from '../components/Spinner';
import { 
  CheckSquare, 
  Square, 
  Calendar, 
  Clock, 
  BookOpen, 
  ExternalLink,
  Award,
  ChevronRight,
  Bookmark
} from 'lucide-react';

const WeeklyRoadmap = () => {
  const [roadmap, setRoadmap] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [activeWeek, setActiveWeek] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [togglingId, setTogglingId] = useState(null);

  useEffect(() => {
    fetchRoadmapData();
  }, []);

  const fetchRoadmapData = async () => {
    setLoading(true);
    try {
      const roadmapRes = await roadmapAPI.get();
      if (roadmapRes.data.success && roadmapRes.data.roadmap) {
        setRoadmap(roadmapRes.data.roadmap);
      } else {
        setError('Please trigger resume analysis first to generate a personalized roadmap.');
      }

      // Fetch recommendations too
      const dashboardRes = await analysisAPI.getDashboard();
      if (dashboardRes.data.success && dashboardRes.data.recommendations) {
        setRecommendations(dashboardRes.data.recommendations.recommendations || []);
      }
    } catch (err) {
      console.error('Failed to load roadmap page:', err.message);
      setError('Failed to fetch study roadmap.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTopic = async (weekNumber, topicId, currentStatus) => {
    setTogglingId(topicId);
    try {
      const res = await roadmapAPI.toggleTopic(weekNumber, topicId, !currentStatus);
      if (res.data.success) {
        setRoadmap(res.data.roadmap);
      }
    } catch (err) {
      console.error('Failed to toggle topic progress:', err.message);
    } finally {
      setTogglingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Spinner message="Roadmap Generator Agent scheduling tasks..." />
        </div>
      </div>
    );
  }

  if (error || !roadmap) {
    return (
      <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
        <Navbar />
        <div className="flex-1 flex flex-col md:flex-row">
          <Sidebar />
          <main className="flex-1 p-6 md:p-10 flex flex-col items-center justify-center text-center max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-white mb-2">Roadmap Uninitialized</h2>
            <p className="text-slate-400 mb-6">You need to upload your resume and run the evaluation to generate your week-by-week plan.</p>
          </main>
        </div>
      </div>
    );
  }

  const selectedWeekData = roadmap.weeks.find(w => w.weekNumber === activeWeek) || roadmap.weeks[0];

  return (
    <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row">
        <Sidebar />

        <main className="flex-1 p-6 md:p-10 overflow-y-auto space-y-8 max-w-6xl">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-darkBorder pb-6">
            <div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">Personalized Preparation Roadmap</h1>
              <p className="text-slate-400 text-sm mt-1">A curated 4-week pipeline focusing on bridging your critical skill gaps.</p>
            </div>
            {/* Completion indicator */}
            <div className="bg-slate-900/80 border border-darkBorder p-4 rounded-2xl flex items-center gap-4 min-w-[200px]">
              <div className="relative w-12 h-12 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <circle className="stroke-slate-800" fill="transparent" strokeWidth="3" r="16" cx="18" cy="18" />
                  <circle 
                    className="stroke-primary transition-all duration-500" 
                    fill="transparent" 
                    strokeWidth="3" 
                    strokeDasharray="100" 
                    strokeDashoffset={100 - roadmap.completionPercentage} 
                    r="16" 
                    cx="18" 
                    cy="18" 
                  />
                </svg>
                <span className="absolute text-xs font-bold text-white">{roadmap.completionPercentage}%</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-slate-400">Total Progress</span>
                <span className="text-sm font-bold text-white">Learning Roadmap</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left: Week tabs & study items (2/3 width) */}
            <div className="lg:col-span-2 space-y-6">
              {/* Week Tab Buttons */}
              <div className="flex gap-2 p-1.5 bg-slate-900 border border-darkBorder rounded-2xl">
                {roadmap.weeks.map(w => (
                  <button
                    key={w.weekNumber}
                    onClick={() => setActiveWeek(w.weekNumber)}
                    className={`flex-1 py-3 text-center text-xs font-bold rounded-xl transition-all ${
                      activeWeek === w.weekNumber 
                        ? 'bg-primary text-white shadow-neonPrimary' 
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                    }`}
                  >
                    Week {w.weekNumber}
                  </button>
                ))}
              </div>

              {/* Selected Week Tasks card */}
              <div className="glass-panel p-6 rounded-2xl space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-darkBorder pb-4">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-6 h-6 text-accent" />
                    <div>
                      <h3 className="text-lg font-bold text-white">{selectedWeekData.title}</h3>
                      <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Estimated Study: {selectedWeekData.estimatedTime}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Focus Concepts */}
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Concepts Analyzed</span>
                  <div className="flex flex-wrap gap-2">
                    {selectedWeekData.focusConcepts.map((concept, idx) => (
                      <span key={idx} className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
                        {concept}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Topics checklist */}
                <div className="space-y-3 pt-4 border-t border-darkBorder">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Topics Checklist</span>
                  <div className="space-y-3">
                    {selectedWeekData.topics.map((topic) => (
                      <button
                        key={topic._id}
                        disabled={togglingId === topic._id}
                        onClick={() => handleToggleTopic(selectedWeekData.weekNumber, topic._id, topic.completed)}
                        className={`w-full text-left p-4 rounded-xl border flex items-center justify-between transition-all group ${
                          topic.completed 
                            ? 'bg-success/5 border-success/15 hover:border-success/30' 
                            : 'bg-slate-950/40 border-darkBorder hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          {topic.completed ? (
                            <CheckSquare className="w-5.5 h-5.5 text-success shrink-0" />
                          ) : (
                            <Square className="w-5.5 h-5.5 text-slate-500 group-hover:text-slate-400 shrink-0" />
                          )}
                          <span className={`text-sm ${topic.completed ? 'text-slate-400 line-through' : 'text-slate-100 font-medium'}`}>
                            {topic.topicName}
                          </span>
                        </div>
                        {togglingId === topic._id && (
                          <div className="w-4 h-4 border-2 border-t-transparent border-primary-light rounded-full animate-spin"></div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Learning Recommendations (1/3 width) */}
            <div className="space-y-6">
              <div className="glass-panel p-6 rounded-2xl space-y-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-accent" />
                  Recommended Resources
                </h3>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Courses, books, and reference documentations selected to resolve your specific knowledge gaps.
                </p>

                <div className="space-y-4">
                  {recommendations.slice(0, 5).map((rec, idx) => (
                    <div key={idx} className="p-4 bg-slate-950/60 border border-darkBorder rounded-xl space-y-3 flex flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex justify-between items-start gap-2">
                          <span className="text-xs font-bold text-white leading-tight">{rec.title}</span>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            rec.priority === 'High' 
                              ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                              : 'bg-slate-800 text-slate-400'
                          }`}>
                            {rec.priority}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 pt-0.5">
                          <Bookmark className="w-3.5 h-3.5 text-primary-light" />
                          <span>{rec.type}</span>
                          <span>•</span>
                          <span>{rec.difficulty}</span>
                        </div>
                      </div>
                      
                      {rec.url && (
                        <a
                          href={rec.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full mt-2 py-2 bg-slate-900 hover:bg-slate-800 text-[10px] font-bold text-center text-accent hover:text-accent-light border border-slate-800 hover:border-slate-700 rounded-lg transition-colors flex items-center justify-center gap-1"
                        >
                          Visit Resource
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
};

export default WeeklyRoadmap;
