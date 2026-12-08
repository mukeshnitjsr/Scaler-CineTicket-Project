// run after verifyToken
const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!allowedRoles.includes(req.userRole)) {
    return res.status(403).json({ success: false, message: "You do not have permission to perform this action." });
  }
  next();
};

module.exports = requireRole;
