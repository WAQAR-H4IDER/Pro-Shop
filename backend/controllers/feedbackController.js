import asyncHandler from '../middleware/asyncHandler.js';
import Feedback from '../models/feedbackModel.js';

const countWords = (text) => {
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
};

const submitFeedback = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    res.status(400);
    throw new Error('All fields are required');
  }

  if (name.length < 2 || name.length > 50) {
    res.status(400);
    throw new Error('Name must be between 2 and 50 characters');
  }

  if (countWords(message) > 250) {
    res.status(400);
    throw new Error('Message cannot exceed 250 words');
  }

  if (message.length > 1500) {
    res.status(400);
    throw new Error('Message is too long');
  }

  const feedback = await Feedback.create({
    name,
    email,
    subject,
    message,
    user: req.user ? req.user._id : null,
  });

  res.status(201).json({ message: 'Feedback submitted successfully', feedback });
});

const getFeedbacks = asyncHandler(async (req, res) => {
  const feedbacks = await Feedback.find({})
    .populate('user', 'name email')
    .sort({ createdAt: -1 });
  res.json(feedbacks);
});

const updateFeedbackStatus = asyncHandler(async (req, res) => {
  const feedback = await Feedback.findById(req.params.id);
  if (feedback) {
    feedback.status = req.body.status || feedback.status;
    const updated = await feedback.save();
    res.json(updated);
  } else {
    res.status(404);
    throw new Error('Feedback not found');
  }
});

const deleteFeedback = asyncHandler(async (req, res) => {
  const feedback = await Feedback.findById(req.params.id);
  if (feedback) {
    await Feedback.deleteOne({ _id: feedback._id });
    res.json({ message: 'Feedback removed' });
  } else {
    res.status(404);
    throw new Error('Feedback not found');
  }
});

export { submitFeedback, getFeedbacks, updateFeedbackStatus, deleteFeedback };
