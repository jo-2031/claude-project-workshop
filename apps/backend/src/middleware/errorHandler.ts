import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  const msg = err.message;
  if (msg === 'Not found' || msg.endsWith('not found') || msg.endsWith('Not Found')) {
    res.status(404).json({ data: null, error: msg });
  } else if (msg === 'Forbidden' || msg.includes('Admin') || msg.includes('Only the owner')) {
    res.status(403).json({ data: null, error: msg });
  } else if (msg === 'Unauthorized') {
    res.status(401).json({ data: null, error: msg });
  } else if (msg.includes('already') || msg.includes('duplicate')) {
    res.status(409).json({ data: null, error: msg });
  } else {
    console.error(err);
    res.status(400).json({ data: null, error: msg });
  }
}
