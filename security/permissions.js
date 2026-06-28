const ROLE_PERMISSIONS = {
  employee: [
    'file:create',
    'file:read',
    'file:update',
    'file:delete',
  ],
  manager: [
    'file:create',
    'file:read',
    'file:update',
    'file:delete',
    'file:read:department',
    'file:update:department',
  ],
  admin: [
    'file:create',
    'file:read:any',
    'file:update:any',
    'file:delete:any',
  ],
};

function hasPermission(role, permission) {
  const perms = ROLE_PERMISSIONS[role] || [];
  return perms.includes(permission);
}

function getPermissions(role) {
  return ROLE_PERMISSIONS[role] || [];
}

module.exports = { ROLE_PERMISSIONS, hasPermission, getPermissions };
