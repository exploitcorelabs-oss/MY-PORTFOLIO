import type { BookingValues } from './booking';
import { formatDate } from './format';

/** Digits only, without a leading "+" or international "00" prefix. */
export const normalizePhone = (value: string) => value.replace(/\D/g, '').replace(/^00/, '');

/** International numbers run from 8 to 15 digits and never start with 0. */
export const isValidPhone = (value: string) => /^[1-9]\d{7,14}$/.test(normalizePhone(value));

export function buildInquiryMessage(values: BookingValues, serviceName: string): string {
  const line = (label: string, value: string) => (value.trim() ? `${label}: ${value.trim()}` : null);
  const block = (label: string, value: string) => (value.trim() ? `\n${label}:\n${value.trim()}` : null);
  return [
    '*NEW SERVICE INQUIRY*\n',
    line('Name', values.fullName),
    line('WhatsApp', `+${normalizePhone(values.whatsapp)}`),
    line('Email', values.email),
    line('Company', values.company),
    line('Service', serviceName),
    line('Budget', values.budget),
    line('Preferred Date', values.preferredDate ? formatDate(values.preferredDate) : ''),
    values.authorized ? 'Authorization: I own the systems or have explicit permission to test them' : null,
    block('Project Description', values.description),
    block('Additional Requirements', values.additional),
    '\nSubmitted through the Dickson Emmanuel Portfolio.',
  ]
    .filter((part) => part !== null)
    .join('\n');
}

/** Official click-to-chat address. It opens a draft; the person still presses Send. */
export function whatsappUrl(number: string, message?: string): string {
  const base = `https://wa.me/${normalizePhone(number)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
