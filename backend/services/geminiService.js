const { GoogleGenerativeAI } = require('@google/generative-ai');
const roleKeywords = require('../config/roleKeywords');

let genAI = null;
if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

// Helper to determine if we should use mock data
const useMock = () => {
  return !genAI || !process.env.GEMINI_API_KEY;
};

// Helper to clean and parse Gemini JSON response
const callGeminiJson = async (systemInstruction, userPrompt) => {
  if (useMock()) {
    throw new Error('API Key missing, trigger mock fallback');
  }

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: systemInstruction,
    });

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const text = result.response.text();
    return JSON.parse(text);
  } catch (error) {
    console.error('Gemini API call failed, using mock fallback. Error:', error.message);
    throw error; // Re-throw to let controller handle mock generation
  }
};

/**
 * 1. Resume Parser Agent
 */
const parseResumeText = async (rawText) => {
  const systemInstruction = `You are a professional Resume Parser Agent.
Analyze the raw resume text provided and structure it into a clean, normalized JSON format.
You must return a JSON object with the following fields:
{
  "technicalSkills": ["string"],
  "softSkills": ["string"],
  "projects": ["string (summarize each project briefly)"],
  "experience": ["string (summarize each work experience/role)"],
  "education": ["string (degrees, universities, graduation years)"],
  "certifications": ["string"],
  "achievements": ["string"],
  "tools": ["string (software tools/ide/platforms)"],
  "languages": ["string"]
}
If a section is completely missing, return an empty array for that field. Do not include markdown code block formatting.`;

  const userPrompt = `Raw Resume Text:\n${rawText}`;

  if (useMock()) {
    return generateMockParsedResume(rawText);
  }

  try {
    return await callGeminiJson(systemInstruction, userPrompt);
  } catch (err) {
    return generateMockParsedResume(rawText);
  }
};

/**
 * 2. Resume Evaluation Agent
 */
const evaluateResume = async (parsedResume, targetRole) => {
  const systemInstruction = `You are a Resume Evaluation Agent.
Assess the parsed resume structure against the target job role.
Analyze grammar, formatting, structure, and professional tone.
You must return a JSON object with the following fields:
{
  "resumeScore": number (integer between 0 and 100),
  "strengths": ["string"],
  "weaknesses": ["string"],
  "formattingIssues": ["string"],
  "grammarIssues": ["string"]
}
Do not include markdown code block formatting.`;

  const userPrompt = `Target Role: ${targetRole}\nParsed Resume JSON:\n${JSON.stringify(parsedResume, null, 2)}`;

  if (useMock()) {
    return generateMockEvaluation(parsedResume, targetRole);
  }

  try {
    return await callGeminiJson(systemInstruction, userPrompt);
  } catch (err) {
    return generateMockEvaluation(parsedResume, targetRole);
  }
};

/**
 * 3. ATS Optimization Agent
 */
const optimizeAts = async (parsedResume, targetRole) => {
  const systemInstruction = `You are an ATS (Applicant Tracking System) Optimization Agent.
Evaluate the resume for ATS parsing capability, redundant headers, unnecessary visual elements, columns, tables, or sections that standard parsing algorithms trip over.
You must return a JSON object with the following fields:
{
  "atsScore": number (integer between 0 and 100),
  "unnecessarySections": ["string"],
  "redundantContent": ["string"],
  "atsSuggestions": ["string"]
}
Do not include markdown code block formatting.`;

  const userPrompt = `Target Role: ${targetRole}\nParsed Resume JSON:\n${JSON.stringify(parsedResume, null, 2)}`;

  if (useMock()) {
    return generateMockAtsOptimization(parsedResume, targetRole);
  }

  try {
    return await callGeminiJson(systemInstruction, userPrompt);
  } catch (err) {
    return generateMockAtsOptimization(parsedResume, targetRole);
  }
};

/**
 * 4. Keyword Matching Agent
 */
