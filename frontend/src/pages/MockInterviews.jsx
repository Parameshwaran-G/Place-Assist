import React, { useState, useEffect } from 'react';
import { interviewAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Spinner from '../components/Spinner';
import { 
  Terminal, 
  HelpCircle, 
  Play, 
  Send, 
  HelpCircle as HintIcon, 
  CheckCircle,
  Video,
  Award,
  BookOpen
} from 'lucide-react';

const MockInterviews = () => {
  const [session, setSession] = useState(null);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [sessionMessage, setSessionMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchActiveSession();
  }, []);

  const fetchActiveSession = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await interviewAPI.getSession();
      if (res.data.success && res.data.session) {
        setSession(res.data.session);
        
        // Find first unanswered question to focus on
        const firstUnanswered = res.data.session.questions.findIndex(q => q.userAnswer === '');
        setActiveQuestionIdx(firstUnanswered !== -1 ? firstUnanswered : 0);
      } else {
        setError('No active interview mock session found. Please run resume analysis to generate role-based questions.');
      }
    } catch (err) {
      console.error('Failed to load mock interview details:', err.message);
      setError('Failed to fetch interview session.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!userAnswer || userAnswer.trim().length < 5) {
      alert('Please provide a complete answer first.');
      return;
    }

    setSubmitting(true);
    setSessionMessage('AI Interview Agent grading response...');
    try {
      const activeQ = session.questions[activeQuestionIdx];
      const res = await interviewAPI.submitAnswer(session._id, activeQ._id, userAnswer);
      
      if (res.data.success) {
        // Refresh session
        const updatedQuestions = [...session.questions];
        updatedQuestions[activeQuestionIdx] = res.data.gradedQuestion;
        
        setSession({
          ...session,
          questions: updatedQuestions,
          completed: res.data.isCompleted,
          overallScore: res.data.sessionCompletedScore || session.overallScore,
          feedbackSummary: res.data.feedbackSummary || session.feedbackSummary,
        });

        setUserAnswer('');
        setShowHint(false);
      }
    } catch (err) {
      console.error('Submitting answer failed:', err.message);
    } finally {
      setSubmitting(false);
      setSessionMessage('');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Spinner message="Interview Preparation Agent scripting environment..." />
        </div>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
        <Navbar />
        <div className="flex-1 flex flex-col md:flex-row">
          <Sidebar />
          <main className="flex-1 p-6 md:p-10 flex flex-col items-center justify-center text-center max-w-2xl mx-auto">
            <Video className="w-16 h-16 text-primary mb-6 animate-pulse" />
            <h2 className="text-2xl font-bold text-white mb-2">No Active Mock Sessions</h2>
            <p className="text-slate-400 mb-6">
              You need to run a resume analysis for a target role first. The Interview Preparation Agent will automatically generate custom mock questions for that profile.
            </p>
          </main>
        </div>
      </div>
    );
  }

  const activeQuestion = session.questions[activeQuestionIdx];
  const allAnswered = session.questions.every(q => q.userAnswer !== '');

  return (
    <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row">
        <Sidebar />

        <main className="flex-1 p-6 md:p-10 overflow-y-auto space-y-8 max-w-6xl">
          {/* Header */}
          <div className="border-b border-darkBorder pb-6">
            <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <Video className="w-8 h-8 text-primary-light" />
              Mock Interview Console
            </h1>
            <p className="text-slate-400 text-sm mt-1">Role target: {session.roleTitle}. Dynamic question-by-question evaluations.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left: Questions tracker list (1/3 width) */}
            <div className="space-y-4">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Questions Timeline</span>
              <div className="space-y-2.5">
                {session.questions.map((q, idx) => (
                  <button
                    key={q._id}
                    onClick={() => {
                      setActiveQuestionIdx(idx);
                      setUserAnswer('');
                      setShowHint(false);
                    }}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between ${
                      activeQuestionIdx === idx 
                        ? 'bg-primary/10 border-primary shadow-neonPrimary' 
                        : 'bg-darkCard/40 border-darkBorder hover:border-slate-800'
                    }`}
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-bold text-slate-400 uppercase">Q {idx + 1} — {q.type}</span>
                      <span className="text-sm font-semibold text-white mt-1 truncate max-w-[200px]">{q.questionText}</span>
                    </div>

                    {q.userAnswer ? (
                      <div className="flex items-center gap-1.5 shrink-0 bg-success/15 border border-success/30 px-2 py-0.5 rounded-full text-success text-[10px] font-bold">
                        <CheckCircle className="w-3 h-3" />
                        <span>{q.score}/10</span>
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-500 font-bold bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-full">Pending</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Question Terminal workspace (2/3 width) */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* If interview is complete, render summary card */}
              {session.completed && (
                <div className="glass-panel p-6 rounded-3xl border border-success/30 shadow-neonAccent space-y-4 bg-gradient-to-br from-success/5 to-transparent">
                  <div className="flex items-center gap-3">
                    <Award className="w-8 h-8 text-success" />
                    <div>
                      <h3 className="text-lg font-bold text-white">Mock Session Complete</h3>
                      <span className="text-xs text-slate-400">Score evaluated by AI Performance Agent</span>
                    </div>
                  </div>
                  <div className="p-4 bg-slate-950/60 border border-darkBorder rounded-xl text-xs space-y-2">
                    <div className="flex justify-between items-center text-sm font-bold text-white mb-1">
                      <span>Overall Evaluation score:</span>
                      <span className="text-success text-lg font-black">{session.overallScore}/100</span>
                    </div>
                    <p className="text-slate-300 leading-relaxed">{session.feedbackSummary}</p>
                  </div>
                </div>
              )}

              {/* Active question workspace terminal */}
              <div className="glass-panel p-6 rounded-3xl border border-darkBorder flex flex-col justify-between min-h-[400px]">
                
                {submitting ? (
                  <div className="flex-1 flex items-center justify-center">
                    <Spinner message={sessionMessage} />
                  </div>
                ) : (
                  <>
                    <div className="space-y-6">
                      {/* Meta */}
                      <div className="flex justify-between items-center border-b border-darkBorder pb-4">
                        <span className="text-xs font-bold text-primary-light uppercase tracking-wider">
                          Question {activeQuestionIdx + 1} of {session.questions.length}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300">
                            {activeQuestion.difficulty}
                          </span>
                          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-accent/15 text-accent border border-accent/20">
                            {activeQuestion.type}
                          </span>
                        </div>
                      </div>

                      {/* Question Text */}
                      <div className="space-y-2">
                        <h2 className="text-lg font-bold text-white leading-relaxed">
                          {activeQuestion.questionText}
                        </h2>
                      </div>

                      {/* Answer box / Grading view */}
                      {activeQuestion.userAnswer ? (
                        /* Graded Answer View */
                        <div className="space-y-4 pt-4 border-t border-darkBorder">
                          <div className="p-4 bg-slate-950/60 border border-darkBorder rounded-2xl space-y-3">
                            <span className="text-xs font-bold text-slate-400 block uppercase">Your Submitted Response:</span>
                            <p className="text-xs text-slate-300 italic">"{activeQuestion.userAnswer}"</p>
                          </div>

                          <div className="p-4 bg-slate-900/40 border border-success/20 rounded-2xl space-y-2.5">
                            <div className="flex justify-between items-center text-xs font-bold">
                              <span className="text-success uppercase tracking-wider">Evaluation Score:</span>
                              <span className="text-success font-black text-sm">{activeQuestion.score} / 10</span>
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed">{activeQuestion.feedback}</p>
                          </div>
                        </div>
                      ) : (
                        /* Typing Answer View */
                        <div className="space-y-4">
                          <div className="relative">
                            <textarea
                              rows={5}
                              value={userAnswer}
                              onChange={(e) => setUserAnswer(e.target.value)}
                              placeholder="Type your detailed response here. Explain definitions, processes, and mention concrete experiences where possible..."
                              className="w-full bg-slate-950/60 border border-darkBorder rounded-2xl p-4 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-primary-light transition-colors resize-none"
                            ></textarea>
                          </div>

                          {/* Hint */}
                          {showHint ? (
                            <div className="p-4 bg-primary/5 border border-primary/20 text-xs text-slate-400 rounded-xl leading-relaxed animate-pulse">
                              <span className="font-bold text-primary-light block mb-1">Answer Hint:</span>
                              {activeQuestion.hint || 'Focus on detailing memory scopes (static vs stack references) and Garbage Collection mechanisms.'}
                            </div>
                          ) : (
                            <button
                              onClick={() => setShowHint(true)}
                              className="text-xs font-bold text-accent hover:text-accent-light transition-colors inline-flex items-center gap-1"
                            >
                              <HelpCircle className="w-4 h-4" />
                              Need a hint?
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    {!activeQuestion.userAnswer && (
                      <div className="flex justify-end gap-3 mt-6 border-t border-darkBorder pt-4">
                        <button
                          onClick={handleSubmitAnswer}
                          className="px-6 py-2.5 bg-primary hover:bg-primary-dark text-xs font-bold text-white rounded-xl shadow-neonPrimary flex items-center gap-1.5 transition-all"
                        >
                          Submit Answer
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </>
                )}

              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
};

export default MockInterviews;
