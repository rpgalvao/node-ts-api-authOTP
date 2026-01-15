import { RequestHandler } from "express";
import { authSigninSchema } from "../schemas/auth-signin";
import { createUser, findUserByEmail } from "../services/user";
import { generateUserOTP, validateUserOTP } from "../services/otp";
import { sendEmail } from "../libs/mailtrap";
import { authSignupSchema } from "../schemas/auth-signup";
import { otpSchema } from "../schemas/auth-otp";
import { createJWT } from "../libs/jwt";

export const signIn: RequestHandler = async (req, res) => {
    // VALIDAR OS DADOS RECEBIDOS (USANDO O ZOD)
    const data = authSigninSchema.safeParse(req.body);
    if (!data.success) {
        res.status(400).json({ error: data.error.flatten().fieldErrors });
        return;
    }

    // VERIFICAR SE O USUÁRIO EXISTE (BASEADO NO EMAIL)
    const user = await findUserByEmail(data.data.email);
    if (!user) {
        res.status(404).json({ error: 'Usuário não encontrado' });
        return;
    }

    // GERAR UM CÓDIGO OTP PARA ESSE USUÁRIO (USANDO UM SERVICE E SALVANDO NO BANCO)
    const otpCode = await generateUserOTP(user.id);
    if (!otpCode) {
        res.status(500).json({ error: 'Erro ao gerar código de login' });
    }

    // ENVIAR UM EMAIL COM O CODIGO PARA O USUÁRIO
    await sendEmail(
        user.email,
        'Seu código de acesso é: ' + otpCode.code,
        'Para fazer o seu login, digite o código: ' + otpCode.code
    );

    // RETORNAR O ID DO CODIGO GERADO
    res.status(200).json({ id: otpCode.id });
}

export const signUp: RequestHandler = async (req, res) => {
    // VALIDAR OS DADOS RECEBIDOS
    const data = authSignupSchema.safeParse(req.body);
    if (!data.success) {
        res.status(400).json({ error: data.error.flatten().fieldErrors });
        return;
    }

    // VERIFICAR SE O EMAIL JÁ ESTÁ CADASTRADO
    const verifyEmail = await findUserByEmail(data.data.email);
    if (verifyEmail) {
        res.status(400).json({ error: 'O e-mail informado já está em uso' });
        return;
    }

    // CRIAR O USUÁRIO
    const user = await createUser(data.data.name, data.data.email);
    if (!user) {
        res.status(500).json({ error: 'Erro ao cadastrar o usuário' });
        return;
    }

    // RETORNAR O USUÁRIO CADASTRADO
    res.status(201).json({ user });
}

export const useOTP: RequestHandler = async (req, res) => {
    // VALIDAR OS DADOS RECEBIDOS (CODIGO E ID)
    const data = otpSchema.safeParse(req.body);
    if (!data.success) {
        res.status(400).json({ error: data.error.flatten().fieldErrors });
        return;
    }

    // VALIDAR O OTP
    const user = await validateUserOTP(data.data.id, data.data.code);
    if (!user) {
        res.status(401).json({ error: 'Código inválido ou expirado' });
        return;
    }

    // CRIA O JWT
    const token = await createJWT(user.id);

    // RETORNA O JWT
    res.status(200).json({ token, user });
}