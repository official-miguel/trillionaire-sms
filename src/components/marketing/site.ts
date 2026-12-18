// Everything on the public website that the owner may want to change lives here:
// brand name, starting price and contact details. Edit this file, not the pages.

export const site = {
  /** Working name. Also change the wordmark in components/Logo.tsx and the title template in app/layout.tsx. */
  name: 'BulkConnect',
  tagline: 'Bulk SMS and OTP messaging for Kenyan businesses',

  /**
   * Starting price per SMS part (160 plain characters), in KES.
   * Keep in step with DEFAULT_PRICE_PER_SEGMENT_CENTS on the server (50 cents = KES 0.50).
   */
  pricePerSmsKes: 0.5,

  /** PLACEHOLDER: public address of the API, shown in the code examples. Set it once the domain is chosen. */
  apiBaseUrl: 'https://api.example.com',

  /**
   * PLACEHOLDERS: contact details are not decided yet.
   * Leave a value as null and the site shows "To be added" instead of a fake number.
   */
  contact: {
    phone: null as string | null, // e.g. '+254 7XX XXX XXX'
    whatsapp: null as string | null, // digits only for the wa.me link, e.g. '2547XXXXXXXX'
    email: null as string | null, // e.g. 'hello@yourdomain.co.ke'
    hours: 'Monday to Saturday, 8 AM to 6 PM (EAT)', // PLACEHOLDER: confirm the real hours
    location: 'Nairobi, Kenya', // PLACEHOLDER: confirm
  },
};

export const priceLabel = `KES ${site.pricePerSmsKes.toFixed(2)}`;
