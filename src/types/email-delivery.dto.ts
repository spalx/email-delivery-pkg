import { z } from 'zod';

import { MAX_EMAIL_FILES_BYTES } from '../common/constants';

export interface EmailFile {
  content_base64: string;
  content_type: string;
}

export interface SendEmailDTO {
  from: string;
  to: string[];
  subject: string;
  body: string;
  attachments?: Record<string, EmailFile>;
  inline?: Record<string, EmailFile>;
  cc?: string[];
  bcc?: string[];
  replyTo?: string;
}

export interface DidSendEmailDTO {
  from: string;
  to: string[];
  subject: string;
}

function emailFilesSchema(field: 'attachments' | 'inline') {
  const file = z.object({
    content_base64: z.base64(`each ${field} content_base64 must be valid base64`).min(1, `each ${field} content_base64 cannot be empty`),
    content_type: z.string(`each ${field} content_type must be a string`).min(1, `each ${field} content_type cannot be empty`),
  }, `each ${field} file must be an object`);

  return z.record(z.string().min(1), file, {
    error: (issue) => (issue.code === 'invalid_key' ? `${field} file names cannot be empty` : `${field} must be an object`),
  });
}

// Sized from the base64 length, so validation does not copy the files.
function decodedBytes(contentBase64: string): number {
  const padding = contentBase64.endsWith('==') ? 2 : contentBase64.endsWith('=') ? 1 : 0;
  return Math.floor((contentBase64.length * 3) / 4) - padding;
}

function totalFileBytes(...groups: (Record<string, EmailFile> | undefined)[]): number {
  return groups
    .flatMap((files) => Object.values(files ?? {}))
    .reduce((total, file) => total + decodedBytes(file.content_base64), 0);
}

export const SendEmailDTOSchema = z.object({
  from: z.string('from must be a string').min(1, 'from cannot be empty'),
  to: z.array(z.string('each to must be a string').min(1, 'each to cannot be empty'), 'to must be an array').min(1, 'to must not be empty'),
  subject: z.string('subject must be a string').min(1, 'subject cannot be empty'),
  body: z.string('body must be a string').min(1, 'body cannot be empty'),
  attachments: emailFilesSchema('attachments').optional(),
  inline: emailFilesSchema('inline').optional(),
  bcc: z.array(z.string('each bcc must be a string').min(1, 'each bcc cannot be empty'), 'bcc must be an array').optional(),
  cc: z.array(z.string('each cc must be a string').min(1, 'each cc cannot be empty'), 'cc must be an array').optional(),
  replyTo: z.string('replyTo must be a string').optional(),
}).refine((email) => totalFileBytes(email.attachments, email.inline) <= MAX_EMAIL_FILES_BYTES, {
  message: 'attachments and inline files must total at most 10 MB',
  path: ['attachments'],
});