const matchKeywords = async (parsedResume, targetRole, expectedKeywords) => {
  const systemInstruction = `You are a Keyword Matching Agent.
Compare the technical skills and content of the resume against the target role's expected keywords.
Calculate the density of keywords in the resume text (how often they appear relative to general text).
You must return a JSON object with the following fields:
{
  "matchedKeywords": ["string"],
  "missingKeywords": ["string"],
  "roleMatchPercent": number (integer between 0 and 100),
  "keywordDensity": { "keywordString": number (percentage or count) },
  "atsOptimizationSuggestions": ["string"]
}
Do not include markdown code block formatting.`;

  const userPrompt = `Target Role: ${targetRole}
Expected Role Keywords: ${expectedKeywords.join(', ')}
Parsed Resume JSON:\n${JSON.stringify(parsedResume, null, 2)}`;

  if (useMock()) {
    return generateMockKeywordMatching(parsedResume, targetRole, expectedKeywords);
  }

  try {
    return await callGeminiJson(systemInstruction, userPrompt);
  } catch (err) {
    return generateMockKeywordMatching(parsedResume, targetRole, expectedKeywords);
  }
};

/**
 * 5. Resume Rewrite Agent
 */
const rewriteResume = async (parsedResume, targetRole) => {
  const systemInstruction = `You are a Resume Rewrite Agent.
Identify weak points, passive language, or unmeasurable items in the resume's projects and experience sections.
Rewrite them into high-impact, ATS-friendly, STAR-method bullet points with action verbs and quantifiable metrics.
You must return a JSON object with the following fields:
{
  "rewriteSuggestions": [
    {
      "section": "Projects" | "Experience" | "Summary",
      "before": "string (the original weak bullet/phrase)",
      "after": "string (the rewritten strong metric-driven bullet/phrase)"
    }
  ]
}
Do not include markdown code block formatting.`;

  const userPrompt = `Target Role: ${targetRole}\nParsed Resume JSON:\n${JSON.stringify(parsedResume, null, 2)}`;

  if (useMock()) {
    return generateMockRewrites(parsedResume, targetRole);
  }

  try {
    return await callGeminiJson(systemInstruction, userPrompt);
  } catch (err) {
    return generateMockRewrites(parsedResume, targetRole);
  }
};

/**
 * 6. Skill Gap Analyzer
 */
const analyzeSkillGap = async (parsedResume, targetRole, coreConcepts) => {
  const systemInstruction = `You are a Skill Gap Analyzer Agent.
Compare the candidate's skills with the expected core concepts and skills for the target role.
Identify missing concepts and rank them into 'Critical', 'Important', or 'Optional' gaps.
You must return a JSON object with the following fields:
{
  "gaps": [
    {
      "concept": "string (e.g. OOP, REST APIs, CI/CD)",
      "description": "string (why it is critical/important for the role and what is missing)",
      "severity": "Critical" | "Important" | "Optional"
    }
  ]
}
Do not include markdown code block formatting.`;

  const userPrompt = `Target Role: ${targetRole}
Core Concepts expected: ${coreConcepts.join(', ')}
Parsed Resume JSON:\n${JSON.stringify(parsedResume, null, 2)}`;

  if (useMock()) {
    return generateMockSkillGaps(parsedResume, targetRole, coreConcepts);
  }

  try {
    return await callGeminiJson(systemInstruction, userPrompt);
  } catch (err) {
    return generateMockSkillGaps(parsedResume, targetRole, coreConcepts);
  }
};

/**
 * 7. Course Recommendation Agent
 */
