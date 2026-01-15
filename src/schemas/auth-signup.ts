import z from "zod";

export const authSignupSchema = z.object({
    name: z.string({ error: 'O nome é obrigatório' }),
    email: z.email({ error: 'O e-mail é obrigatório e/ou inváido' })
});