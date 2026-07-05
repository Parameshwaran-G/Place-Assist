const Company = require('../models/Company');
const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;
if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

// Static company base data – seeded on first request if DB is empty
const COMPANY_BASE_DATA = [
  {
    name: 'TCS',
    category: 'Service',
    codingDifficulty: 'Easy',
    aptitudeLevel: 'Intermediate',
    preparationTimeline: '3-4 weeks',
    rounds: ['Online Test (Aptitude + Coding)', 'Technical Interview', 'HR Round'],
    frequentlyAskedTopics: ['Arrays', 'Strings', 'OOPs', 'DBMS', 'SQL', 'OS Basics', 'Networking'],
    interviewPattern: 'TCS NQT has an online test followed by direct placement. The test covers Verbal, Numerical, and Reasoning. Coding is 1-2 questions. Technical interviews are easy to medium difficulty.',
  },
  {
    name: 'Infosys',
    category: 'Service',
    codingDifficulty: 'Easy',
    aptitudeLevel: 'Intermediate',
    preparationTimeline: '3-4 weeks',
    rounds: ['InfyTQ Certification', 'Hackathon / Online Assessment', 'HR Interview'],
    frequentlyAskedTopics: ['Data Structures', 'Algorithms', 'Java/Python Basics', 'SQL', 'SDLC'],
    interviewPattern: 'Infosys primarily uses InfyTQ platform for assessment. Strong focus on reasoning and programming fundamentals.',
  },
  {
    name: 'Wipro',
    category: 'Service',
    codingDifficulty: 'Easy',
    aptitudeLevel: 'Basic',
    preparationTimeline: '2-3 weeks',
    rounds: ['Online Test', 'Technical Interview', 'HR Round'],
    frequentlyAskedTopics: ['Basic Programming', 'Aptitude', 'Verbal Reasoning', 'OOPs'],
    interviewPattern: 'Wipro\'s NLTH test has Aptitude, Written Communication, and Coding sections. Very entry-level friendly.',
  },
  {
    name: 'Accenture',
    category: 'Service',
    codingDifficulty: 'Easy',
    aptitudeLevel: 'Basic',
    preparationTimeline: '2-3 weeks',
    rounds: ['Online Assessment', 'Communication Test', 'HR Interview'],
    frequentlyAskedTopics: ['Cognitive Ability', 'Reasoning', 'Communication Skills', 'Basic Tech'],
    interviewPattern: 'Accenture focuses heavily on communication and soft skills. Technical depth is minimal at entry level.',
  },
  {
    name: 'Cognizant',
    category: 'Service',
    codingDifficulty: 'Medium',
    aptitudeLevel: 'Intermediate',
    preparationTimeline: '3-4 weeks',
    rounds: ['Aptitude + Coding Test', 'Technical Interview', 'HR Round'],
    frequentlyAskedTopics: ['Programming Concepts', 'DSA Basics', 'SQL', 'OOPS', 'System Design Basics'],
    interviewPattern: 'CTS GenC exam covers Aptitude, Coding, and Reasoning. Technical rounds involve CS fundamentals.',
  },
  {
    name: 'Capgemini',
    category: 'Service',
    codingDifficulty: 'Easy',
    aptitudeLevel: 'Basic',
    preparationTimeline: '2-3 weeks',
    rounds: ['Game-based Assessment', 'Technical Interview', 'HR Round'],
    frequentlyAskedTopics: ['Logical Reasoning', 'Basic Programming', 'English Communication'],
    interviewPattern: 'Capgemini uses a unique game-based assessment. Technical rounds are straightforward for freshers.',
  },
  {
    name: 'Deloitte',
    category: 'Service',
    codingDifficulty: 'Medium',
    aptitudeLevel: 'Intermediate',
    preparationTimeline: '4-5 weeks',
    rounds: ['Aptitude Test', 'Case Study Round', 'Technical Interview', 'HR Round'],
    frequentlyAskedTopics: ['Business Acumen', 'Problem Solving', 'Technical Concepts', 'Data Analysis'],
    interviewPattern: 'Deloitte has structured rounds including aptitude, case studies, and behavioural interviews.',
  },
  {
    name: 'IBM',
    category: 'Service',
    codingDifficulty: 'Medium',
    aptitudeLevel: 'Intermediate',
    preparationTimeline: '3-5 weeks',
    rounds: ['Online Assessment', 'Technical Interview', 'Managerial Round', 'HR Round'],
    frequentlyAskedTopics: ['Cloud Computing', 'AI/ML Basics', 'Networking', 'Databases', 'Java'],
    interviewPattern: 'IBM focuses on cloud and AI domains. Expect questions on IBM products like Cloud Pak and Watson.',
  },
  {
    name: 'Oracle',
    category: 'Product',
    codingDifficulty: 'Hard',
    aptitudeLevel: 'Advanced',
    preparationTimeline: '6-8 weeks',
    rounds: ['Online Coding Round', 'Technical Round 1', 'Technical Round 2', 'Managerial', 'HR'],
    frequentlyAskedTopics: ['Databases', 'SQL Advanced', 'Java', 'System Design', 'DSA', 'OOP'],
    interviewPattern: 'Oracle is heavily focused on databases and Java. Expect deep DSA questions and system design.',
  },
  {
    name: 'Zoho',
    category: 'Product',
    codingDifficulty: 'Hard',
    aptitudeLevel: 'Intermediate',
    preparationTimeline: '5-6 weeks',
    rounds: ['Written Programming Test', 'Advanced Coding Round', 'Technical Interview', 'HR Round'],
    frequentlyAskedTopics: ['Data Structures', 'Algorithm Design', 'Problem Solving', 'Core CS', 'C/C++/Java'],
    interviewPattern: 'Zoho is one of the most coding-intensive service companies. Pure merit-based, no shortcuts.',
  },
  {
    name: 'Amazon',
    category: 'MAANG',
    codingDifficulty: 'Hard',
    aptitudeLevel: 'Advanced',
    preparationTimeline: '8-12 weeks',
    rounds: ['OA (2 Coding + Debugging + Work Sim)', 'Technical Round 1', 'Technical Round 2', 'Bar Raiser', 'Hiring Manager'],
    frequentlyAskedTopics: ['DSA Advanced', 'System Design', 'Leadership Principles (LPs)', 'OOP', 'Behavioral (STAR)'],
    interviewPattern: 'Amazon is LP (Leadership Principles) heavy. Every round has behavioral questions. Coding involves medium-hard DSA.',
  },
  {
    name: 'Microsoft',
    category: 'MAANG',
    codingDifficulty: 'Hard',
    aptitudeLevel: 'Advanced',
    preparationTimeline: '8-12 weeks',
    rounds: ['Online Assessment', 'Phone Screen', 'Virtual Onsite (4-5 rounds)'],
    frequentlyAskedTopics: ['DSA (Trees, Graphs, DP)', 'System Design', 'OOP Design', 'Coding (C++/Java/Python)', 'Behavioral'],
    interviewPattern: 'Microsoft has collaborative coding rounds. They evaluate problem-solving thought process heavily.',
  },
  {
    name: 'Google',
    category: 'MAANG',
    codingDifficulty: 'Very Hard',
    aptitudeLevel: 'Advanced',
    preparationTimeline: '12-16 weeks',
    rounds: ['Phone Screen (1-2)', 'Onsite (5-6 rounds: Coding + System Design + Googleyness)'],
    frequentlyAskedTopics: ['Algorithms', 'Data Structures', 'System Design (Distributed)', 'Math/Logic', 'Behavioral (Googleyness)'],
    interviewPattern: 'Google is the gold standard of technical interviews. Expect the hardest DSA problems and system design at scale.',
  },
];

