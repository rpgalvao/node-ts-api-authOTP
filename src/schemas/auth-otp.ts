import z from "zod";

export const otpSchema = z.object({
    id: z.string({ error: 'Usuário não identificado' }),
    code: z.string({ error: 'Código inválido' }).length(6, 'Código precisa de no mínimo 6 caracteres')
});