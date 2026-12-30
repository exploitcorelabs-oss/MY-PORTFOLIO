import { describe, expect, it } from 'vitest';
import { bookingSchema, emptyBooking, type BookingValues } from './booking';
import { mergeSettings } from './data';
import { formatDate, safeUrl, slugify, todayISO } from './format';
import { buildInquiryMessage, isValidPhone, normalizePhone, whatsappUrl } from './whatsapp';

const valid: BookingValues = {
  ...emptyBooking,
  service: 'website-development',
  fullName: 'Asha Test',
  whatsapp: '+255 700 000 000',
  email: 'asha@example.com',
  description: 'A website for a small bakery & café.',
};
const errorsFor = (values: Partial<BookingValues>) => {
  const result = bookingSchema.safeParse({ ...valid, ...values });
  return result.success ? [] : result.error.issues.map((issue) => issue.path[0]);
};

describe('WhatsApp', () => {
  it('normalizes and checks international numbers', () => {
    expect(normalizePhone('+255 700-000 000')).toBe('255700000000');
    expect(normalizePhone('00255700000000')).toBe('255700000000');
    expect(isValidPhone('0700 000 000')).toBe(false);
    expect(isValidPhone('+255 700 000 000')).toBe(true);
    expect(isValidPhone('+1234')).toBe(false);
  });

  it('lists what was filled in and leaves out what was not', () => {
    const message = buildInquiryMessage({ ...valid, budget: '500 to 900 USD', preferredDate: '2027-03-01' }, 'Website Development');
    expect(message).toContain('NEW SERVICE INQUIRY');
    expect(message).toContain('WhatsApp: +255700000000');
    expect(message).toContain('Preferred Date: 1 March 2027');
    expect(message).toContain('Submitted through the Dickson Emmanuel Portfolio.');
    expect(message).not.toContain('Company');
  });

  it('survives encoding', () => {
    const text = 'Line one\n50% & more? #1 + café';
    const url = new URL(whatsappUrl('+255 700 000 000', text));
    expect(url.origin + url.pathname).toBe('https://wa.me/255700000000');
    expect(url.searchParams.get('text')).toBe(text);
  });
});

describe('booking form', () => {
  it('accepts a complete inquiry', () => expect(errorsFor({})).toEqual([]));

  it('reports each missing required field', () => {
    expect(errorsFor(emptyBooking)).toEqual(
      expect.arrayContaining(['service', 'fullName', 'whatsapp', 'email', 'description']),
    );
  });

  it('refuses past dates and accepts today', () => {
    expect(errorsFor({ preferredDate: '2020-01-01' })).toEqual(['preferredDate']);
    expect(errorsFor({ preferredDate: todayISO() })).toEqual([]);
  });

  it('requires authorization for security work only', () => {
    expect(errorsFor({ needsAuthorization: true })).toEqual(['authorized']);
    expect(errorsFor({ needsAuthorization: true, authorized: true })).toEqual([]);
  });
});

describe('content helpers', () => {
  it('formats date-only values without a time zone shift', () => expect(formatDate('2027-01-01')).toBe('1 January 2027'));
  it('makes slugs the database accepts', () => expect(slugify('  Éc AI: Local & Fast! ')).toBe('ec-ai-local-fast'));
  it('drops links that are not https', () => {
    expect(safeUrl('javascript:alert(1)')).toBeNull();
    expect(safeUrl('https://example.com')).toBe('https://example.com');
  });
  it('fills missing settings and ignores unknown ones', () => {
    const settings = mergeSettings([
      { setting_key: 'seo', setting_value: { title: 'New title' } },
      { setting_key: 'unknown', setting_value: { a: 1 } },
      { setting_key: 'footer', setting_value: null },
    ]);
    expect(settings.seo.title).toBe('New title');
    expect(settings.seo.description).not.toBe('');
    expect(settings).not.toHaveProperty('unknown');
    expect(settings.footer.tagline).not.toBe('');
  });
});