const recommendCourses = async (skillGaps, targetRole) => {
  const systemInstruction = `You are a Course Recommendation Agent.
For the listed skill gaps of a candidate preparing for the target role, recommend online resources.
Provide recommendations from standard learning platforms: YouTube, official documentation, roadmaps, books, practice platforms (LeetCode, NeetCode, etc.).
You must return a JSON object with the following fields:
{
  "recommendations": [
    {
      "title": "string (course/resource title, e.g. 'NeetCode 150', 'Spring Boot Docs')",
      "type": "Course" | "YouTube" | "Documentation" | "Book" | "Practice Website" | "Roadmap",
      "url": "string (realistic or official URL)",
      "difficulty": "Beginner" | "Intermediate" | "Advanced",
      "duration": "string (e.g. '10 hours', '3 weeks')",
      "priority": "High" | "Medium" | "Low"
    }
  ]
}
Do not include markdown code block formatting.`;

  const userPrompt = `Target Role: ${targetRole}\nSkill Gaps:\n${JSON.stringify(skillGaps, null, 2)}`;

  if (useMock()) {
    return generateMockRecommendations(skillGaps, targetRole);
  }

  try {
    return await callGeminiJson(systemInstruction, userPrompt);
  } catch (err) {
    return generateMockRecommendations(skillGaps, targetRole);
  }
};

/**
 * 8. Roadmap Generator
 */
const generateRoadmap = async (skillGaps, targetRole) => {
  const systemInstruction = `You are a Roadmap Generator Agent.
Create a personalized 4-week preparation roadmap to bridge the critical and important skill gaps for the target role.
Each week should focus on specific concepts, with concrete topics that can be checked off.
You must return a JSON object with the following fields:
{
  "weeks": [
    {
      "weekNumber": number (1 to 4),
      "title": "string (theme of the week)",
      "focusConcepts": ["string"],
      "topics": [
        { "topicName": "string", "completed": false }
      ],
      "estimatedTime": "string (e.g. '12-15 hours')"
    }
  ]
}
Do not include markdown code block formatting.`;

  const userPrompt = `Target Role: ${targetRole}\nSkill Gaps:\n${JSON.stringify(skillGaps, null, 2)}`;

  if (useMock()) {
    return generateMockRoadmap(skillGaps, targetRole);
  }

  try {
    return await callGeminiJson(systemInstruction, userPrompt);
  } catch (err) {
    return generateMockRoadmap(skillGaps, targetRole);
  }
};

/**
 * 9. Interview Preparation Agent
 */
const generateInterviewQuestions = async (targetRole, skillGaps) => {
  const systemInstruction = `You are an Interview Preparation Agent.
Generate 5 representative mock interview questions (mix of Technical, HR, Behavioral, Coding, and Scenario) for the target role.
Tailor some questions to the user's identified skill gaps if applicable.
Provide a hint and expected answer for each.
You must return a JSON object with the following fields:
{
  "questions": [
    {
      "questionText": "string",
      "type": "Technical" | "HR" | "Behavioral" | "Coding" | "Scenario",
      "difficulty": "Easy" | "Medium" | "Hard",
      "hint": "string",
      "expectedAnswer": "string"
    }
  ]
}
Do not include markdown code block formatting.`;

  const userPrompt = `Target Role: ${targetRole}\nSkill Gaps:\n${JSON.stringify(skillGaps, null, 2)}`;

  if (useMock()) {
    return generateMockQuestions(targetRole, skillGaps);
  }

  try {
    return await callGeminiJson(systemInstruction, userPrompt);
  } catch (err) {
    return generateMockQuestions(targetRole, skillGaps);
  }
};

/**
 * 10. Performance Analyzer Agent
 */
