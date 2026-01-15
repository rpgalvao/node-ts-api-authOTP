import { MailtrapClient } from "mailtrap";

const apiKey = process.env.MAILTRAP_TOKEN as string;
const isSandbox = process.env.MAILTRAP_USE_SANDBOX === "true";
const inboxId = isSandbox ? Number(process.env.MAILTRAP_INBOX_ID) : undefined;

export const sendEmail = async (to: string, subject: string, body: string) => {
    const client = new MailtrapClient({
        token: apiKey,
        sandbox: isSandbox,
        testInboxId: inboxId,
    });
    try {
        client
            .send({
                from: {
                    name: "@rpg Sistemas",
                    email: isSandbox ? "teste@rpg.com" : "no-reply@your-domain.com",
                },
                to: [{ email: to }],
                subject: isSandbox ? subject : subject,
                text: body,
            });
    } catch (error) {
        console.log(error);
        return false
    }
}