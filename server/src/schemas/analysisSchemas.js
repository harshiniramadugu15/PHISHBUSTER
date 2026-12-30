import { z } from 'zod';

// -----------------------------------------------------------------------------
// Request Schemas
// -----------------------------------------------------------------------------

export const messageAnalysisSchema = z.object({
  message: z
    .string()
    .trim()
    .min(5, 'Please enter at least 5 characters of the message to analyze.')
    .max(5000, 'Message must be 5,000 characters or fewer.'),
  channel: z
    .enum(['sms', 'whatsapp', 'telegram', 'social_dm', 'other'])
    .optional()
    .default('sms'),
  sender: z.string().trim().max(200).optional().default(''),
});

export const emailAnalysisSchema = z.object({
  sender: z.string().trim().max(250, 'Sender must be 250 characters or fewer.').optional().default(''),
  subject: z.string().trim().max(300, 'Subject must be 300 characters or fewer.').optional().default(''),
  body: z
    .string()
    .trim()
    .min(10, 'Please enter at least 10 characters of the email body.')
    .max(10000, 'Email body must be 10,000 characters or fewer.'),
});

export const urlAnalysisSchema = z.object({
  url: z
    .string()
    .trim()
    .min(4, 'Please enter a URL to inspect.')
    .max(2048, 'URL is too long (maximum 2,048 characters).'),
  context: z.string().trim().max(1000).optional().default(''),
});

export const advisorRequestSchema = z.object({
  scenario: z
    .string()
    .trim()
    .min(10, 'Please briefly describe what happened (at least 10 characters).')
    .max(4000, 'Description must be 4,000 characters or fewer.'),
  actionsTaken: z
    .array(
      z.enum([
        'clicked_link',
        'entered_password',
        'shared_otp',
        'shared_card_or_bank',
        'downloaded_file',
        'replied_to_sender',
        'sent_money',
        'nothing_yet',
      ])
    )
    .max(8)
    .optional()
    .default([]),
  deviceType: z
    .enum(['android', 'iphone', 'windows', 'mac', 'other'])
    .optional()
    .default('other'),
});

export const historyIdParamSchema = z.object({
  id: z.string().uuid('Invalid history record ID.'),
});

// -----------------------------------------------------------------------------
// AI Structured Output Schemas
// -----------------------------------------------------------------------------

export const riskLevelEnum = z.enum(['HIGH', 'MEDIUM', 'LOW', 'INCONCLUSIVE']);
export const severityEnum = z.enum(['high', 'medium', 'low']);

export const redFlagSchema = z.object({
  title: z.string().min(1).max(120),
  severity: severityEnum.default('medium'),
  explanation: z.string().min(1).max(600),
  evidence: z.string().max(400).optional().default(''),
});

export const analysisResultSchema = z.object({
  risk_level: riskLevelEnum,
  risk_score: z.number().min(0).max(100).transform((n) => Math.round(n)),
  confidence: z.enum(['high', 'medium', 'low']).default('medium'),
  scam_type: z.string().min(1).max(120).default('General Suspicious Content'),
  summary: z.string().min(1).max(1000),
  plain_language_takeaway: z.string().min(1).max(400),
  red_flags: z.array(redFlagSchema).max(10).default([]),
  safe_signals: z.array(z.string().max(300)).max(6).default([]),
  recommended_actions: z.array(z.string().max(400)).min(1).max(8),
});

export const advisorResultSchema = z.object({
  risk_level: riskLevelEnum,
  risk_score: z.number().min(0).max(100).transform((n) => Math.round(n)),
  urgency_label: z.string().min(1).max(80).default('Act Promptly'),
  summary: z.string().min(1).max(1000),
  plain_language_takeaway: z.string().min(1).max(400),
  immediate_steps: z.array(z.string().max(400)).min(1).max(8),
  follow_up_steps: z.array(z.string().max(400)).max(8).default([]),
  what_not_to_do: z.array(z.string().max(400)).max(6).default([]),
  who_to_contact: z.array(z.string().max(300)).max(6).default([]),
});