const analyzePerformance = async (resumeScore, atsScore, codingStats, mockInterviews) => {
  const systemInstruction = `You are a Performance Analyzer Agent.
Consolidate all evaluation metrics to assess overall placement readiness.
Calculate a DSA readiness score, skill score, and an overall placement readiness index out of 100.
Provide a weekly progress forecast.
You must return a JSON object with the following fields:
{
  "resumeScore": number,
  "atsScore": number,
  "skillScore": number,
  "problemSolvingScore": number,
  "interviewReadiness": number,
  "placementReadinessScore": number,
  "learningProgress": number,
  "weeklyProgress": [
    { "week": "string (e.g. 'Week 1')", "score": number }
  ]
}
Do not include markdown code block formatting.`;

  const userPrompt = `Metrics:
Resume Score: ${resumeScore}
ATS Score: ${atsScore}
Coding Profiles Stats: ${JSON.stringify(codingStats, null, 2)}
Mock Interview History: ${JSON.stringify(mockInterviews, null, 2)}`;

  if (useMock()) {
    return generateMockPerformance(resumeScore, atsScore, codingStats, mockInterviews);
  }

  try {
    return await callGeminiJson(systemInstruction, userPrompt);
  } catch (err) {
    return generateMockPerformance(resumeScore, atsScore, codingStats, mockInterviews);
  }
};

// ==========================================
// ROLE-SPECIFIC MOCK GENERATORS (FALLBACKS)
// ==========================================

const findRoleKeywords = (roleTitle) => {
  const role = roleKeywords.find(r => r.title.toLowerCase() === roleTitle.toLowerCase());
  return role || roleKeywords[0]; // fallback to Software Engineer
};

const generateMockParsedResume = (rawText) => {
  // Try to parse basic things or provide high-quality defaults
  return {
    technicalSkills: ['Java', 'JavaScript', 'HTML', 'CSS', 'React', 'Node.js', 'SQL', 'Git'],
    softSkills: ['Teamwork', 'Communication', 'Problem Solving'],
    projects: [
      'Personal E-Commerce Web App built with React and Node.js, storing catalog items in a MySQL database.',
      'Simple Task Manager command line app using Python and file input/output for storing items.'
    ],
    experience: [
      'Intern Developer at local software house. Wrote scripts and built responsive client-side pages.'
    ],
    education: [
      'Bachelor of Science in Computer Science, State Technical University, Graduated 2025'
    ],
    certifications: [
      'AWS Certified Cloud Practitioner',
      'HackerRank Problem Solving Badge'
    ],
    achievements: [
      'Secured 3rd rank in departmental coding hackathon.'
    ],
    tools: ['VS Code', 'Git', 'Docker', 'Postman'],
    languages: ['English', 'Spanish']
  };
};

const generateMockEvaluation = (parsedResume, targetRole) => {
  const roleData = findRoleKeywords(targetRole);
  return {
    resumeScore: 78,
    strengths: [
      'Good foundation in core languages like JavaScript and Java.',
      'Practical project experience building web applications.',
      'Clear education formatting.'
    ],
    weaknesses: [
      `Missing some key advanced concepts required for ${targetRole} (e.g. ${roleData.coreConcepts.slice(0, 2).join(', ')}).`,
      'Project descriptions are passive and lack quantifiable achievements.',
      'Formatting has inconsistent margins and bullet structures.'
    ],
    formattingIssues: [
      'Inconsistent spacing between sections.',
      'Mixing bullet point styles (some filled, some empty circles).'
    ],
    grammarIssues: [
      'Used both past and present tense for completed internship descriptions.',
      'Missing articles in the projects summary.'
    ]
  };
};

const generateMockAtsOptimization = (parsedResume, targetRole) => {
  return {
    atsScore: 72,
    unnecessarySections: ['Languages', 'Hobbies'],
    redundantContent: ['Repeated git usage in three separate projects.', 'Generic summary section that repeats skills.'],
    atsSuggestions: [
      'Convert the dual-column layout to a clean, single-column format for improved parser parsing.',
      'Avoid placing text inside text boxes or HTML tables.',
      'Use standard headings (e.g., Use "Work Experience" instead of "Professional Journey").'
    ]
  };
};

