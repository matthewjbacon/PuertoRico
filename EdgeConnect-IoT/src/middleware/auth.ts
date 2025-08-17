import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '@/config';

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ success: false, error: 'UNAUTHORIZED', message: 'Missing token' });
    return;
  }

  const token = authHeader.substring(7);
  try {
    const payload = jwt.verify(token, config.get<string>('security.jwt.secret')) as any;
    (req as any).user = payload;
    next();
  } catch (error) {
    res.status(401).json({ success: false, error: 'INVALID_TOKEN', message: 'Token invalid' });
  }
}



