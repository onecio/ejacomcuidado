import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export const authMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      res.status(401).json({ error: 'Token não fornecido' });
      return;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!);
    (req as any).user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Token inválido' });
  }
};

export const adminMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const isAdmin = (req as any).user?.isAdmin;
    
    if (!isAdmin) {
      res.status(403).json({ error: 'Acesso negado. Apenas administradores.' });
      return;
    }

    next();
  } catch (error) {
    res.status(403).json({ error: 'Acesso negado' });
  }
};
