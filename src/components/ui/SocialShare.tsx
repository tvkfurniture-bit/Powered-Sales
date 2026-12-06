import React from 'react';
import { Check, Copy, Mail, MessageCircle, Share2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

interface SocialShareProps {
  url?: string;
  title: string;
  summary?: string;
  compact?: boolean;
}

export const SocialShare: React.FC<SocialShareProps> = ({
  url,
  title,
  summary = '',
  compact = false,
}) => {
  const { showToast } = useToast();
  const [copied, setCopied] = React.useState(false);
  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '');

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);
  const encodedText = encodeURIComponent(summary ? `${title} — ${summary}` : title);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      showToast('Share link copied to clipboard.', 'success');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast('Unable to copy automatically. Please copy the URL from the address bar.', 'warning');
    }
  };

  const links = [
    {
      label: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      className: 'hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700',
      icon: (
        <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
        </svg>
      ),
    },
    {
      label: 'X',
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      className: 'hover:border-slate-400 hover:bg-slate-100 hover:text-slate-900',
      icon: (
        <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      label: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent(`${title}\n${shareUrl}`)}`,
      className: 'hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700',
      icon: <MessageCircle className="h-4 w-4" />,
    },
    {
      label: 'Email',
      href: `mailto:?subject=${encodedTitle}&body=${encodeURIComponent(`${summary}\n\n${shareUrl}`)}`,
      className: 'hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-800',
      icon: <Mail className="h-4 w-4" />,
    },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!compact && (
        <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <Share2 className="h-3.5 w-3.5" />
          Share
        </span>
      )}
      {links.map((item) => (
        <a
          key={item.label}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share on ${item.label}`}
          className={`inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors ${item.className}`}
        >
          {item.icon}
          {!compact && <span>{item.label}</span>}
        </a>
      ))}
      <button
        type="button"
        onClick={() => void handleCopy()}
        aria-label="Copy link"
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-800"
      >
        {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
        <span>{copied ? 'Copied' : 'Copy Link'}</span>
      </button>
    </div>
  );
};
