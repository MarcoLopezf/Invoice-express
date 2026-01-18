import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { authMiddleware } from '../src/transport/middleware/authMiddleware';

describe('Auth Middleware', () => {
    let req: Partial<Request>;
    let res: Partial<Response>;
    let next: NextFunction;

    beforeEach(() => {
        req = {
            headers: {}
        };
        res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn()
        };
        next = vi.fn();
    });

    it('should call next if token is valid', () => {
        process.env.API_TOKEN = 'TEST_TOKEN';
        req.headers = { authorization: 'Bearer TEST_TOKEN' };
        authMiddleware(req as Request, res as Response, next);
        expect(next).toHaveBeenCalled();
    });

    it('should return 401 if header is missing', () => {
        authMiddleware(req as Request, res as Response, next);
        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ error: 'Unauthorized' });
        expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 if token is invalid', () => {
        req.headers = { authorization: 'Bearer WRONG_TOKEN' };
        authMiddleware(req as Request, res as Response, next);
        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ error: 'Unauthorized' });
        expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 if format is invalid', () => {
        req.headers = { authorization: 'Basic SUPER_SECRET_TOKEN_123' };
        authMiddleware(req as Request, res as Response, next);
        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ error: 'Unauthorized' });
        expect(next).not.toHaveBeenCalled();
    });
});