const generateMockKeywordMatching = (parsedResume, targetRole, expectedKeywords) => {
  const resumeSkills = (parsedResume.technicalSkills || []).map(s => s.toLowerCase());
  
  const matchedKeywords = [];
  const missingKeywords = [];
  const keywordDensity = {};

  expectedKeywords.forEach(kw => {
    const found = resumeSkills.some(s => s.includes(kw.toLowerCase()));
    if (found) {
      matchedKeywords.push(kw);
      keywordDensity[kw] = Math.floor(Math.random() * 3) + 1; // 1 to 3 occurrences
    } else {
      missingKeywords.push(kw);
      keywordDensity[kw] = 0;
    }
  });

  const matchRatio = expectedKeywords.length > 0 ? (matchedKeywords.length / expectedKeywords.length) : 0.5;
  const roleMatchPercent = Math.round(matchRatio * 100);

  return {
    matchedKeywords,
    missingKeywords,
    roleMatchPercent,
    keywordDensity,
    atsOptimizationSuggestions: [
      `Add missing core keyword terms: ${missingKeywords.slice(0, 3).join(', ')} to boost your relevance score.`,
      'Incorporate keywords naturally inside project descriptions rather than just listing them in a skills section.'
    ]
  };
};

const generateMockRewrites = (parsedResume, targetRole) => {
  return {
    rewriteSuggestions: [
      {
        section: 'Projects',
        before: 'Worked on Java project and connected it to MySQL database.',
        after: 'Architected and built a backend REST API using Spring Boot and MySQL, improving database retrieval latency by 40% using query indexing.'
      },
      {
        section: 'Experience',
        before: 'Wrote frontend pages for clients at my internship.',
        after: 'Developed 15+ responsive React user-facing components, boosting mobile web page load speeds by 25% and improving customer signups.'
      },
      {
        section: 'Summary',
        before: 'Student looking to learn software engineering and get an entry level developer job.',
        after: 'Performance-driven Computer Science graduate with hands-on experience building full-stack applications. Skilled in RESTful designs, algorithmic problem-solving, and deployment pipelines.'
      }
    ]
  };
};

const generateMockSkillGaps = (parsedResume, targetRole, coreConcepts) => {
  const roleData = findRoleKeywords(targetRole);
  const gaps = [];

  // Simulate missing concepts based on target role
  const mockGaps = [
    {
      concept: roleData.expectedKeywords[roleData.expectedKeywords.length - 1] || 'System Design',
      description: `Critical requirement for ${targetRole} to structure microservices or scalable backend applications.`,
      severity: 'Critical'
    },
    {
      concept: roleData.expectedKeywords[roleData.expectedKeywords.length - 2] || 'Docker',
      description: 'Important for understanding containerized deployments and working in modern team pipelines.',
      severity: 'Important'
    },
    {
      concept: 'Unit Testing (Jest/JUnit)',
      description: 'Useful for ensuring production code reliability. Standard industry practice.',
      severity: 'Optional'
    }
  ];

  return { gaps: mockGaps };
};

