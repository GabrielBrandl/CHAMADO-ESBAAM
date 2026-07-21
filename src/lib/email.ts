import nodemailer from "nodemailer";

type MailPayload = {
  to: string;
  subject: string;
  html: string;
};

function getTransporter() {
  const host = process.env.SMTP_HOST;
  if (!host) return null;

  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: process.env.SMTP_USER
      ? {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        }
      : undefined,
  });
}

export async function sendMail(payload: MailPayload): Promise<boolean> {
  const from = process.env.SMTP_FROM || "UNIESBAM HelpDesk <noreply@esbaam.edu.br>";
  const transporter = getTransporter();

  if (!transporter) {
    if (process.env.NODE_ENV === "development") {
      console.log("[email:dev]", payload.subject, "→", payload.to);
    }
    return false;
  }

  try {
    await transporter.sendMail({
      from,
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
    });
    return true;
  } catch (err) {
    console.error("[email:error]", err);
    return false;
  }
}

export function emailChamadoAberto(opts: {
  to: string;
  nome: string;
  protocolo: string;
  titulo: string;
}) {
  return sendMail({
    to: opts.to,
    subject: `[UNIESBAM HelpDesk] Chamado ${opts.protocolo} aberto`,
    html: `
      <div style="font-family:Segoe UI,Arial,sans-serif;max-width:560px">
        <div style="background:#2ea44f;color:#fff;padding:16px 20px;border-radius:8px 8px 0 0">
          <strong>UNIESBAM HelpDesk</strong>
        </div>
        <div style="border:1px solid #e2e8f0;padding:20px;border-radius:0 0 8px 8px">
          <p>Olá, <strong>${opts.nome}</strong>!</p>
          <p>Seu chamado foi registrado com sucesso.</p>
          <p><strong>Protocolo:</strong> ${opts.protocolo}<br/>
          <strong>Título:</strong> ${opts.titulo}</p>
          <p style="color:#64748b;font-size:13px">Acompanhe o status pelo sistema ou pelo protocolo.</p>
        </div>
      </div>
    `,
  });
}

export function emailStatusAlterado(opts: {
  to: string;
  nome: string;
  protocolo: string;
  statusLabel: string;
}) {
  return sendMail({
    to: opts.to,
    subject: `[UNIESBAM HelpDesk] ${opts.protocolo} — ${opts.statusLabel}`,
    html: `
      <div style="font-family:Segoe UI,Arial,sans-serif;max-width:560px">
        <div style="background:#2ea44f;color:#fff;padding:16px 20px">
          <strong>UNIESBAM HelpDesk</strong>
        </div>
        <div style="border:1px solid #e2e8f0;padding:20px">
          <p>Olá, <strong>${opts.nome}</strong>!</p>
          <p>O status do chamado <strong>${opts.protocolo}</strong> foi atualizado para:</p>
          <p style="font-size:18px;color:#2e7d32"><strong>${opts.statusLabel}</strong></p>
        </div>
      </div>
    `,
  });
}
