const mongoose = require('mongoose');

const ResumeAnalysisSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      required: true,
    },
    roleTitle: {
      type: String,
      required: true,
    },
    resumeScore: {
      type: Number,
      required: true,
      default: 0,
    },
    atsScore: {
      type: Number,
      required: true,
      default: 0,
    },
    roleMatchPercent: {
      type: Number,
      required: true,
      default: 0,
    },
    extractedSections: {
      technicalSkills: [String],
      softSkills: [String],
      projects: [String],
      experience: [String],
      education: [String],
      certifications: [String],
      achievements: [String],
      tools: [String],
      languages: [String],
    },
    strengths: [String],
    weaknesses: [String],
    missingKeywords: [String],
    matchedKeywords: [String],
    keywordDensity: {
      type: Map,
      of: Number,
    },
    formattingIssues: [String],
    grammarIssues: [String],
    redundantContent: [String],
    unnecessarySections: [String],
    sectionSuggestions: {
      summary: String,
      experience: String,
      projects: String,
      skills: String,
      education: String,
    },
    rewriteSuggestions: [
      {
        section: String,
        before: String,
        after: String,
      }
    ],
    atsSuggestions: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model('ResumeAnalysis', ResumeAnalysisSchema);
