'use client';

import { useState } from 'react';
import { IconCopy } from './Icons';

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
    >
      <IconCopy size={16} /> {copied ? 'Copied' : 'Copy'}
    </button>
  );
}
