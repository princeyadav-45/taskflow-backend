const { validationResult } = require('express-validator');
const Task = require('../models/Task');

/* ── GET /api/v1/tasks  (own tasks; admin gets all) ── */
exports.getTasks = async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { userId: req.user._id };
    const tasks  = await Task.find(filter)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: tasks.length, data: tasks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ── GET /api/v1/tasks/:id ── */
exports.getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('userId', 'name email');
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    /* Non-admin can only see own tasks */
    if (req.user.role !== 'admin' && task.userId._id.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not your task.' });

    res.json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ── POST /api/v1/tasks ── */
exports.createTask = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(422).json({ success: false, errors: errors.array() });

  try {
    const task = await Task.create({ ...req.body, userId: req.user._id });
    res.status(201).json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ── PUT /api/v1/tasks/:id ── */
exports.updateTask = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(422).json({ success: false, errors: errors.array() });

  try {
    let task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    if (req.user.role !== 'admin' && task.userId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not your task.' });

    const allowed = ['name', 'priority', 'done'];
    allowed.forEach(f => { if (req.body[f] !== undefined) task[f] = req.body[f]; });
    await task.save();
    res.json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ── DELETE /api/v1/tasks/:id ── */
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    if (req.user.role !== 'admin' && task.userId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not your task.' });

    await task.deleteOne();
    res.json({ success: true, message: 'Task deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
