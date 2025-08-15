const express = require('express');
const router = express.Router();
const {createLesson,getAllLessons,getLessonsByCourse,getLessonById,updateLesson,deleteLesson} = require('../controllers/lessonController');
const auth = require('../middleware/auth');
// إنشاء درس جديد
router.post('/', auth, createLesson);

// جلب كل الدروس
router.get('/', auth, getAllLessons);

// جلب كل دروس كورس معين
router.get('/course/:courseId', auth, getLessonsByCourse);

// جلب درس واحد بالـ ID
router.get('/:id', auth, getLessonById);

// تحديث درس بالـ ID
router.put('/:id', auth, updateLesson);

// حذف درس بالـ ID
router.delete('/:id', auth, deleteLesson);

module.exports = router;