const generateMockRecommendations = (skillGaps, targetRole) => {
  const recommendations = [];

  skillGaps.forEach((gap, idx) => {
    const priority = gap.severity === 'Critical' ? 'High' : gap.severity === 'Important' ? 'Medium' : 'Low';
    const difficulty = gap.severity === 'Critical' ? 'Intermediate' : 'Beginner';

    if (gap.concept.toLowerCase().includes('dsa') || gap.concept.toLowerCase().includes('system')) {
      recommendations.push({
        title: `NeetCode 150 - ${gap.concept} Preparation`,
        type: 'Practice Website',
        url: 'https://neetcode.io',
        difficulty: 'Intermediate',
        duration: '4 weeks',
        priority: 'High'
      });
      recommendations.push({
        title: `${gap.concept} System Design Primer`,
        type: 'Roadmap',
        url: 'https://github.com/donnemartin/system-design-primer',
        difficulty: 'Advanced',
        duration: '15 hours',
        priority: 'High'
      });
    } else if (gap.concept.toLowerCase().includes('docker') || gap.concept.toLowerCase().includes('kubernetes')) {
      recommendations.push({
        title: 'Docker & Kubernetes: The Practical Guide (Academind)',
        type: 'Course',
        url: 'https://www.youtube.com/watch?v=3c-iKn5qK70',
        difficulty: 'Beginner',
        duration: '20 hours',
        priority: 'Medium'
      });
    } else {
      recommendations.push({
        title: `${gap.concept} Official Developer Reference Guide`,
        type: 'Documentation',
        url: 'https://developer.mozilla.org',
        difficulty,
        duration: '8 hours',
        priority
      });
    }
  });

  // Default if list is short
  if (recommendations.length === 0) {
    recommendations.push({
      title: 'LeetCode Interview Crash Course',
      type: 'Practice Website',
      url: 'https://leetcode.com',
      difficulty: 'Intermediate',
      duration: '40 hours',
      priority: 'High'
    });
  }

  return { recommendations };
};

const generateMockRoadmap = (skillGaps, targetRole) => {
  const roleData = findRoleKeywords(targetRole);
  
  const w1 = roleData.expectedKeywords[0] || 'Core Language Basics';
  const w2 = roleData.expectedKeywords[1] || 'Databases';
  const w3 = skillGaps[1]?.concept || 'Frameworks';
  const w4 = skillGaps[0]?.concept || 'System Design';

  return {
    weeks: [
      {
        weekNumber: 1,
        title: `Foundations of ${w1}`,
        focusConcepts: [w1, 'Code Structuring', 'Version Control (Git)'],
        topics: [
          { topicName: `Review fundamental syntax of ${w1}`, completed: false },
          { topicName: `Practice 10 easy-level array exercises`, completed: false },
          { topicName: 'Review Git branching, merges, and pull requests', completed: false }
        ],
        estimatedTime: '10-12 hours'
      },
      {
        weekNumber: 2,
        title: `${w2} and Object Oriented Design`,
        focusConcepts: [w2, 'OOP Principles', 'Entity Relations'],
        topics: [
          { topicName: `Design database schemas and query indexing for ${w2}`, completed: false },
          { topicName: 'Implement OOP inheritance and abstraction challenges', completed: false },
          { topicName: 'Execute SQL/NoSQL transaction integrity tests', completed: false }
        ],
        estimatedTime: '12-14 hours'
      },
      {
        weekNumber: 3,
        title: `Advanced Frameworks & Containerization (${w3})`,
        focusConcepts: [w3, 'APIs', 'Docker Basics'],
        topics: [
          { topicName: `Build a starter API service using ${w3}`, completed: false },
          { topicName: 'Containerize the application using Docker and custom Dockerfile', completed: false },
          { topicName: 'Write integration tests for routing modules', completed: false }
        ],
        estimatedTime: '15 hours'
      },
      {
        weekNumber: 4,
        title: `${w4} and Placement Prep`,
        focusConcepts: [w4, 'Resume Optimization', 'Mock Interview Practice'],
        topics: [
          { topicName: `Conduct 2 system mock interviews focusing on ${w4}`, completed: false },
          { topicName: 'Refactor projects section of resume with measurable results', completed: false },
          { topicName: 'Solve 5 medium-difficulty stack and queue challenges', completed: false }
        ],
        estimatedTime: '15-18 hours'
      }
    ]
  };
};

