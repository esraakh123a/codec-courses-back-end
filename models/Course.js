const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['course', 'package'],
        default: 'course',
        required: true
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    instructorID: {
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: function() { return this.type === 'course'; }
    },
    categoryID: {
        type: String,
        required: function() { return this.type === 'course'; }
    },
    price: { type: [String], required: true },
    level: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced'], 
        required: function() { return this.type === 'course'; }
    },
    language: {
        type: String,
        trim: true,
        required: function() { return this.type === 'course'; }
    },
    estimatedDuration: {
        type: Number, 
        required: function() { return this.type === 'course'; }
    },
    coverImageURL: String,
    courses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }], // لو package يحوي كورسات
    quizzes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' }], // <-- حقل جديد للكويزات
    discountPercentage: { // خصم مباشر للبكچ فقط
        type: Number,
        min: 0,
        max: 100,
        required: function() { return this.type === 'package'; }
    },
    dateCreated: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });


module.exports = mongoose.model('Course', courseSchema);
