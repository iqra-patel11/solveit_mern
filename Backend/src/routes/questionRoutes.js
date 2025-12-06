// backend/src/routes/questionRoutes.js
const express = require('express');
const {
  createQuestion,
  getQuestions,
  getQuestionById,
} = require('../controllers/questionController');
const authRequired = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getQuestions);
router.get('/:id', getQuestionById);
router.post('/', authRequired, createQuestion);

module.exports = router;
