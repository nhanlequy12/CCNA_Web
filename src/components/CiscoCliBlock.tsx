import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  detectCiscoMode,
  extractCopyableCommands,
  highlightCiscoIos,
} from '@/lib/ciscoHighlight';

interface Props {
  code: string;
  label?: string;
  isOutput?: boolean;
}

export default function CiscoCliBlock({ code, label, isOutput = false }: Props) {
  const [copied, setCopied] = useState(false);

  const badge = label ?? (isOutput ? 'Cisco IOS Output' : `Cisco IOS · ${detectCiscoMode(code)}`);
  const html = highlightCiscoIos(code);
  const copyPayload = isOutput ? code.trimEnd() : extractCopyableCommands(code);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(copyPayload);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="cisco-code-wrap">
      <div className="cisco-code-inner">
        <div className="cisco-code-bar">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
            </span>
            <span className="truncate font-mono font-medium">{badge}</span>
          </div>
          <button
            type="button"
            onClick={onCopy}
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/10 bg-white/[0.06] px-2.5 py-1 font-sans text-[11px] font-medium text-white/80 transition-colors hover:bg-white/[0.12] hover:text-white cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Đã copy' : 'Copy'}
          </button>
        </div>
        <pre tabIndex={0} className="cisco-code-pre">
          <code dangerouslySetInnerHTML={{ __html: html }} />
        </pre>
      </div>
    </div>
  );
}
