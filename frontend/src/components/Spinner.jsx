import React, { useState, useEffect } from 'react';
import { Bot } from 'lucide-react';

const Spinner = ({ message = 'AI Agents coordinating analysis...' }) => {
  const agentMessages = [
    'Parser Agent scanning resume blocks...',
    'Evaluation Agent checking structure and grammar...',
    'ATS Optimization Agent running readability tests...',
    'Keyword Agent computing job skill matches...',
    'Rewrite Agent formulating STAR-method bullet points...',
    'Skill Gap Agent identifying missing concepts...',
    'Roadmap Agent generating weekly study tasks...',
    'Interview Prep Agent scripting mock questions...',
    'Performance Agent consolidating readiness index...',
  ];

  const [currentMessage, setCurrentMessage] = useState(message);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (message !== 'AI Agents coordinating analysis...') {
      setCurrentMessage(message);
      return;
    }

    const interval = setInterval(() => {
      setIndex((prevIndex) => {
        const next = (prevIndex + 1) % agentMessages.length;
        setCurrentMessage(agentMessages[next]);
        return next;
      });
    }, 2500);

    return () => clearInterval(interval);
  }, [message]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] w-full p-8 text-center">
      <div className="relative flex items-center justify-center w-24 h-24 mb-6">
        {/* Ring animations */}
        <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-t-accent border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
        <div className="absolute w-20 h-20 border-2 border-primary/10 rounded-full animate-pulse-ring"></div>
        <Bot className="w-10 h-10 text-accent animate-pulse relative z-10" />
      </div>
      <h3 className="text-xl font-semibold mb-2 glow-text-accent text-accent">Analyzing with multi-agent AI</h3>
      <p className="text-slate-400 text-sm animate-pulse max-w-md">{currentMessage}</p>
    </div>
  );
};

export default Spinner;
