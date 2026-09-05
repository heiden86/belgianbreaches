/**
 * Outbound mail.
 *
 * Cloudflare Workers cannot open an SMTP socket, so delivery goes through a
 * provider's HTTPS API. Resend is implemented because its API is a single POST
 * and works unmodified on Workers; swapping it means writing one more object
 * with the same shape.
 *
 * When no provider is configured the factory returns a mailer that **reports
 * failure** rather than quietly succeeding. That choice matters: a no-op that
 * returns ok would leave the digest job logging "sent 40 emails" on a system
 * that sent none, and nobody would find out until a reader asked why they never
 * hear from us.
 */

export interface MailMessage {
  to: string;
  subject: string;
  /** Plain text. Every message this platform sends is readable without HTML. */
  text: string;
  html?: string;
  /**
   * RFC 8058 one-click unsubscribe. Set on every bulk message so a reader can
   * leave from their mail client without visiting anything.
   */
  listUnsubscribeUrl?: string;
}

export interface MailResult {
  ok: boolean;
  error?: string;
}

export interface Mailer {
  readonly id: string;
  readonly configured: boolean;
  send(message: MailMessage): Promise<MailResult>;
}

function headersFor(message: MailMessage): Record<string, string> {
  if (!message.listUnsubscribeUrl) return {};
  return {
    'List-Unsubscribe': `<${message.listUnsubscribeUrl}>`,
    'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
  };
}

class ResendMailer implements Mailer {
  readonly id = 'resend';
  readonly configured = true;

  constructor(
    private readonly apiKey: string,
    private readonly from: string,
  ) {}

  async send(message: MailMessage): Promise<MailResult> {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${this.apiKey}`,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          from: this.from,
          to: [message.to],
          subject: message.subject,
          text: message.text,
          ...(message.html ? { html: message.html } : {}),
          headers: headersFor(message),
        }),
      });

      if (!response.ok) {
        // The body carries the provider's own explanation; truncated because it
        // ends up in an ingestion log that must stay readable.
        const detail = (await response.text()).slice(0, 300);
        return { ok: false, error: `HTTP ${response.status}: ${detail}` };
      }
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  }
}

/**
 * What you get with no provider configured.
 *
 * Prints the message so the whole flow can be exercised in development — the
 * confirmation link is right there in the terminal — and then reports failure,
 * so no caller can mistake this for delivery.
 */
class UnconfiguredMailer implements Mailer {
  readonly id = 'unconfigured';
  readonly configured = false;

  async send(message: MailMessage): Promise<MailResult> {
    console.warn(
      `[mail] no provider configured — not sent\n  to: ${message.to}\n  subject: ${message.subject}\n${message.text}`,
    );
    return { ok: false, error: 'No mail provider configured (set RESEND_API_KEY and MAIL_FROM)' };
  }
}

export function createMailer(env: Record<string, string | undefined>): Mailer {
  const apiKey = env.RESEND_API_KEY;
  const from = env.MAIL_FROM;
  if (apiKey && from) return new ResendMailer(apiKey, from);
  return new UnconfiguredMailer();
}
