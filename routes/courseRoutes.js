const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const courseController = require('../controllers/courseController'); // استيراد متحكم الكورسات

// تعريف مسارات الكورسات
router.post('/create', auth, courseController.createCourse);       
router.get('/all', auth, courseController.getAllCourses);             // GET /api/courses -> لجلب كل الكورسات
router.get('/get/:id', auth, courseController.getCourseById);          // GET /api/courses/:id -> لجلب كورس واحد بالـ ID
router.put('/update/:id', auth, courseController.updateCourse);           // PUT /api/courses/:id -> لتحديث كورس بالـ ID
router.delete('/delete/:id', auth, courseController.deleteCourse);        // DELETE /api/courses/:id -> لحذف كورس بالـ ID

module.exports = router; 