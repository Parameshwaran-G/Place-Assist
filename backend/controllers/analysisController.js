const Resume = require('../models/Resume');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const SkillGap = require('../models/SkillGap');
const Recommendation = require('../models/Recommendation');
const Roadmap = require('../models/Roadmap');
const PracticeProgress = require('../models/PracticeProgress');
const InterviewHistory = require('../models/InterviewHistory');
const Role = require('../models/Role');
const geminiService = require('../services/geminiService');

/**
 * @desc    Trigger multi-agent resume analysis based on selected job role
 * @route   POST /api/analysis/trigger
 * @access  Private
 */
exports.triggerAnalysis = async (req, res, next) => {
  try {
    const { roleTitle } = req.body;

    if (!roleTitle) {
      return res.status(400).json({ success: false, message: 'Please select a target job role' });
    }

    // Find user's resume
    const resume = await Resume.findOne({ user: req.user.id });
    if (!resume) {
      return res.status(400).json({ success: false, message: 'Please upload a resume first' });
    }

    // Load role specifications (expected keywords & concepts)
    const roleDetails = geminiService.findRoleKeywords(roleTitle);

    // Ensure the role is saved/updated in our MongoDB Role collection for search/lookup reference
    await Role.findOneAndUpdate(
      { title: roleDetails.title },
      {
        title: roleDetails.title,
        description: roleDetails.description,
        expectedKeywords: roleDetails.expectedKeywords,
        coreConcepts: roleDetails.coreConcepts,
      },
      { upsert: true, new: true }
    );

    // ==========================================
    // MULTI-AGENT EXECUTION PIPELINE
    // ==========================================

    console.log(`[AI Agent Pipeline] Triggering analysis for user: ${req.user.name}, role: ${roleTitle}`);

    // Agent 1: Parse resume text
    const parsedResume = await geminiService.parseResumeText(resume.extractedText);

    // Agent 2, 3, 4, 5 & 6 can run concurrently to optimize performance
    const [evalData, atsData, keywordData, rewriteData, gapData] = await Promise.all([
      geminiService.evaluateResume(parsedResume, roleTitle),
      geminiService.optimizeAts(parsedResume, roleTitle),
      geminiService.matchKeywords(parsedResume, roleTitle, roleDetails.expectedKeywords),
      geminiService.rewriteResume(parsedResume, roleTitle),
      geminiService.analyzeSkillGap(parsedResume, roleTitle, roleDetails.coreConcepts)
    ]);

    // Agent 7, 8 & 9 consume the outputs of Agent 6 (skill gaps)
    const [recommendationData, roadmapData, interviewData] = await Promise.all([
      geminiService.recommendCourses(gapData.gaps, roleTitle),
      geminiService.generateRoadmap(gapData.gaps, roleTitle),
      geminiService.generateInterviewQuestions(roleTitle, gapData.gaps)
    ]);

    // Fetch user's practice profile / mock history to run Performance Analyzer
    const recentMockInterviews = await InterviewHistory.find({ user: req.user.id }).limit(5);
    const mockStatsForAnalyzer = recentMockInterviews.map(i => ({ overallScore: i.overallScore }));
    
    // Check coding stats
    const codingStats = {
      totalSolved: req.user.codingProfiles?.leetcode?.totalSolved || 0 +
                   req.user.codingProfiles?.gfg?.totalSolved || 0 +
                   req.user.codingProfiles?.manualStats?.totalSolved || 0
    };

    // Agent 10: Performance Analyzer
    const performanceData = await geminiService.analyzePerformance(
      evalData.resumeScore,
      atsData.atsScore,
      codingStats,
      mockStatsForAnalyzer
    );

    // ==========================================
    // SAVE TO DATABASE COLLECTIONS
    // ==========================================

    // 1. ResumeAnalysis
    await ResumeAnalysis.findOneAndDelete({ user: req.user.id, roleTitle });
    const newAnalysis = await ResumeAnalysis.create({
      user: req.user.id,
      resume: resume._id,
      roleTitle,
      resumeScore: evalData.resumeScore,
      atsScore: atsData.atsScore,
      roleMatchPercent: keywordData.roleMatchPercent,
      extractedSections: parsedResume,
      strengths: evalData.strengths,
      weaknesses: evalData.weaknesses,
      missingKeywords: keywordData.missingKeywords,
      matchedKeywords: keywordData.matchedKeywords,
      keywordDensity: keywordData.keywordDensity,
      formattingIssues: evalData.formattingIssues,
      grammarIssues: evalData.grammarIssues,
      redundantContent: atsData.redundantContent,
      unnecessarySections: atsData.unnecessarySections,
      sectionSuggestions: evalData.sectionSuggestions || {
        summary: 'Incorporate active metrics into your bio.',
        experience: 'Rewrite experience with STAR formatting.',
        projects: 'Provide links to public repos and define impact.',
        skills: 'Group skills by categories (Core, Tools, Libraries).',
      },
      rewriteSuggestions: rewriteData.rewriteSuggestions,
      atsSuggestions: atsData.atsSuggestions,
    });

    // 2. SkillGap
    await SkillGap.findOneAndDelete({ user: req.user.id, roleTitle });
    const newSkillGap = await SkillGap.create({
      user: req.user.id,
      resume: resume._id,
      roleTitle,
      gaps: gapData.gaps.map(g => ({
        concept: g.concept,
        description: g.description,
        severity: g.severity,
        status: 'Pending',
      })),
    });

    // 3. Recommendation
    await Recommendation.findOneAndDelete({ user: req.user.id, roleTitle });
    const newRecommendation = await Recommendation.create({
      user: req.user.id,
      resume: resume._id,
      roleTitle,
      recommendations: recommendationData.recommendations,
    });

    // 4. Roadmap
    await Roadmap.findOneAndDelete({ user: req.user.id, roleTitle });
    const newRoadmap = await Roadmap.create({
      user: req.user.id,
      resume: resume._id,
      roleTitle,
      weeks: roadmapData.weeks,
    });

    // 5. PracticeProgress
    let progress = await PracticeProgress.findOne({ user: req.user.id });
    if (progress) {
      progress.solvedCount = {
        easy: (req.user.codingProfiles?.leetcode?.easySolved || 0) + (req.user.codingProfiles?.gfg?.easySolved || 0) + (req.user.codingProfiles?.manualStats?.easySolved || 0),
        medium: (req.user.codingProfiles?.leetcode?.mediumSolved || 0) + (req.user.codingProfiles?.gfg?.mediumSolved || 0) + (req.user.codingProfiles?.manualStats?.mediumSolved || 0),
        hard: (req.user.codingProfiles?.leetcode?.hardSolved || 0) + (req.user.codingProfiles?.gfg?.hardSolved || 0) + (req.user.codingProfiles?.manualStats?.hardSolved || 0),
        total: codingStats.totalSolved,
      };
      progress.dsaReadinessScore = performanceData.problemSolvingScore;
      progress.placementReadinessScore = performanceData.placementReadinessScore;
      await progress.save();
    } else {
      progress = await PracticeProgress.create({
        user: req.user.id,
        solvedCount: {
          easy: (req.user.codingProfiles?.leetcode?.easySolved || 0) + (req.user.codingProfiles?.manualStats?.easySolved || 0),
          medium: (req.user.codingProfiles?.leetcode?.mediumSolved || 0) + (req.user.codingProfiles?.manualStats?.mediumSolved || 0),
          hard: (req.user.codingProfiles?.leetcode?.hardSolved || 0) + (req.user.codingProfiles?.manualStats?.hardSolved || 0),
          total: codingStats.totalSolved,
        },
        dsaReadinessScore: performanceData.problemSolvingScore,
        placementReadinessScore: performanceData.placementReadinessScore,
      });
    }

    // 6. Pre-generate an Initial Mock Interview Session (Session 1) in database
    await InterviewHistory.deleteMany({ user: req.user.id, roleTitle, completed: false });
    const initialMockSession = await InterviewHistory.create({
      user: req.user.id,
      roleTitle,
      questions: interviewData.questions.map(q => ({
        questionText: q.questionText,
        type: q.type,
        difficulty: q.difficulty,
        hint: q.hint,
        expectedAnswer: q.expectedAnswer,
        userAnswer: '',
        score: 0,
        feedback: 'No answer submitted yet.',
      })),
      overallScore: 0,
      feedbackSummary: 'Interactive mock session created.',
      completed: false,
    });

    res.status(200).json({
      success: true,
      message: 'Resume analyzed successfully by all 10 AI Agents!',
      analysis: newAnalysis,
      skillGap: newSkillGap,
      recommendation: newRecommendation,
      roadmap: newRoadmap,
      practiceProgress: progress,
      mockInterviewSessionId: initialMockSession._id,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get dashboard metrics for user
 * @route   GET /api/analysis/dashboard
 * @access  Private
 */
exports.getDashboardData = async (req, res, next) => {
  try {
    // Find latest analysis
    const latestAnalysis = await ResumeAnalysis.findOne({ user: req.user.id }).sort({ createdAt: -1 });
    
    if (!latestAnalysis) {
      return res.status(200).json({
        success: true,
        hasData: false,
        message: 'No analysis records found. Please upload a resume and target a role.',
      });
    }

    const { roleTitle } = latestAnalysis;

    // Load dependent collections
    const [skillGap, recommendations, roadmap, practiceProgress, interviewHistory] = await Promise.all([
      SkillGap.findOne({ user: req.user.id, roleTitle }),
      Recommendation.findOne({ user: req.user.id, roleTitle }),
      Roadmap.findOne({ user: req.user.id, roleTitle }),
      PracticeProgress.findOne({ user: req.user.id }),
      InterviewHistory.find({ user: req.user.id, roleTitle, completed: true }).sort({ createdAt: -1 })
    ]);

    // Calculate dynamic scores for performance dashboard
    const resumeScore = latestAnalysis.resumeScore;
    const atsScore = latestAnalysis.atsScore;
    const skillScore = latestAnalysis.roleMatchPercent; // using role match percentage as proxy
    const problemSolvingScore = practiceProgress ? practiceProgress.dsaReadinessScore : 50;
    const learningProgress = roadmap ? roadmap.completionPercentage : 0;
    
    let interviewReadiness = 65;
    if (interviewHistory.length > 0) {
      const totalScore = interviewHistory.reduce((sum, item) => sum + item.overallScore, 0);
      interviewReadiness = Math.round(totalScore / interviewHistory.length);
    }

    // Overall readiness index
    const placementReadinessScore = practiceProgress ? practiceProgress.placementReadinessScore : Math.round(
      (resumeScore * 0.25) + (atsScore * 0.25) + (skillScore * 0.2) + (problemSolvingScore * 0.15) + (interviewReadiness * 0.15)
    );

    res.status(200).json({
      success: true,
      hasData: true,
      roleTitle,
      metrics: {
        resumeScore,
        atsScore,
        skillScore,
        problemSolvingScore,
        learningProgress,
        interviewReadiness,
        placementReadinessScore,
      },
      analysisId: latestAnalysis._id,
      analysis: latestAnalysis,
      skillGap,
      recommendations,
      roadmap,
      practiceProgress,
      interviewHistory: interviewHistory.slice(0, 5), // return last 5 mock sessions
    });
  } catch (error) {
    next(error);
  }
};
