import React, { useState, useEffect } from 'react';
import { practiceAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Spinner from '../components/Spinner';
import { Terminal, RefreshCw, Plus, CheckCircle, Database } from 'lucide-react';

const CodingStats = () => {
  const [profiles, setProfiles] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Input states
  const [leetcodeUser, setLeetcodeUser] = useState('');
  const [gfgUser, setGfgUser] = useState('');
  const [codechefUser, setCodechefUser] = useState('');
  const [hackerrankUser, setHackerRankUser] = useState('');
  
  // Manual states
  const [easySolved, setEasySolved] = useState(0);
  const [mediumSolved, setMediumSolved] = useState(0);
  const [hardSolved, setHardSolved] = useState(0);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await practiceAPI.getStats();
      if (res.data.success) {
        setProfiles(res.data.codingProfiles);
        setProgress(res.data.practiceProgress);
        
        // Initialize fields
        if (res.data.codingProfiles) {
          setLeetcodeUser(res.data.codingProfiles.leetcode?.username || '');
          setGfgUser(res.data.codingProfiles.gfg?.username || '');
          setCodechefUser(res.data.codingProfiles.codechef?.username || '');
          setHackerRankUser(res.data.codingProfiles.hackerrank?.username || '');
          
          setEasySolved(res.data.codingProfiles.manualStats?.easySolved || 0);
          setMediumSolved(res.data.codingProfiles.manualStats?.mediumSolved || 0);
          setHardSolved(res.data.codingProfiles.manualStats?.hardSolved || 0);
        }
      }
    } catch (err) {
      console.error('Failed to load coding statistics:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSyncProfile = async (platform, username) => {
    setSyncing(true);
    setMessage({ type: '', text: '' });
    try {
      const res = await practiceAPI.syncProfile(platform, username, null);
      if (res.data.success) {
        setProfiles(res.data.codingProfiles);
        setProgress(res.data.practiceProgress);
        setMessage({ type: 'success', text: `${platform.toUpperCase()} profile synced successfully!` });
      }
    } catch (err) {
      setMessage({ type: 'error', text: `Syncing ${platform} failed.` });
    } finally {
      setSyncing(false);
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    setSyncing(true);
    setMessage({ type: '', text: '' });
    try {
      const res = await practiceAPI.syncProfile(null, null, {
        easySolved: Number(easySolved) || 0,
        mediumSolved: Number(mediumSolved) || 0,
        hardSolved: Number(hardSolved) || 0
      });
      if (res.data.success) {
        setProfiles(res.data.codingProfiles);
        setProgress(res.data.practiceProgress);
        setMessage({ type: 'success', text: 'Offline stats updated successfully!' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Updating offline stats failed.' });
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Spinner message="Retrieving coding profiles metadata..." />
        </div>
      </div>
    );
  }

  const total = progress?.solvedCount?.total || 0;
  const easyPct = total > 0 ? Math.round((progress.solvedCount.easy / total) * 100) : 0;
  const medPct = total > 0 ? Math.round((progress.solvedCount.medium / total) * 100) : 0;
  const hardPct = total > 0 ? Math.round((progress.solvedCount.hard / total) * 100) : 0;

  return (
    <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row">
        <Sidebar />

        <main className="flex-1 p-6 md:p-10 overflow-y-auto space-y-8 max-w-6xl">
          {/* Header */}
          <div className="border-b border-darkBorder pb-6">
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Coding Profiles & Stats</h1>
            <p className="text-slate-400 text-sm mt-1">Connect your online profiles or log offline practices to build your DSA Score.</p>
          </div>

          {message.text && (
            <div className={`p-4 rounded-xl flex items-center gap-3 border ${
              message.type === 'success' ? 'bg-success/10 border-success/20 text-success' : 'bg-red-500/10 border-red-500/20 text-red-400'
            }`}>
              <CheckCircle className="w-5 h-5 shrink-0" />
              <span className="text-sm font-medium">{message.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left: Sync Forms (2/3 width) */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Linked Accounts */}
              <div className="glass-panel p-6 rounded-2xl space-y-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-accent" />
                  Connect Coding Platforms
                </h3>

                <div className="space-y-4">
                  {/* LeetCode */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-950/60 border border-darkBorder rounded-xl">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-white">LeetCode Username</span>
                      <span className="text-xs text-slate-400">Syncs solved tallies, contest ratings.</span>
                    </div>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={leetcodeUser} 
                        onChange={(e) => setLeetcodeUser(e.target.value)}
                        className="bg-slate-900 border border-darkBorder px-3 py-1.5 rounded-lg text-xs text-slate-200 focus:outline-none"
                        placeholder="leetcode_username"
                      />
                      <button 
                        onClick={() => handleSyncProfile('leetcode', leetcodeUser)}
                        disabled={syncing}
                        className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition-colors"
                        title="Sync"
                      >
                        <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {/* GeeksForGeeks */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-950/60 border border-darkBorder rounded-xl">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-white">GeeksforGeeks ID</span>
                      <span className="text-xs text-slate-400">Imports GFG test logs and experience badges.</span>
                    </div>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={gfgUser} 
                        onChange={(e) => setGfgUser(e.target.value)}
                        className="bg-slate-900 border border-darkBorder px-3 py-1.5 rounded-lg text-xs text-slate-200 focus:outline-none"
                        placeholder="gfg_id"
                      />
                      <button 
                        onClick={() => handleSyncProfile('gfg', gfgUser)}
                        disabled={syncing}
                        className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition-colors"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* CodeChef */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-950/60 border border-darkBorder rounded-xl">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-white">CodeChef Handle</span>
                      <span className="text-xs text-slate-400">Syncs platform star rating systems.</span>
                    </div>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={codechefUser} 
                        onChange={(e) => setCodechefUser(e.target.value)}
                        className="bg-slate-900 border border-darkBorder px-3 py-1.5 rounded-lg text-xs text-slate-200 focus:outline-none"
                        placeholder="chef_handle"
                      />
                      <button 
                        onClick={() => handleSyncProfile('codechef', codechefUser)}
                        disabled={syncing}
                        className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition-colors"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Manual Offline logger */}
              <div className="glass-panel p-6 rounded-2xl">
                <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
                  <Database className="w-5 h-5 text-accent" />
                  Manual Practice Log
                </h3>

                <form onSubmit={handleManualSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Easy Solved</label>
                    <input 
                      type="number" 
                      value={easySolved}
                      onChange={(e) => setEasySolved(e.target.value)}
                      className="w-full bg-slate-900 border border-darkBorder px-3 py-2.5 rounded-xl text-sm text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Medium Solved</label>
                    <input 
                      type="number" 
                      value={mediumSolved}
                      onChange={(e) => setMediumSolved(e.target.value)}
                      className="w-full bg-slate-900 border border-darkBorder px-3 py-2.5 rounded-xl text-sm text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Hard Solved</label>
                    <input 
                      type="number" 
                      value={hardSolved}
                      onChange={(e) => setHardSolved(e.target.value)}
                      className="w-full bg-slate-900 border border-darkBorder px-3 py-2.5 rounded-xl text-sm text-slate-100"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={syncing}
                    className="py-3 bg-accent hover:bg-accent-dark text-darkBg text-xs font-bold rounded-xl shadow-neonAccent flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    Save Local logs
                  </button>
                </form>
              </div>

            </div>

            {/* Right: Scores & Stats (1/3 width) */}
            <div className="space-y-6">
              {/* Readiness Card */}
              <div className="glass-panel p-6 rounded-2xl text-center space-y-4">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">DSA readiness score</span>
                <div className="inline-flex items-center justify-center w-28 h-28 rounded-full border-4 border-accent shadow-neonAccent bg-slate-950">
                  <span className="text-4xl font-extrabold text-white">{progress?.dsaReadinessScore || 0}%</span>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed px-2">
                  Calculated based on your total solved counts across linked profiles and manual entries.
                </p>
              </div>

              {/* Solve distributions bar */}
              <div className="glass-panel p-6 rounded-2xl space-y-4">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Problems Distribution</span>
                
                <div className="space-y-3 text-xs">
                  {/* Easy */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span>Easy Solved ({progress?.solvedCount?.easy || 0})</span>
                      <span>{easyPct}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                      <div className="h-full bg-success rounded-full" style={{ width: `${easyPct}%` }}></div>
                    </div>
                  </div>

                  {/* Medium */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span>Medium Solved ({progress?.solvedCount?.medium || 0})</span>
                      <span>{medPct}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                      <div className="h-full bg-warning rounded-full" style={{ width: `${medPct}%` }}></div>
                    </div>
                  </div>

                  {/* Hard */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span>Hard Solved ({progress?.solvedCount?.hard || 0})</span>
                      <span>{hardPct}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                      <div className="h-full bg-error rounded-full" style={{ width: `${hardPct}%` }}></div>
                    </div>
                  </div>
                </div>

                <div className="pt-2 text-[10px] text-center text-slate-500 font-semibold uppercase">
                  Grand Total Solved: {total}
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
};

export default CodingStats;
