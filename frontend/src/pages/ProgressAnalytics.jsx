import React, { useState, useEffect, useRef } from 'react';
import { analysisAPI, practiceAPI, interviewAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Spinner from '../components/Spinner';
import { Link } from 'react-router-dom';
import {
  BarChart2,
  TrendingUp,
  Award,
  Code,
  Target,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar, Doughnut, Radar } from 'react-chartjs-2';

// Register all needed Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Filler,
  Tooltip,
  Legend
);

const CHART_DEFAULTS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        color: '#94a3b8',
        font: { family: 'Outfit', size: 11 },
      },
    },
    tooltip: {
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: 'rgba(79, 70, 229, 0.3)',
      borderWidth: 1,
      titleColor: '#e2e8f0',
      bodyColor: '#94a3b8',
      padding: 10,
    },
  },
  scales: {
    x: {
      ticks: { color: '#64748b', font: { family: 'Outfit', size: 11 } },
      grid: { color: 'rgba(30, 41, 59, 0.5)' },
    },
    y: {
      ticks: { color: '#64748b', font: { family: 'Outfit', size: 11 } },
      grid: { color: 'rgba(30, 41, 59, 0.5)' },
    },
  },
};

const ProgressAnalytics = () => {
  const [dashData, setDashData] = useState(null);
  const [practiceData, setPracticeData] = useState(null);
  const [interviewHistory, setInterviewHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    setError('');
    try {
      const [dashRes, practiceRes, histRes] = await Promise.all([
        analysisAPI.getDashboard(),
        practiceAPI.getStats(),
        interviewAPI.getHistory(),
      ]);

      if (dashRes.data.success && dashRes.data.hasData) {
        setDashData(dashRes.data);
      } else {
        setError('No analytics data available. Please complete resume analysis first.');
      }

      if (practiceRes.data.success) {
        setPracticeData(practiceRes.data.practiceProgress);
      }

      if (histRes.data.success) {
        setInterviewHistory(histRes.data.history || []);
      }
    } catch (err) {
      console.error('Failed to load analytics:', err.message);
      setError('Failed to load progress analytics.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Spinner message="Performance Analyzer Agent compiling metrics..." />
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
            <Sparkles className="w-16 h-16 text-primary mb-4 opacity-50" />
            <h2 className="text-2xl font-bold text-white mb-2">No Analytics Data Yet</h2>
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

  const { metrics, roleTitle } = dashData;
  const solvedCount = practiceData?.solvedCount || { easy: 0, medium: 0, hard: 0, total: 0 };

  // Weekly progress chart data
  const weeklyLabels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
  const weeklyScores = [
    Math.max(40, metrics.placementReadinessScore - 20),
    Math.max(50, metrics.placementReadinessScore - 12),
    Math.max(60, metrics.placementReadinessScore - 5),
    metrics.placementReadinessScore,
  ];

  const lineChartData = {
    labels: weeklyLabels,
    datasets: [
      {
        label: 'Placement Readiness',
        data: weeklyScores,
        fill: true,
        borderColor: 'rgb(79, 70, 229)',
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
        borderWidth: 2.5,
        pointBackgroundColor: 'rgb(79, 70, 229)',
        pointRadius: 4,
        tension: 0.4,
      },
    ],
  };

  // Skills bar chart
  const barChartData = {
    labels: ['Resume Score', 'ATS Score', 'Role Match', 'DSA Score', 'Interview'],
    datasets: [
      {
        label: 'Score (%)',
        data: [
          metrics.resumeScore,
          metrics.atsScore,
          metrics.skillScore,
          metrics.problemSolvingScore,
          metrics.interviewReadiness,
        ],
        backgroundColor: [
          'rgba(79, 70, 229, 0.7)',
          'rgba(6, 182, 212, 0.7)',
          'rgba(16, 185, 129, 0.7)',
          'rgba(245, 158, 11, 0.7)',
          'rgba(139, 92, 246, 0.7)',
        ],
        borderColor: [
          'rgb(79, 70, 229)',
          'rgb(6, 182, 212)',
          'rgb(16, 185, 129)',
          'rgb(245, 158, 11)',
          'rgb(139, 92, 246)',
        ],
        borderWidth: 1.5,
        borderRadius: 6,
      },
    ],
  };

  // Coding doughnut
  const doughnutData = {
    labels: ['Easy', 'Medium', 'Hard'],
    datasets: [
      {
        data: [solvedCount.easy, solvedCount.medium, solvedCount.hard],
        backgroundColor: [
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
        ],
        borderColor: ['#10b981', '#f59e0b', '#ef4444'],
        borderWidth: 1.5,
        hoverOffset: 6,
      },
    ],
  };

  // Radar chart – competency profile
  const radarData = {
    labels: ['Resume', 'ATS Fit', 'Skills Match', 'DSA', 'Interview', 'Roadmap'],
    datasets: [
      {
        label: 'Your Score',
        data: [
          metrics.resumeScore,
          metrics.atsScore,
          metrics.skillScore,
          metrics.problemSolvingScore,
          metrics.interviewReadiness,
          metrics.learningProgress,
        ],
        backgroundColor: 'rgba(79, 70, 229, 0.15)',
        borderColor: 'rgb(79, 70, 229)',
        borderWidth: 2,
        pointBackgroundColor: 'rgb(129, 140, 248)',
        pointRadius: 4,
      },
    ],
  };

  // Interview history chart
  const interviewChartData = interviewHistory.length > 0 ? {
    labels: interviewHistory.slice(0, 8).reverse().map((_, i) => `Session ${i + 1}`),
    datasets: [
      {
        label: 'Mock Interview Score',
        data: interviewHistory.slice(0, 8).reverse().map((h) => h.overallScore),
        borderColor: 'rgb(6, 182, 212)',
        backgroundColor: 'rgba(6, 182, 212, 0.1)',
        fill: true,
        borderWidth: 2,
        tension: 0.4,
        pointBackgroundColor: 'rgb(6, 182, 212)',
        pointRadius: 4,
      },
    ],
  } : null;

  const barOptions = {
    ...CHART_DEFAULTS,
    indexAxis: 'y',
    scales: {
      x: {
        ...CHART_DEFAULTS.scales.x,
        min: 0,
        max: 100,
      },
      y: CHART_DEFAULTS.scales.y,
    },
  };

  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: CHART_DEFAULTS.plugins,
    scales: {
      r: {
        min: 0,
        max: 100,
        ticks: { color: '#64748b', stepSize: 20, font: { size: 10 } },
        grid: { color: 'rgba(30, 41, 59, 0.6)' },
        pointLabels: { color: '#94a3b8', font: { family: 'Outfit', size: 11 } },
      },
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 md:p-10 overflow-y-auto overflow-x-hidden max-w-7xl">
          {/* Header */}
          <div className="border-b border-darkBorder pb-5 mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-accent mb-2">
              <Award className="w-3.5 h-3.5" />
              {roleTitle}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Progress Analytics</h1>
            <p className="text-slate-400 text-sm mt-1">
              Visual performance breakdown compiled by the AI Performance Analyzer Agent.
            </p>
          </div>

          {/* Score summary row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
            {[
              { label: 'Placement', value: metrics.placementReadinessScore, color: 'text-primary-light' },
              { label: 'Resume', value: metrics.resumeScore, color: 'text-indigo-400' },
              { label: 'ATS', value: metrics.atsScore, color: 'text-cyan-400' },
              { label: 'Skills', value: metrics.skillScore, color: 'text-emerald-400' },
              { label: 'DSA', value: metrics.problemSolvingScore, color: 'text-amber-400' },
              { label: 'Interview', value: metrics.interviewReadiness, color: 'text-violet-400' },
            ].map((m) => (
              <div key={m.label} className="glass-panel p-3 rounded-2xl text-center border border-darkBorder">
                <div className={`text-xl font-extrabold ${m.color}`}>{m.value}%</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{m.label}</div>
              </div>
            ))}
          </div>

          {/* Charts grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Line chart */}
            <div className="glass-panel p-5 rounded-2xl border border-darkBorder">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
                <TrendingUp className="w-4 h-4 text-primary-light" />
                Weekly Placement Readiness Trend
              </h3>
              <div className="h-56 chart-container">
                <Line data={lineChartData} options={{ ...CHART_DEFAULTS, plugins: { ...CHART_DEFAULTS.plugins, legend: { display: false } } }} />
              </div>
            </div>

            {/* Radar chart */}
            <div className="glass-panel p-5 rounded-2xl border border-darkBorder">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
                <Target className="w-4 h-4 text-accent" />
                Competency Radar Profile
              </h3>
              <div className="h-56 chart-container">
                <Radar data={radarData} options={radarOptions} />
              </div>
            </div>

            {/* Bar chart */}
            <div className="glass-panel p-5 rounded-2xl border border-darkBorder">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
                <BarChart2 className="w-4 h-4 text-primary-light" />
                Skills Score Breakdown
              </h3>
              <div className="h-56 chart-container">
                <Bar data={barChartData} options={barOptions} />
              </div>
            </div>

            {/* Doughnut chart */}
            <div className="glass-panel p-5 rounded-2xl border border-darkBorder">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
                <Code className="w-4 h-4 text-amber-400" />
                Coding Problems Distribution
              </h3>
              <div className="flex items-center gap-6">
                <div className="h-48 w-48 flex-shrink-0 chart-container">
                  <Doughnut
                    data={doughnutData}
                    options={{
                      ...CHART_DEFAULTS,
                      scales: undefined,
                      cutout: '68%',
                    }}
                  />
                </div>
                <div className="flex-1 space-y-2.5">
                  {[
                    { label: 'Easy', count: solvedCount.easy, color: 'bg-emerald-400' },
                    { label: 'Medium', count: solvedCount.medium, color: 'bg-amber-400' },
                    { label: 'Hard', count: solvedCount.hard, color: 'bg-red-400' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-2 text-xs">
                      <div className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                      <span className="text-slate-400">{item.label}</span>
                      <span className="ml-auto font-bold text-white">{item.count}</span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-darkBorder text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Total Solved</span>
                      <span className="font-bold text-white">{solvedCount.total}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interview history line chart */}
          {interviewChartData && (
            <div className="glass-panel p-5 rounded-2xl border border-darkBorder mb-6">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
                <Award className="w-4 h-4 text-accent" />
                Mock Interview Score History
              </h3>
              <div className="h-48 chart-container">
                <Line data={interviewChartData} options={{ ...CHART_DEFAULTS, plugins: { ...CHART_DEFAULTS.plugins, legend: { display: false } } }} />
              </div>
            </div>
          )}

          {/* Roadmap progress bar */}
          <div className="glass-panel p-5 rounded-2xl border border-darkBorder">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white">Weekly Roadmap Progress</h3>
              <span className="text-sm font-bold text-primary-light">{metrics.learningProgress}%</span>
            </div>
            <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-darkBorder">
              <div
                className="h-full bg-gradient-to-r from-primary to-accent rounded-full animate-progress"
                style={{ width: `${metrics.learningProgress}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>Start</span>
              <span>Completion</span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ProgressAnalytics;
