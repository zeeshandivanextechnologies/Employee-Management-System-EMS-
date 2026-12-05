import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { authenticate, AuthRequest } from '../middleware/auth';
import { isRoleActive } from './super-admin-roles.routes';
import { isEmployeeAccessEnabled } from './employees.routes';

const router = Router();

const demoUsers: Array<{
  userId: string;
  employeeId: string;
  fullName: string;
  email: string;
  password: string;
  role: string;
  mobile?: string;
  department?: string;
  designation?: string;
  avatarUrl?: string;
}> = [
  { userId: 'usr-1001', employeeId: 'EMP-1001', fullName: 'Super Admin', email: 'admin@company.com', password: 'password123', role: 'super_admin' },
  { userId: 'usr-1002', employeeId: 'EMP-1002', fullName: 'HR Admin', email: 'hr@company.com', password: 'password123', role: 'hr_admin' },
  { userId: 'usr-1003', employeeId: 'EMP-1003', fullName: 'Project Manager', email: 'manager@company.com', password: 'password123', role: 'manager' },
  { userId: 'usr-1004', employeeId: 'EMP-1004', fullName: 'Accounts Manager', email: 'finance@company.com', password: 'password123', role: 'accounts_manager' },
  { userId: 'usr-1042', employeeId: 'EMP-1042', fullName: 'Arjun Mehta', email: 'arjun.mehta@company.com', password: 'password123', role: 'employee' },
];

router.post('/login', (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  const matched = demoUsers.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
  );

  if (!matched) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  if (!isRoleActive(matched.role)) {
    res.status(403).json({ error: 'Login disabled: your role is currently inactive. Contact Super Admin.' });
    return;
  }

  if (!isEmployeeAccessEnabled(matched.email)) {
    res.status(403).json({ error: 'Login disabled: your account access has been revoked by Super Admin.' });
    return;
  }

  const payload = {
    userId: matched.userId,
    employeeId: matched.employeeId,
    fullName: matched.fullName,
    email: matched.email,
    role: matched.role,
  };

  const token = jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });

  res.json({ token, user: payload });
});

router.post('/logout', authenticate, (_req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

router.get('/me', authenticate, (req: AuthRequest, res) => {
  const user = demoUsers.find((u) => u.userId === req.user?.userId);
  if (!user) {
    res.json({ user: req.user });
    return;
  }
  res.json({
    user: {
      userId: user.userId,
      employeeId: user.employeeId,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      mobile: user.mobile || '',
      department: user.department || '',
      designation: user.designation || '',
      avatarUrl: user.avatarUrl || '',
    },
  });
});

router.put('/profile', authenticate, (req: AuthRequest, res) => {
  const { fullName, email, mobile, department, designation, avatarUrl } = req.body as {
    fullName?: string;
    email?: string;
    mobile?: string;
    department?: string;
    designation?: string;
    avatarUrl?: string;
  };
  if (!fullName || !email) {
    res.status(400).json({ error: 'Full name and email are required' });
    return;
  }
  const user = demoUsers.find((u) => u.userId === req.user?.userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  user.fullName = fullName.trim();
  user.email = email.trim();
  if (typeof mobile === 'string') user.mobile = mobile;
  if (typeof department === 'string') user.department = department;
  if (typeof designation === 'string') user.designation = designation;
  if (typeof avatarUrl === 'string') user.avatarUrl = avatarUrl;
  res.json({
    message: 'Profile updated successfully',
    user: {
      userId: user.userId,
      employeeId: user.employeeId,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    },
  });
});

router.post('/change-password', authenticate, (req: AuthRequest, res) => {
  const { currentPassword, newPassword } = req.body as {
    currentPassword?: string;
    newPassword?: string;
  };
  if (!currentPassword || !newPassword) {
    res.status(400).json({ error: 'Current password and new password are required' });
    return;
  }

  const user = demoUsers.find((u) => u.userId === req.user?.userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  if (user.password !== currentPassword) {
    res.status(400).json({ error: 'Current password is incorrect' });
    return;
  }

  user.password = newPassword;
  res.json({ message: 'Password updated successfully' });
});

export default router;