/**
 * @desc    Get list of all companies
 * @route   GET /api/company/list
 * @access  Private
 */
exports.getCompanyList = async (req, res, next) => {
  try {
    // Seed companies if empty
    const count = await Company.countDocuments();
    if (count === 0) {
      await Company.insertMany(COMPANY_BASE_DATA);
    }

    const companies = await Company.find({}, 'name category codingDifficulty aptitudeLevel preparationTimeline').sort({ name: 1 });

    res.status(200).json({
      success: true,
      companies,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get detailed company prep plan (AI-enhanced)
 * @route   GET /api/company/:name
 * @access  Private
 */
exports.getCompanyPrepPlan = async (req, res, next) => {
  try {
    const { name } = req.params;

    let company = await Company.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });

    if (!company) {
      // Seed companies if not found
      const count = await Company.countDocuments();
      if (count === 0) {
        const inserted = await Company.insertMany(COMPANY_BASE_DATA);
        company = inserted.find(c => c.name.toLowerCase() === name.toLowerCase());
      }
      if (!company) {
        return res.status(404).json({ success: false, message: `Company "${name}" not found` });
      }
    }

    // If prep plan already generated recently (within 7 days), return cached
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    if (company.prepPlan && company.generatedAt && company.generatedAt > sevenDaysAgo) {
      return res.status(200).json({
        success: true,
        company,
        cached: true,
      });
    }

    // Generate AI prep plan
    let prepPlan = generateMockPrepPlan(company);

    if (genAI && process.env.GEMINI_API_KEY) {
      try {
        const model = genAI.getGenerativeModel({
          model: 'gemini-2.5-flash',
          systemInstruction: `You are a placement preparation expert. Generate a detailed, structured preparation plan for a fresher targeting ${company.name}. 
          Return ONLY a JSON object with the following structure:
          {
            "weeklyPlan": [{ "week": number, "focus": "string", "tasks": ["string"] }],
            "keyTopics": ["string"],
            "resources": [{ "title": "string", "url": "string", "type": "string" }],
            "tips": ["string"],
            "commonMistakes": ["string"]
          }`,
        });

        const result = await model.generateContent({
          contents: [{ role: 'user', parts: [{ text: `Company: ${company.name}\nDifficulty: ${company.codingDifficulty}\nRounds: ${company.rounds.join(', ')}\nTopics: ${company.frequentlyAskedTopics.join(', ')}\nTimeline: ${company.preparationTimeline}` }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.3 },
        });

        prepPlan = JSON.parse(result.response.text());
      } catch (aiErr) {
        console.error('AI prep plan generation failed, using mock:', aiErr.message);
      }
    }

    // Cache the prep plan
    company.prepPlan = prepPlan;
    company.generatedAt = new Date();
    await company.save();

    res.status(200).json({
      success: true,
      company,
      cached: false,
    });
  } catch (error) {
    next(error);
  }
};

// Mock prep plan generator fallback
const generateMockPrepPlan = (company) => {
  const weeks = company.preparationTimeline.includes('12') ? 12 :
    company.preparationTimeline.includes('8') ? 8 :
    company.preparationTimeline.includes('6') ? 6 : 4;

  const weeklyPlan = [];
  const topics = company.frequentlyAskedTopics;

  for (let i = 1; i <= Math.min(weeks, 4); i++) {
    weeklyPlan.push({
      week: i,
      focus: topics[i - 1] || `Advanced ${company.name} Preparation`,
      tasks: [
        `Study ${topics[(i - 1) % topics.length]} in depth`,
        `Solve 10 practice problems on LeetCode`,
        `Review ${company.name} interview experiences on GeeksforGeeks`,
        `Mock interview focusing on ${topics[(i) % topics.length] || 'Behavioral Questions'}`,
      ],
    });
  }

  return {
    weeklyPlan,
    keyTopics: topics,
    resources: [
      { title: 'GeeksForGeeks – Company Interview Experiences', url: `https://www.geeksforgeeks.org/company-interview-corner/`, type: 'Documentation' },
      { title: 'LeetCode – Curated Problem Set', url: 'https://leetcode.com/problemset/', type: 'Practice' },
      { title: 'InterviewBit – Company Specific', url: 'https://www.interviewbit.com/companies/', type: 'Practice' },
    ],
    tips: [
      `Research ${company.name}'s core products and services before the interview`,
      'Practice speaking your thought process out loud while solving problems',
      'Review previous year questions from Glassdoor and Ambitionbox',
      'Work on your communication skills for HR rounds',
    ],
    commonMistakes: [
      'Not practicing enough mock interviews under time pressure',
      'Skipping aptitude preparation assuming it\'s easy',
      'Not researching the company culture and values',
    ],
  };
};