const generateMockQuestions = (targetRole, skillGaps) => {
  const roleData = findRoleKeywords(targetRole);
  const qLang = roleData.expectedKeywords[0] || 'Java';
  
  return {
    questions: [
      {
        questionText: `Explain the memory management model in ${qLang}. How are stack and heap allocated?`,
        type: 'Technical',
        difficulty: 'Medium',
        hint: 'Stack is for local variables and execution thread reference; Heap is for dynamic object storage.',
        expectedAnswer: 'Local variable references and method execution details live on the Stack, which is scoped to thread execution. Objects themselves are allocated on the Heap, which is shared and managed by a garbage collector. Stack allocation is fast and automatic; Heap is dynamic and slower to clean.'
      },
      {
        questionText: 'Tell me about a time you faced a difficult conflict within a engineering team project, and how you resolved it.',
        type: 'Behavioral',
        difficulty: 'Easy',
        hint: 'Use the STAR method: describe the Situation, Task, Action, and the positive result.',
        expectedAnswer: 'Should mention a clear conflict (e.g., architectural debate), seeking common ground, setting up objective tests or metrics to evaluate both paths, aligning on a consensus, and executing, resulting in a successful release.'
      },
      {
        questionText: 'Design a URL shortener service like Bit.ly. How do you handle high-throughput reads and short hashes?',
        type: 'Scenario',
        difficulty: 'Hard',
        hint: 'Discuss database choice, caching with Redis, hash generation (base62 encoding of an auto-incrementing ID), and scaling.',
        expectedAnswer: 'Create an architecture showing client, load balancer, web app nodes, caching layer (Redis) for hot links, relational database with indexes for write-back. Implement base62 encoding. Use horizontal scaling and CDN cache nodes near users.'
      },
      {
        questionText: 'What is the difference between monolithic architecture and microservices? When would you choose one over the other?',
        type: 'Technical',
        difficulty: 'Medium',
        hint: 'Discuss scaling limits, deployment friction, team ownership, and system complexity.',
        expectedAnswer: 'Monolith combines all codebase features in one package - simple to build but scales as a single block. Microservices break features into independent, deployable services over network endpoints. Monolith is good for small teams/early products; Microservices suit complex products with decoupled teams and separate scaling requirements.'
      },
      {
        questionText: 'Why do you want to work as a professional role in this role? What makes you passionate about it?',
        type: 'HR',
        difficulty: 'Easy',
        hint: 'Align your personal career goals with the target tech stack and problem space.',
        expectedAnswer: 'Candidate should demonstrate interest in core concepts, mention personal projects or milestones that show self-starting coding, and express eagerness to solve user-facing business problems at scale.'
      }
    ]
  };
};

const generateMockPerformance = (resumeScore, atsScore, codingStats, mockInterviews) => {
  const solvedCount = codingStats?.totalSolved || 0;
  
  // Calculate skill score based on coding activity
  const skillScore = Math.min(65 + Math.floor(solvedCount / 10), 95);
  
  // Calculate problem solving rating
  const pSolving = Math.min(50 + Math.floor(solvedCount * 0.4), 98);

  // Evaluate mock interview average
  let interviewAvg = 75;
  if (mockInterviews && mockInterviews.length > 0) {
    const sum = mockInterviews.reduce((acc, m) => acc + (m.overallScore || 0), 0);
    interviewAvg = Math.round(sum / mockInterviews.length);
  }

  const pReadiness = Math.round((resumeScore * 0.25) + (atsScore * 0.25) + (skillScore * 0.2) + (pSolving * 0.15) + (interviewAvg * 0.15));

  return {
    resumeScore,
    atsScore,
    skillScore,
    problemSolvingScore: pSolving,
    interviewReadiness: interviewAvg,
    placementReadinessScore: pReadiness,
    learningProgress: 35,
    weeklyProgress: [
      { week: 'Week 1', score: 62 },
      { week: 'Week 2', score: 68 },
      { week: 'Week 3', score: 73 },
      { week: 'Week 4', score: pReadiness }
    ]
  };
};

module.exports = {
  parseResumeText,
  evaluateResume,
  optimizeAts,
  matchKeywords,
  rewriteResume,
  analyzeSkillGap,
  recommendCourses,
  generateRoadmap,
  generateInterviewQuestions,
  analyzePerformance,
  findRoleKeywords
};
