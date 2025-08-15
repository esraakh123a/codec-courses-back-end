const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');
const auth = require('../middleware/auth');
// إنشاء كويز جديد
router.post('/', auth, quizController.createQuiz);

// جلب جميع الكويزات
router.get('/', auth, quizController.getAllQuizzes);

// router.get('/', quizController.getAllQuizzes); // باقي زي ما هو
// جلب كويز معين
router.get('/:id', auth, quizController.getQuizById);

// تحديث كويز
router.put('/:id', auth, quizController.updateQuiz);  

// حذف كويز
router.delete('/:id', auth, quizController.deleteQuiz);

// إضافة سؤال إلى كويز
router.post('/:id/questions', auth, quizController.addQuestionToQuiz);

// تحديث سؤال في كويز
router.put('/:id/questions/:questionIndex', auth, quizController.updateQuestionInQuiz);

// حذف سؤال من كويز
router.delete('/:id/questions/:questionIndex', auth, quizController.deleteQuestionFromQuiz);

module.exports = router;