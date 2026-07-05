import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { User, Mail, Save, CheckCircle, AlertTriangle, Key, Link as LinkIcon } from 'lucide-react';

const Profile = () => {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [leetcodeUsername, setLeetcodeUsername] = useState(user?.codingProfiles?.leetcode?.username || '');
  const [gfgUsername, setGfgUsername] = useState(user?.codingProfiles?.gfg?.username || '');
  const [codechefUsername, setCodechefUsername] = useState(user?.codingProfiles?.codechef?.username || '');
  const [hackerrankUsername, setHackerrankUsername] = useState(user?.codingProfiles?.hackerrank?.username || '');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
  const [pwdMsg, setPwdMsg] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setProfileMsg({ type: '', text: '' });
    try {
      const res = await authAPI.updateProfile({
        name,
        codingProfiles: {
          leetcode: { username: leetcodeUsername },
          gfg: { username: gfgUsername },
          codechef: { username: codechefUsername },
          hackerrank: { username: hackerrankUsername },
        },
      });
      if (res.data.success) {
        updateUser(res.data.user);
        setProfileMsg({ type: 'success', text: 'Profile updated successfully!' });
      }
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update profile.' });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwdMsg({ type: '', text: '' });

    if (!currentPassword) {
      setPwdMsg({ type: 'error', text: 'Please enter your current password.' });
      return;
    }
    if (newPassword.length < 6) {
      setPwdMsg({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwdMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setSaving(true);
    try {
      const res = await authAPI.changePassword({ currentPassword, newPassword });
      if (res.data.success) {
        setPwdMsg({ type: 'success', text: 'Password updated successfully! Use your new password next time you log in.' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
      }
    } catch (err) {
      setPwdMsg({
        type: 'error',
        text: err.response?.data?.message || 'Password change failed. Please verify your current password.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
      <Navbar />
      <div className="flex-1 flex flex-col md:flex-row">
        <Sidebar />
        <main className="flex-1 p-6 md:p-10 overflow-y-auto max-w-4xl">
          {/* Header */}
          <div className="border-b border-darkBorder pb-6 mb-8">
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Profile Settings</h1>
            <p className="text-slate-400 text-sm mt-1">Manage your account details and linked coding platforms.</p>
          </div>

          {/* User Info Card */}
          <div className="glass-panel p-6 rounded-2xl mb-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-primary/20 border border-primary/40 flex items-center justify-center text-2xl font-extrabold text-primary-light shadow-neonPrimary">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">{user?.name}</h2>
                <p className="text-slate-400 text-sm flex items-center gap-1.5 mt-0.5">
                  <Mail className="w-4 h-4" />
                  {user?.email}
                </p>
              </div>
            </div>

            <form onSubmit={handleProfileSave} className="space-y-5">
              {profileMsg.text && (
                <div className={`p-4 rounded-xl flex items-center gap-3 border text-sm ${profileMsg.type === 'success' ? 'bg-success/10 border-success/20 text-success' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                  {profileMsg.type === 'success' ? <CheckCircle className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
                  <span>{profileMsg.text}</span>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1.5">Display Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-500" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-900 border border-darkBorder rounded-xl text-slate-100 focus:outline-none focus:border-primary-light transition-all"
                    placeholder="Your full name"
                  />
                </div>
              </div>

              {/* Coding Platform Usernames */}
              <div className="pt-4 border-t border-darkBorder">
                <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
                  <LinkIcon className="w-4 h-4 text-accent" />
                  Coding Platform Usernames
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { label: 'LeetCode', value: leetcodeUsername, setter: setLeetcodeUsername, placeholder: 'your_leetcode_id' },
                    { label: 'GeeksforGeeks', value: gfgUsername, setter: setGfgUsername, placeholder: 'your_gfg_id' },
                    { label: 'CodeChef', value: codechefUsername, setter: setCodechefUsername, placeholder: 'your_codechef_handle' },
                    { label: 'HackerRank', value: hackerrankUsername, setter: setHackerrankUsername, placeholder: 'your_hackerrank_id' },
                  ].map(({ label, value, setter, placeholder }) => (
                    <div key={label}>
                      <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">{label}</label>
                      <input
                        type="text"
                        value={value}
                        onChange={(e) => setter(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-900 border border-darkBorder rounded-xl text-sm text-slate-100 focus:outline-none focus:border-accent transition-all"
                        placeholder={placeholder}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl shadow-neonPrimary transition-all"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          </div>

          {/* Change Password Card */}
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Key className="w-5 h-5 text-accent" />
              Change Password
            </h3>
            <p className="text-slate-400 text-xs mb-5">For security reasons, use the Forgot Password flow to reset your credentials.</p>

            {pwdMsg.text && (
              <div className={`p-4 rounded-xl flex items-center gap-3 border text-sm mb-5 ${pwdMsg.type === 'success' ? 'bg-success/10 border-success/20 text-success' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                {pwdMsg.type === 'success' ? <CheckCircle className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
                <span>{pwdMsg.text}</span>
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-darkBorder rounded-xl text-sm text-slate-100 focus:outline-none focus:border-primary-light transition-all"
                    placeholder="Min. 6 characters"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Confirm Password</label>
                  <input
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-darkBorder rounded-xl text-sm text-slate-100 focus:outline-none focus:border-primary-light transition-all"
                    placeholder="Repeat new password"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl border border-darkBorder transition-all"
              >
                <Key className="w-4 h-4" />
                Update Password
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Profile;
