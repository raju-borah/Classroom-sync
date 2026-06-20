import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
export declare const createPoll: (req: AuthRequest, res: Response) => Promise<void>;
export declare const votePoll: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getSessionPolls: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=polls.d.ts.map