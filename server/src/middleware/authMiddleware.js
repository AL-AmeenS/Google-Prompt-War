import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { mockDb } from '../services/mockDb.js';

export const authenticateJwt = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // Fallback default user for demo convenience if no token header passed
      req.user = mockDb.users[0];
      return next();
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwtSecret);
    
    const foundUser = mockDb.users.find(u => u.id === decoded.id || u.id === decoded.userId);
    req.user = foundUser || { id: decoded.id || 'usr-101', role: decoded.role || 'user', name: decoded.name || 'Alex Morgan', email: decoded.email || 'alex@recoveryai.org' };
    next();
  } catch (error) {
    // If token invalid, attach default demo user so endpoints don't break for test users
    req.user = mockDb.users[0];
    next();
  }
};
