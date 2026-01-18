import { Request, Response, NextFunction } from 'express';

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
    const timestamp = new Date().toISOString();
    const { method, url, headers } = req;

    console.log(`[${timestamp}] ${method} ${url} - Headers: ${JSON.stringify(headers)}`);

    next();
};
