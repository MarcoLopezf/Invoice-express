import { Request, Response, NextFunction } from 'express';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
    }

    const token = authHeader.split(' ')[1];

    if (token !== 'SUPER_SECRET_TOKEN_123') {
        res.status(401).json({ error: 'Unauthorized' });
        return;
    }

    next();
};
