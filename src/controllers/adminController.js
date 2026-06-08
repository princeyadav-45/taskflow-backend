const User = require('../models/User');
const Task = require('../models/Task');

/* ── GET /api/v1/admin/users ── */
exports.listUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ── PATCH /api/v1/admin/users/:id/role ── */
exports.setRole = async (req, res) => {
  const { role } = req.body;
  if (!['user', 'admin'].includes(role))
    return res.status(422).json({ success: false, message: 'Role must be "user" or "admin".' });

  try {
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, data: { id: user._id, name: user.name, role: user.role } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ── DELETE /api/v1/admin/users/:id ── */
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    await Task.deleteMany({ userId: req.params.id });
    res.json({ success: true, message: 'User and their tasks deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
