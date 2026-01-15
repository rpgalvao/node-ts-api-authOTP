import { Response } from "express";
import { ExtendedRequest } from "../types/extended-request";
import { findUserById } from "../services/user";

export const testPrivate = async (req: ExtendedRequest, res: Response) => {
    if (!req.userId) {
        res.status(401).json({ error: 'Acesso negado' });
        return;
    }

    const user = await findUserById(req.userId);

    if (!user) {
        res.status(401).json({ error: 'Acesso negado' });
        return;
    }

    res.status(200).json({ user });
}