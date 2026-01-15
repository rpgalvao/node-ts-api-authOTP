import z, { email } from 'zod';

export const authSigninSchema = z.object({
    email: z.email('E-mail informado não é um endereço de e-mail válido')
});