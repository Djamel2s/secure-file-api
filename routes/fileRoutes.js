const express = require('express');
const { files } = require('../data/store');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const {
  canReadFile,
  canUpdateFile,
  loadFile,
  requireReadAccess,
  requireUpdateAccess,
  requireDeleteAccess,
} = require('../middleware/fileAccess');

const router = express.Router();

router.use(authenticate);

function generateFileId() {
  return `file_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

const VALID_VISIBILITY = ['private', 'department', 'company'];

router.post('/', authorize('file:create'), (req, res, next) => {
  try {
    const { name, content, visibility, sharedWith } = req.body;

    if (!name || typeof name !== 'string') {
      return res.status(400).json({ error: 'File name is required and must be a string.' });
    }

    if (!VALID_VISIBILITY.includes(visibility)) {
      return res.status(400).json({
        error: `Visibility must be one of: ${VALID_VISIBILITY.join(', ')}.`,
      });
    }

    if (sharedWith !== undefined && !Array.isArray(sharedWith)) {
      return res.status(400).json({ error: 'sharedWith must be an array.' });
    }

    const now = new Date().toISOString();

    const newFile = {
      id: generateFileId(),
      name,
      content: content || '',
      ownerId: req.user.id,
      department: req.user.department,
      visibility,
      sharedWith: sharedWith || [],
      createdAt: now,
      updatedAt: now,
    };

    files.push(newFile);

    return res.status(201).json({ file: newFile });
  } catch (err) {
    next(err);
  }
});

router.get('/', (req, res, next) => {
  try {
    const visibleFiles = files.filter((file) => canReadFile(req.user, file));
    return res.status(200).json({ files: visibleFiles });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', loadFile, requireReadAccess, (req, res) => {
  return res.status(200).json({ file: req.file });
});

router.put(
  '/:id/content',
  loadFile,
  (req, res, next) => {
    const { role } = req.user;
    const permission = role === 'admin' ? 'file:update:any' : 'file:update';
    authorize(permission)(req, res, next);
  },
  requireUpdateAccess,
  (req, res, next) => {
    try {
      const { content } = req.body;

      if (content === undefined || typeof content !== 'string') {
        return res.status(400).json({ error: 'content is required and must be a string.' });
      }

      req.file.content = content;
      req.file.updatedAt = new Date().toISOString();

      return res.status(200).json({ file: req.file });
    } catch (err) {
      next(err);
    }
  }
);

router.delete(
  '/:id',
  loadFile,
  (req, res, next) => {
    const { role } = req.user;
    const permission = role === 'admin' ? 'file:delete:any' : 'file:delete';
    authorize(permission)(req, res, next);
  },
  requireDeleteAccess,
  (req, res) => {
    const index = files.findIndex((f) => f.id === req.file.id);
    files.splice(index, 1);
    return res.status(200).json({ message: 'File deleted successfully.' });
  }
);

module.exports = router;
