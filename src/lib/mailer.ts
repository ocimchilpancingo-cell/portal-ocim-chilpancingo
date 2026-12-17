import { Resend } from 'resend';
export async function sendInstitutionalEmail(params: { to: string; subject: string; html: string; replyTo?: string; }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { simulated: true };
  const resend = new Resend(apiKey);
  const from = process.env.EMAIL_FROM || 'Portal OCIM Chilpancingo <onboarding@resend.dev>';
  const { error } = await resend.emails.send({ from, to: params.to, subject: params.subject, html: params.html, replyTo: params.replyTo });
  if (error) throw new Error('Error enviando correo: ' + error.message);
  return { sent: true };
}