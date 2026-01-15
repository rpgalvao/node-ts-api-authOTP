import { NextFunction, Response } from 'express';
import jwt from 'jsonwebtoken';
import { ExtendedRequest } from '../types/extended-request';

export const createJWT = async (id: number) => {
    return jwt.sign({ id },
        process.env.JWT_SECRET as string
    );
}

export const verifyJWT = async (req: ExtendedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
    }

    const token = authHeader.split(' ')[1];

    jwt.verify(
        token,
        process.env.JWT_SECRET as string,
        (err, decoded: any) => {
            if (err) {
                res.status(401).json({ error: 'Não autorizado' });
                return;
            }

            req.userId = decoded.id;
            next();
        }
    );
}