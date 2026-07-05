const InterviewHistory = require('../models/InterviewHistory');
const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;
if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

// Helper to query Gemini for answer grading
const gradeAnswerAI = async (questionText, expectedAnswer, userAnswer) => {
  if (!genAI || !process.env.GEMINI_API_KEY) {
    throw new Error('API key missing');
  }

  const systemInstruction = `You are an expert technical interviewer and HR analyst.
Evaluate the candidate's answer for the following question. Compare it against the expected ideal response.
Provide a score between 1 and 10, and constructive feedback pointing out gaps, correctness, and suggestions for improvement.
You must return a JSON object with the following fields:
{
  "score": number (1 to 10),
  "feedback": "string (clear feedback with tips)"
}
Do not include markdown code block formatting.`;

  const userPrompt = `Question: ${questionText}\nExpected Answer: ${expectedAnswer}\nCandidate's Answer: ${userAnswer}`;

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: systemInstruction,
    });

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.3,
      },
    });

    const text = result.response.text();
    return JSON.parse(text);
  } catch (error) {
    console.error('Failed to grade answer with AI:', error.message);
    throw error;
  }
};

// Heuristic mock grading fallback
const gradeAnswerMock = (questionText, expectedAnswer, userAnswer) => {
  if (!userAnswer || userAnswer.trim().length < 10) {
    return {
      score: 3,
      feedback: 'The answer is too brief or empty. Please elaborate by explaining core definitions and real-world examples.'
    };
  }

  const len = userAnswer.trim().length;
  let score = 5;
  let feedback = '';

  if (len > 80) {
    score = 8;
    feedback = 'Good detail. You correctly addressed the core mechanism and structured your thoughts well. To get a perfect score, mention runtime complexities or trade-offs.';
  } else if (len > 35) {
    score = 6;
    feedback = 'Moderate attempt. You defined the term but missed outlining the underlying architecture or practical applications. Provide concrete code snippets or situations in your answer.';
  } else {
    score = 4;
    feedback = 'Slightly incomplete. Your answer touches the topic superficially. Clarify how it differs from competing structures and double-check your definitions.';
  }

  return { score, feedback };
};

/**
 * @desc    Get details of the active/latest mock interview session
 * @route   GET /api/interview/session
 * @access  Private
 */
exports.getInterviewSession = async (req, res, next) => {
  try {
    const { roleTitle } = req.query;

    let query = { user: req.user.id, completed: false };
    if (roleTitle) {
      query.roleTitle = roleTitle;
    }

    const session = await InterviewHistory.findOne(query).sort({ createdAt: -1 });

    if (!session) {
      return res.status(200).json({
        success: true,
        session: null,
        message: 'No active session found. Trigger analysis to generate standard questions.',
      });
    }

    res.status(200).json({
      success: true,
      session,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit answer to a mock question and get graded feedback
 * @route   POST /api/interview/answer
 * @access  Private
 */
exports.submitAnswer = async (req, res, next) => {
  try {
    const { sessionId, questionId, userAnswer } = req.body;

    if (!sessionId || !questionId || userAnswer === undefined) {
      return res.status(400).json({ success: false, message: 'Please provide sessionId, questionId, and userAnswer' });
    }

    const session = await InterviewHistory.findById(sessionId);
    if (!session) {
      return res.status(404).json({ success: false, message: 'Interview session not found' });
    }

    // Find the question inside the session array
    const question = session.questions.id(questionId);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found in this session' });
    }

    // Grade the answer
    let grade;
    try {
      grade = await gradeAnswerAI(question.questionText, question.expectedAnswer, userAnswer);
    } catch (err) {
      // Fallback
      grade = gradeAnswerMock(question.questionText, question.expectedAnswer, userAnswer);
    }

    // Update question state
    question.userAnswer = userAnswer;
    question.score = grade.score;
    question.feedback = grade.feedback;

    // Check if all questions are now answered
    const unanswered = session.questions.filter(q => q.userAnswer === '');
    const isCompleted = unanswered.length === 0;

    if (isCompleted) {
      session.completed = true;
      // Calculate overall average score scaled to 100
      const totalScore = session.questions.reduce((sum, q) => sum + q.score, 0);
      const avgScoreOutOf10 = totalScore / session.questions.length;
      session.overallScore = Math.round(avgScoreOutOf10 * 10); // scale to 0-100

      session.feedbackSummary = `Mock interview session completed. Overall score: ${session.overallScore}/100. Strengths: You demonstrated clean understanding of basic definitions. Areas to improve: Focus on system-level architecture and practical debugging strategies.`;
    }

    await session.save();

    res.status(200).json({
      success: true,
      gradedQuestion: question,
      isCompleted,
      sessionCompletedScore: session.overallScore,
      feedbackSummary: session.feedbackSummary,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's mock interview history (completed sessions)
 * @route   GET /api/interview/history
 * @access  Private
 */
exports.getInterviewHistory = async (req, res, next) => {
  try {
    const history = await InterviewHistory.find({ user: req.user.id, completed: true }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      history,
    });
  } catch (error) {
    next(error);
  }
};
