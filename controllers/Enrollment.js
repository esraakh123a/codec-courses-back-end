// Create new enrollment
const Enrollment = require("../models/Enrollments");

// Create new enrollment
const createEnrollment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { courseId } = req.body;

    // Check if already enrolled
    const existing = await Enrollment.findOne({ userId, courseId });
    if (existing) {
      return res.status(400).json({ message: "Already enrolled in this course/package" });
    }

    // Create enrollment
    const enrollment = new Enrollment({ userId, courseId });
    await enrollment.save();

    res.status(201).json({
      message: "Enrollment created successfully",
      enrollment
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all enrollments for logged-in user
const getMyEnrollments = async (req, res) => {
  try {
    const userId = req.user.id;

    const enrollments = await Enrollment.find({ userId })
      .populate("courseId", "title description type") // added type to know if it's course or package
      .populate("userId", "name email");

    res.json(enrollments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update progress
const updateProgress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { courseId, progress } = req.body;

    const enrollment = await Enrollment.findOneAndUpdate(
      { userId, courseId },
      { progress },
      { new: true }
    );

    if (!enrollment) {
      return res.status(404).json({ message: "Enrollment not found" });
    }

    res.json({ message: "Progress updated", enrollment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createEnrollment, getMyEnrollments, updateProgress };