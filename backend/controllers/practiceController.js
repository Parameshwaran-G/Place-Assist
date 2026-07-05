const PracticeProgress = require('../models/PracticeProgress');
const User = require('../models/User');

/**
 * @desc    Get user's coding stats and readiness index
 * @route   GET /api/practice/stats
 * @access  Private
 */
exports.getPracticeStats = async (req, res, next) => {
  try {
    let stats = await PracticeProgress.findOne({ user: req.user.id });

    if (!stats) {
      // Create empty record if it doesn't exist
      stats = await PracticeProgress.create({
        user: req.user.id,
      });
    }

    res.status(200).json({
      success: true,
      codingProfiles: req.user.codingProfiles,
      practiceProgress: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update and recalculate coding profile stats (manually or simulated platform fetch)
 * @route   POST /api/practice/sync
 * @access  Private
 */
exports.syncCodingProfiles = async (req, res, next) => {
  try {
    const { platform, username, manualStats } = req.body || {};
    const user = await User.findById(req.user.id);

    if (platform && username !== undefined) {
      if (user.codingProfiles[platform]) {
        user.codingProfiles[platform].username = username;
        
        // Simulating standard platform query fetches based on username length / randoms
        // In a production app, this would hit LeetCode API, GFG scraper, etc.
        if (username) {
          const mockSolvedCount = Math.max(30, Math.floor(Math.random() * 300) + 20);
          user.codingProfiles[platform].easySolved = Math.floor(mockSolvedCount * 0.4);
          user.codingProfiles[platform].mediumSolved = Math.floor(mockSolvedCount * 0.45);
          user.codingProfiles[platform].hardSolved = Math.floor(mockSolvedCount * 0.15);
          user.codingProfiles[platform].totalSolved = mockSolvedCount;

          if (platform === 'leetcode') {
            user.codingProfiles[platform].rating = Math.floor(Math.random() * 600) + 1400; // 1400 to 2000
            user.codingProfiles[platform].acceptanceRate = Math.floor(Math.random() * 20) + 40; // 40% to 60%
          } else if (platform === 'gfg') {
            user.codingProfiles[platform].codingScore = mockSolvedCount * 4;
          } else if (platform === 'codechef') {
            user.codingProfiles[platform].rating = Math.floor(Math.random() * 1000) + 1200; // 1200 to 2200
            user.codingProfiles[platform].stars = `${Math.floor(Math.random() * 4) + 1}★`;
          }
        } else {
          // Clear if empty username
          user.codingProfiles[platform].easySolved = 0;
          user.codingProfiles[platform].mediumSolved = 0;
          user.codingProfiles[platform].hardSolved = 0;
          user.codingProfiles[platform].totalSolved = 0;
        }
      }
    }

    if (manualStats) {
      user.codingProfiles.manualStats = {
        easySolved: Number(manualStats.easySolved) || 0,
        mediumSolved: Number(manualStats.mediumSolved) || 0,
        hardSolved: Number(manualStats.hardSolved) || 0,
        totalSolved: (Number(manualStats.easySolved) || 0) + (Number(manualStats.mediumSolved) || 0) + (Number(manualStats.hardSolved) || 0),
      };
    }

    await user.save();

    // Recalculate PracticeProgress totals
    let progress = await PracticeProgress.findOne({ user: req.user.id });
    if (!progress) {
      progress = new PracticeProgress({ user: req.user.id });
    }

    const leetcodeTotal = user.codingProfiles.leetcode?.totalSolved || 0;
    const gfgTotal = user.codingProfiles.gfg?.totalSolved || 0;
    const manualTotal = user.codingProfiles.manualStats?.totalSolved || 0;
    const grandTotal = leetcodeTotal + gfgTotal + manualTotal;

    progress.solvedCount = {
      easy: (user.codingProfiles.leetcode?.easySolved || 0) + (user.codingProfiles.gfg?.easySolved || 0) + (user.codingProfiles.manualStats?.easySolved || 0),
      medium: (user.codingProfiles.leetcode?.mediumSolved || 0) + (user.codingProfiles.gfg?.mediumSolved || 0) + (user.codingProfiles.manualStats?.mediumSolved || 0),
      hard: (user.codingProfiles.leetcode?.hardSolved || 0) + (user.codingProfiles.gfg?.hardSolved || 0) + (user.codingProfiles.manualStats?.hardSolved || 0),
      total: grandTotal,
    };

    // Calculate DSA score (max 100)
    // Formula: (Total Solved * 0.25) + (Medium/Hard ratio factor) capped at 100
    const solvedPoints = grandTotal * 0.2;
    const mediumHardCount = progress.solvedCount.medium + (progress.solvedCount.hard * 2);
    const depthBonus = mediumHardCount * 0.4;
    progress.dsaReadinessScore = Math.min(100, Math.max(30, Math.round(solvedPoints + depthBonus)));
    
    // Placement score takes DSA readiness and base metrics
    progress.placementReadinessScore = Math.min(100, Math.round(progress.dsaReadinessScore * 0.9 + 10));

    await progress.save();

    res.status(200).json({
      success: true,
      message: 'Coding profiles synchronized successfully',
      codingProfiles: user.codingProfiles,
      practiceProgress: progress,
    });
  } catch (error) {
    next(error);
  }
};
