import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import Navbar from '../components/Navbar';
import { Mail, CheckCircle, AlertTriangle } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [simulatedToken, setSimulatedToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await authAPI.forgotPassword({ email });
      if (res.data.success) {
        setSuccessMsg(res.data.message);
        setSimulatedToken(res.data.resetToken);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to request reset link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
      <Navbar />

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md p-8 rounded-3xl glass-panel relative overflow-hidden">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-white tracking-tight font-sans">Reset Password</h2>
            <p className="text-sm text-slate-400 mt-2">Enter your email to receive a password reset link</p>
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2.5 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-6">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg ? (
            <div className="space-y-6">
              <div className="flex items-start gap-2.5 p-4 rounded-xl bg-success/10 border border-success/20 text-success text-sm">
                <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="flex flex-col">
                  <span className="font-bold">Reset Request Triggered</span>
                  <span className="text-xs text-slate-300 mt-1">{successMsg}</span>
                </div>
              </div>

              {simulatedToken && (
                <div className="p-4 bg-slate-900 border border-darkBorder rounded-xl space-y-3">
                  <span className="text-xs font-bold text-slate-400 block uppercase">Developer Simulation Panel:</span>
                  <p className="text-[10px] text-slate-400">Since this is a local sandbox environment, here is the generated reset token:</p>
                  <Link 
                    to={`/reset-password/${simulatedToken}`}
                    className="w-full py-2 bg-accent hover:bg-accent-dark text-darkBg text-xs font-bold rounded-lg transition-colors flex items-center justify-center"
                  >
                    Proceed to Reset Form
                  </Link>
                </div>
              )}

              <div className="text-center">
                <Link to="/login" className="text-sm font-semibold text-slate-400 hover:text-white transition-colors">
                  Back to Login
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1.5" htmlFor="email">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-500" />
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-900 border border-darkBorder rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-primary-light transition-all"
                    placeholder="name@university.edu"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-primary hover:bg-primary-dark disabled:bg-primary/50 text-white font-bold rounded-xl transition-all shadow-neonPrimary flex items-center justify-center gap-2 mt-4"
              >
                {loading ? 'Sending Request...' : 'Request Password Reset'}
              </button>

              <div className="text-center mt-4">
                <Link to="/login" className="text-sm text-slate-400 hover:text-slate-200">
                  Back to Login
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
