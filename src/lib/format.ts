const kes = new Intl.NumberFormat('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const int = new Intl.NumberFormat('en-KE');

export const formatKes = (cents: number) => `KES ${kes.format(cents / 100)}`;
export const formatInt = (n: number) => int.format(n);

/** 254712345678 -> 0712 345 678 */
export function formatPhone(msisdn: string): string {
  const m = /^254(\d{3})(\d{3})(\d{3})$/.exec(msisdn);
  return m ? `0${m[1]} ${m[2]} ${m[3]}` : msisdn;
}

const dateTime = new Intl.DateTimeFormat('en-KE', { timeZone: 'Africa/Nairobi', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));

export function timeAgo(iso: string): string {
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return formatDateTime(iso);
}

/** Pulls phone-number-looking tokens out of pasted text or a CSV/Excel column. */
export function extractNumbers(text: string): string[] {
  const out: string[] = [];
  // Split on line breaks and CSV/Excel separators first, so two numbers on neighbouring lines never merge.
  for (const piece of text.split(/[\r\n,;\t|]+/)) {
    const p = piece.trim().replace(/^"|"$/g, '');
    if (!p) continue;
    const digits = p.replace(/[^\d]/g, '');
    if (digits.length < 9) continue; // names, labels, short codes
    if (digits.length <= 13) {
      out.push((p.trim().startsWith('+') ? '+' : '') + digits); // one number, maybe written "0712 345 678"
    } else {
      // several numbers separated by spaces on one line
      for (const t of p.split(/\s+/)) {
        const d = t.replace(/[^\d+]/g, '');
        if (d.replace('+', '').length >= 9) out.push(d);
      }
    }
  }
  return out;
}

/** Counts how many distinct valid Kenyan mobile numbers are in a list (mirrors the server rule). */
export function countValidKenyan(numbers: string[]): { valid: number; invalid: number } {
  const seen = new Set<string>();
  let invalid = 0;
  for (const raw of numbers) {
    let n = raw.replace(/[\s\-().]/g, '');
    if (n.startsWith('+')) n = n.slice(1);
    if (/^0[17]\d{8}$/.test(n)) n = '254' + n.slice(1);
    else if (/^[17]\d{8}$/.test(n)) n = '254' + n;
    if (/^254[17]\d{8}$/.test(n)) seen.add(n);
    else invalid++;
  }
  return { valid: seen.size, invalid };
}
