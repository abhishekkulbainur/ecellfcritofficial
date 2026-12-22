export const ROLE_PERMISSIONS = {
  editor: [
    'overview:read',
    'content:read',
    'content:write',
    'media:upload',
  ],
  admin: [
    'overview:read',
    'content:read',
    'content:write',
    'media:upload',
    'settings:read',
    'settings:write',
    'submissions:read',
    'submissions:write',
    'submissions:export',
  ],
  super_admin: [
    'overview:read',
    'content:read',
    'content:write',
    'media:upload',
    'settings:read',
    'settings:write',
    'submissions:read',
    'submissions:write',
    'submissions:export',
    'users:read',
    'users:write',
    'audit:read',
  ],
};

export function getPermissionsForRole(role) {
  return ROLE_PERMISSIONS[role] || [];
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({ ok: false, error: 'Authentication required' });
    }
    if (!allowedRoles.includes(req.admin.role)) {
      return res.status(403).json({
        ok: false,
        error: 'You do not have permission to perform this action',
      });
    }
    return next();
  };
}

export function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({ ok: false, error: 'Authentication required' });
    }
    const perms = getPermissionsForRole(req.admin.role);
    if (!perms.includes(permission)) {
      return res.status(403).json({
        ok: false,
        error: `Missing required permission: ${permission}`,
      });
    }
    return next();
  };
}
