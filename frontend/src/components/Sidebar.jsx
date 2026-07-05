import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FileUp,
  Search,
  BookOpen,
  ListChecks,
  Terminal,
  Video,
  User,
  TrendingUp,
  Building2,
  Layers,
  BarChart2,
  Zap,
} from 'lucide-react';

const menuGroups = [
  {
    label: 'Overview',
    items: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Progress Analytics', path: '/analytics', icon: BarChart2 },
    ],
  },
  {
    label: 'Resume & Skills',
    items: [
      { name: 'Upload Resume', path: '/upload-resume', icon: FileUp },
      { name: 'Resume Evaluation', path: '/resume-evaluation', icon: Search },
      { name: 'Skill Gap Analysis', path: '/skill-gap', icon: TrendingUp },
      { name: 'Tech Stack Guide', path: '/tech-stack', icon: Layers },
    ],
  },
  {
    label: 'Learning Path',
    items: [
      { name: 'Weekly Roadmap', path: '/roadmap', icon: ListChecks },
      { name: 'Course Resources', path: '/courses', icon: BookOpen },
    ],
  },
  {
    label: 'Interview Prep',
    items: [
      { name: 'Mock Interviews', path: '/mock-interviews', icon: Video },
      { name: 'Company Prep', path: '/company-prep', icon: Building2 },
      { name: 'Coding Stats', path: '/coding-stats', icon: Terminal },
    ],
  },
  {
    label: 'Account',
    items: [
      { name: 'My Profile', path: '/profile', icon: User },
    ],
  },
];

const Sidebar = () => {
  return (
    <aside className="hidden md:flex w-64 flex-shrink-0 border-r border-darkBorder bg-darkCard/30 backdrop-blur-md min-h-[calc(100vh-73px)] flex-col overflow-y-auto">
      <div className="py-4 px-3 flex flex-col gap-4">
        {menuGroups.map((group) => (
          <div key={group.label}>
            <div className="px-3 py-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              {group.label}
            </div>
            <nav className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? 'bg-primary/15 text-primary-light border-l-[3px] border-primary shadow-sm'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border-l-[3px] border-transparent'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{item.name}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* Bottom badge */}
      <div className="mt-auto p-4 border-t border-darkBorder">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-primary/5 border border-primary/10">
          <Zap className="w-3.5 h-3.5 text-accent flex-shrink-0" />
          <span className="text-[10px] font-semibold text-slate-400">
            10 AI Agents Active
          </span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
