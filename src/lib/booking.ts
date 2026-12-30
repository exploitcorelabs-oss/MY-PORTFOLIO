import { z } from 'zod';
import { todayISO } from './format';
import { isValidPhone } from './whatsapp';

export const LIMITS = { description: 1500, additional: 800 };

export const bookingSchema = z
  .object({
    service: z.string().min(1, 'Choose the service you need.'),
    fullName: z.string().trim().min(2, 'Enter your full name.').max(120, 'Use 120 characters or fewer.'),
    whatsapp: z
      .string()
      .trim()
      .min(1, 'Enter your WhatsApp number.')
      .refine(isValidPhone, 'Include the country code, for example +255 followed by your number.'),
    email: z
      .string()
      .trim()
      .min(1, 'Enter your email address.')
      .max(254, 'That email address is too long.')
      .pipe(z.email('Enter a valid email address, like name@example.com.')),
    company: z.string().trim().max(160, 'Use 160 characters or fewer.'),
    description: z
      .string()
      .trim()
      .min(20, 'Describe the project in at least 20 characters.')
      .max(LIMITS.description, `Use ${LIMITS.description} characters or fewer.`),
    budget: z.string().trim().max(120, 'Use 120 characters or fewer.'),
    preferredDate: z.string().refine((value) => !value || value >= todayISO(), 'Choose today or a later date.'),
    additional: z.string().trim().max(LIMITS.additional, `Use ${LIMITS.additional} characters or fewer.`),
    needsAuthorization: z.boolean(),
    authorized: z.boolean(),
    /** Honeypot: hidden from people, so any value means a bot. */
    website: z.string(),
  })
  .refine((values) => !values.needsAuthorization || values.authorized, {
    path: ['authorized'],
    message: 'Confirm that you own the systems or have explicit permission to test them.',
  });

export type BookingValues = z.infer<typeof bookingSchema>;

export const emptyBooking: BookingValues = {
  service: '',
  fullName: '',
  whatsapp: '',
  email: '',
  company: '',
  description: '',
  budget: '',
  preferredDate: '',
  additional: '',
  needsAuthorization: false,
  authorized: false,
  website: '',
};

export const STEPS = [
  { title: 'Service', fields: ['service'] },
  { title: 'Your details', fields: ['fullName', 'whatsapp', 'email', 'company'] },
  { title: 'The project', fields: ['description', 'budget', 'preferredDate', 'additional', 'authorized'] },
  { title: 'Review', fields: [] },
] as const satisfies readonly { title: string; fields: readonly (keyof BookingValues)[] }[];
