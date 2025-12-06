// backend/src/controllers/questionController.js
const Question = require('Backend\src\models\Question.js');
const User = require('Backend\src\models\User.js');

// POST /api/questions  (private)
const createQuestion = async (req, res) => {
  try {
    const { title, body, tags, isAnonymous } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const formattedTags =
      Array.isArray(tags)
        ? tags
        : typeof tags === 'string' && tags.length > 0
        ? tags.split(',').map((t) => t.trim().toLowerCase())
        : [];

    const question = await Question.create({
      title,
      body: body || '',
      tags: formattedTags,
      author: req.user._id,
      isAnonymous: !!isAnonymous,
    });

    await User.findByIdAndUpdate(req.user._id, {
      $inc: { 'stats.questionsCount': 1 },
    });

    return res.status(201).json(question);
  } catch (error) {
    console.error('Create question error:', error.message);
    return res
      .status(500)
      .json({ message: 'Server error creating question' });
  }
};

// GET /api/questions  (public, ?search=&tag=)
const getQuestions = async (req, res) => {
  try {
    const { search, tag } = req.query;
    const filter = {};

    if (search) {
      filter.$text = { $search: search };
    }

    if (tag) {
      filter.tags = tag.toLowerCase();
    }

    const questions = await Question.find(filter)
      .populate('author', 'username avatarUrl')
      .sort({ createdAt: -1 });

    return res.json(questions);
  } catch (error) {
    console.error('Get questions error:', error.message);
    return res
      .status(500)
      .json({ message: 'Server error fetching questions' });
  }
};

// GET /api/questions/:id  (public)
const getQuestionById = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id).populate(
      'author',
      'username avatarUrl'
    );

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    return res.json(question);
  } catch (error) {
    console.error('Get question by id error:', error.message);
    return res
      .status(500)
      .json({ message: 'Server error fetching question' });
  }
};

module.exports = {
  createQuestion,
  getQuestions,
  getQuestionById,
};
