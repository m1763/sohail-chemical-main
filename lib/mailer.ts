/**
 * Transactional email for the quotation workflow.
 *
 * There is deliberately no pricing, currency or totals in any template — the
 * site is a catalogue and quotation portal, and prices are discussed directly
 * with the customer.
 *
 * Required environment variables (see .env.example):
 *   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS
 *   MAIL_FROM        — address the site sends from
 *   QUOTE_INBOX      — where new quote requests are delivered (defaults to the
 *                      company email from the profile)
 * When SMTP is not configured the send is skipped and logged; the request is
 * still stored and visible in the admin panel.
 */
import { createTransport, type Transporter } from "nodemailer";
import { COMPANY } from "./company";

const NAVY = "#1C3A72";
const BLUE = "#2881D3";
const CHARCOAL = "#1B2231";
const MUTED = "#59616F";
const BORDER = "#DCE3EC";
const WASH = "#F1F4F9";

export type MailQuoteItem = {
  name: string;
  category?: string | null;
  model?: string | null;
  qty: number;
  packSize?: string | null;
  grade?: string | null;
  notes?: string | null;
};

export type MailQuote = {
  id: string;
  reference: string;
  name: string;
  company?: string | null;
  email: string;
  phone: string;
  city?: string | null;
  address?: string | null;
  preferredContact: string;
  message?: string | null;
  items: MailQuoteItem[];
};

function smtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS,
  );
}

let cached: Transporter | null = null;
function getTransporter() {
  if (cached) return cached;
  const port = Number(process.env.SMTP_PORT) || 587;
  cached = createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return cached;
}

const FROM = () =>
  process.env.MAIL_FROM || `"${COMPANY.name}" <${process.env.SMTP_USER}>`;

const INBOX = () => process.env.QUOTE_INBOX || COMPANY.email;

function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function shell(title: string, intro: string, body: string) {
  return `
<!doctype html>
<html><body style="margin:0;padding:0;background:${WASH};">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:${WASH};padding:28px 12px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#ffffff;border:1px solid ${BORDER};border-radius:10px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;">

        <tr><td style="background:${NAVY};padding:26px 30px;">
          <div style="font-size:18px;font-weight:700;color:#ffffff;letter-spacing:-0.3px;">${esc(COMPANY.name)}</div>
          <div style="font-size:12px;color:#9FC2E8;margin-top:5px;">${esc(COMPANY.tagline)}</div>
        </td></tr>

        <tr><td style="height:3px;background:${BLUE};"></td></tr>

        <tr><td style="padding:30px;">
          <h1 style="margin:0 0 10px;font-size:19px;color:${NAVY};font-weight:700;">${esc(title)}</h1>
          <p style="margin:0 0 22px;font-size:14px;line-height:1.65;color:${MUTED};">${intro}</p>
          ${body}
        </td></tr>

        <tr><td style="background:${WASH};border-top:1px solid ${BORDER};padding:22px 30px;font-size:12px;line-height:1.7;color:${MUTED};">
          <div style="color:${CHARCOAL};font-weight:700;margin-bottom:6px;">${esc(COMPANY.name)}</div>
          ${esc(COMPANY.address.full)}<br/>
          ${COMPANY.phones.map((p) => esc(p.display)).join(" &nbsp;|&nbsp; ")}<br/>
          <a href="mailto:${esc(COMPANY.email)}" style="color:${BLUE};text-decoration:none;">${esc(COMPANY.email)}</a>
          &nbsp;·&nbsp;
          <a href="${esc(COMPANY.websiteUrl)}" style="color:${BLUE};text-decoration:none;">${esc(COMPANY.website)}</a>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body></html>`;
}

