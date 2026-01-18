import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { requestLogger } from '../src/transport/middleware/requestLogger';

describe('Request Logger Middleware', () => {
    let req: Partial<Request>;
    let res: Partial<Response>;
    let next: NextFunction;

    beforeEach(() => {
        req = {
            method: 'GET',
            url: '/api/test',
            headers: {
                'content-type': 'application/json',
                'user-agent': 'vitest'
            }
        };
        res = {};
        next = vi.fn();
        vi.spyOn(console, 'log').mockImplementation(() => { });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should log request details including headers', () => {
        requestLogger(req as Request, res as Response, next);

        expect(console.log).toHaveBeenCalledTimes(1);
        const logCall = (console.log as any).mock.calls[0][0];

        expect(logCall).toContain('GET');
        expect(logCall).toContain('/api/test');
        expect(logCall).toContain('content-type');
        expect(logCall).toContain('user-agent');
        expect(next).toHaveBeenCalled();
    });
});
