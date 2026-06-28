const { hasPermission } = require('../security/permissions');

function authorize(permission) {
  return (req, res, next) => {
    const { role } = req.user;

    if (!hasPermission(role, permission)) {
      return res.status(403).json({
        error: `Forbidden. Your role '${role}' does not have permission: '${permission}'.`,
      });
    }

    next();
  };
}

module.exports = authorize;