function itemsTable(items: MailQuoteItem[]) {
  if (!items.length) return "";
  const rows = items
    .map((i) => {
      const meta = [
        i.model ? `Model: ${esc(i.model)}` : "",
        i.category ? `Category: ${esc(i.category)}` : "",
        i.packSize ? `Pack size: ${esc(i.packSize)}` : "",
        i.grade ? `Grade: ${esc(i.grade)}` : "",
        i.notes ? `Notes: ${esc(i.notes)}` : "",
      ]
        .filter(Boolean)
        .join(" &nbsp;·&nbsp; ");
      return `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid ${BORDER};font-size:14px;color:${CHARCOAL};">
          <strong>${esc(i.name)}</strong>
          ${meta ? `<div style="font-size:12px;color:${MUTED};margin-top:4px;">${meta}</div>` : ""}
        </td>
        <td style="padding:12px 0;border-bottom:1px solid ${BORDER};font-size:14px;color:${NAVY};text-align:right;white-space:nowrap;font-weight:700;">
          ${esc(i.qty)}
        </td>
      </tr>`;
    })
    .join("");

  return `
  <table width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;">
    <thead><tr style="border-bottom:2px solid ${NAVY};">
      <th style="text-align:left;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:${NAVY};padding-bottom:8px;">Product</th>
      <th style="text-align:right;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:${NAVY};padding-bottom:8px;">Qty</th>
    </tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function detailRows(pairs: [string, string | null | undefined][]) {
  const rows = pairs
    .filter(([, v]) => v && String(v).trim())
    .map(
      ([label, value]) => `
      <tr>
        <td style="padding:7px 14px 7px 0;font-size:12px;color:${MUTED};white-space:nowrap;vertical-align:top;">${esc(label)}</td>
        <td style="padding:7px 0;font-size:14px;color:${CHARCOAL};">${esc(value)}</td>
      </tr>`,
    )
    .join("");
  return `<table width="100%" cellpadding="0" cellspacing="0" style="background:${WASH};border:1px solid ${BORDER};border-radius:8px;padding:14px 18px;margin-bottom:22px;">${rows}</table>`;
}

async function send(options: {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}) {
  if (!smtpConfigured()) {
    console.warn(
      `[mailer] SMTP is not configured — skipped "${options.subject}" to ${options.to}. ` +
        `Set SMTP_HOST, SMTP_USER and SMTP_PASS to enable email.`,
    );
    return false;
  }
  try {
    await getTransporter().sendMail({
      from: FROM(),
      to: options.to,
      subject: options.subject,
      html: options.html,
      replyTo: options.replyTo,
    });
    return true;
  } catch (e) {
    console.error("[mailer] send failed:", e instanceof Error ? e.message : e);
    return false;
  }
}

/**
 * Notifies staff of a new quote request and acknowledges it to the customer.
 * Never throws — the caller has already stored the request.
 */
export async function sendQuoteEmails(quote: MailQuote) {
  const details = detailRows([
    ["Reference", quote.reference],
    ["Name", quote.name],
    ["Company", quote.company],
    ["Email", quote.email],
    ["Phone", quote.phone],
    ["City", quote.city],
    ["Address", quote.address],
    ["Preferred contact", quote.preferredContact],
  ]);

  const messageBlock = quote.message
    ? `<div style="font-size:12px;letter-spacing:1.2px;text-transform:uppercase;color:${NAVY};font-weight:700;margin-bottom:8px;">Additional specifications</div>
       <div style="font-size:14px;line-height:1.7;color:${CHARCOAL};white-space:pre-wrap;border-left:3px solid ${BLUE};padding-left:14px;">${esc(quote.message)}</div>`
    : "";

  const staffHtml = shell(
    `New quote request — ${quote.reference}`,
    `A new quotation request has been submitted from the website.`,
    details + itemsTable(quote.items) + messageBlock,
  );

  const staffSent = await send({
    to: INBOX(),
    subject: `New Quote Request ${quote.reference} — ${quote.name}${quote.company ? ` (${quote.company})` : ""}`,
    html: staffHtml,
    replyTo: quote.email,
  });

  const customerHtml = shell(
    "We've received your quote request",
    `Thank you for contacting ${esc(COMPANY.name)}. Our team will review your requirement and get back to you with a quotation. Your reference number is <strong style="color:${NAVY};">${esc(quote.reference)}</strong>.`,
    itemsTable(quote.items) +
      messageBlock +
      `<p style="font-size:14px;line-height:1.7;color:${MUTED};margin-top:22px;">
         If your requirement is urgent, please call us on
         ${COMPANY.phones
           .slice(0, 2)
           .map(
             (p) =>
               `<a href="tel:${esc(p.tel)}" style="color:${BLUE};text-decoration:none;">${esc(p.display)}</a>`,
           )
           .join(" or ")}.
       </p>`,
  );

  const customerSent = await send({
    to: quote.email,
    subject: `Your quote request ${quote.reference} — ${COMPANY.name}`,
    html: customerHtml,
  });

  return { staffSent, customerSent };
}

/** Generic contact-form message from the Contact page. */
export async function sendContactEmail(data: {
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  subject?: string | null;
  message: string;
}) {
  const html = shell(
    "New contact message",
    "A message has been submitted from the website contact form.",
    detailRows([
      ["Name", data.name],
      ["Company", data.company],
      ["Email", data.email],
      ["Phone", data.phone],
      ["Subject", data.subject],
    ]) +
      `<div style="font-size:14px;line-height:1.7;color:${CHARCOAL};white-space:pre-wrap;border-left:3px solid ${BLUE};padding-left:14px;">${esc(data.message)}</div>`,
  );

  return send({
    to: INBOX(),
    subject: `Contact message — ${data.name}${data.company ? ` (${data.company})` : ""}`,
    html,
    replyTo: data.email,
  });
}

export function isMailConfigured() {
  return smtpConfigured();
}
