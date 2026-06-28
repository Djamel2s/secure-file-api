function canReadFile(user, file) {
  if (user.role === 'admin') return true;
  if (file.ownerId === user.id) return true;
  if (file.visibility === 'company') return true;
  if (file.visibility === 'department' && file.department === user.department) return true;
  if (user.role === 'manager' && file.department === user.department) return true;
  const share = (file.sharedWith || []).find((s) => s.userId === user.id);
  if (share && (share.access === 'read' || share.access === 'write')) return true;

  return false;
}

function canUpdateFile(user, file) {
  if (user.role === 'admin') return true;
  if (file.ownerId === user.id) return true;
  if (user.role === 'manager' && file.department === user.department) return true;

  const share = (file.sharedWith || []).find((s) => s.userId === user.id);
  if (share && share.access === 'write') return true;

  return false;
}

function canDeleteFile(user, file) {
  if (user.role === 'admin') return true;
  if (file.ownerId === user.id) return true;

  return false;
}

function loadFile(req, res, next) {
  const { files } = require('../data/store');
  const file = files.find((f) => f.id === req.params.id);
  if (!file) {
    return res.status(404).json({ error: 'File not found.' });
  }
  req.file = file;
  next();
}

function requireReadAccess(req, res, next) {
  if (!canReadFile(req.user, req.file)) {
    return res.status(403).json({ error: 'You do not have permission to read this file.' });
  }
  next();
}

function requireUpdateAccess(req, res, next) {
  if (!canUpdateFile(req.user, req.file)) {
    return res.status(403).json({ error: 'You do not have permission to update this file.' });
  }
  next();
}

function requireDeleteAccess(req, res, next) {
  if (!canDeleteFile(req.user, req.file)) {
    return res.status(403).json({ error: 'You do not have permission to delete this file.' });
  }
  next();
}

module.exports = {
  canReadFile,
  canUpdateFile,
  canDeleteFile,
  loadFile,
  requireReadAccess,
  requireUpdateAccess,
  requireDeleteAccess,
};
