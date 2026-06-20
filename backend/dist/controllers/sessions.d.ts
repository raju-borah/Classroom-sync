import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
export declare const createSession: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getSessions: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getSessionById: (req: AuthRequest, res: Response) => Promise<void>;
export declare const joinSession: (req: AuthRequest, res: Response) => Promise<void>;
export declare const endSession: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=sessions.d.ts.map