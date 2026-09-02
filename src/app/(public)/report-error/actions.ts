'use server';

import { headers } from 'next/headers';
import { z } from 'zod';

import { logAudit } from '@/lib/db/queries/audit';
import { log } from '@/lib/feeds/logger';
import { rateLimit } from '@/lib/security/rate-limit';
import { stripHtml, truncate } from '@/lib/utils/text';

/**
 * "Report an error" submission (spec §45).
 *
 * Validated with Zod, rate limited per IP, stored as plain text in the audit
 * log so an editor sees it next to the record it concerns.
 */

const schema = z.object({
  incident: z.string().max(200).optional().default(''),
  category: z.enum(['factual', 'contest', 'removal', 'other']),
  message: z.string().min(20, 'Please describe the problem in at least 20 characters.').max(4000),
  contact: z.string().max(200).optional().default(''),
  // Honeypot: bots fill every field, humans never see this one.
  website: z.string().max(0).optional().default(''),
});

export interface ReportState {
  status: 'idle' | 'success' | 'error';
  message: string;
}

export async function submitErrorReport(
  _previous: ReportState,
  formData: FormData,
): Promise<ReportState> {
  const headerList = await headers();
  const ip = headerList.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';

  const limit = rateLimit(`report:${ip}`, 5, 60 * 60 * 1000);
  if (!limit.allowed) {
    return {
      status: 'error',
      message: 'Too many reports from this address. Please try again later.',
    };
  }

  const parsed = schema.safeParse({
    incident: formData.get('incident') ?? '',
    category: formData.get('category') ?? 'other',
    message: formData.get('message') ?? '',
    contact: formData.get('contact') ?? '',
    website: formData.get('website') ?? '',
  });

  if (!parsed.success) {
    return {
      status: 'error',
      message: parsed.error.issues[0]?.message ?? 'Please check the form and try again.',
    };
  }

  const data = parsed.data;

  await logAudit({
    userId: 'public',
    action: 'error_report',
    entityType: 'report',
    entityId: truncate(stripHtml(data.incident) || 'general', 64),
    after: {
      category: data.category,
      message: truncate(stripHtml(data.message), 4000),
      contact: truncate(stripHtml(data.contact), 200),
      incident: truncate(stripHtml(data.incident), 200),
    },
  });

  log.info({ event: 'error_report_received', category: data.category });

  return {
    status: 'success',
    message: 'Thank you. Your report has been recorded and will be reviewed by an editor.',
  };
}
