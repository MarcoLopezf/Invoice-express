import { Request, Response, NextFunction } from 'express';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
    }

    const token = authHeader.split(' ')[1];
    const apiToken = process.env.API_TOKEN;

    if (!apiToken) {
        console.error('API_TOKEN is not defined');
        res.status(500).json({ error: 'Internal Server Error' });
        return;
    }

    if (token !== apiToken) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
    }

    next();
};
