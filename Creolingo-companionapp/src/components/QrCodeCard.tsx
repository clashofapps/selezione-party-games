import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Link2 } from 'lucide-react';
import { buildRoomShareUrl } from '../supabase';

interface QrCodeCardProps {
  roomCode: string;
  compact?: boolean;
  onCopyCode: () => void;
  onCopyLink: () => void;
}

export function QrCodeCard({
  roomCode,
  compact = false,
  onCopyCode,
  onCopyLink,
}: QrCodeCardProps) {
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const shareUrl = buildRoomShareUrl(roomCode);

  useEffect(() => {
    let cancelled = false;
    QRCode.toString(shareUrl, {
      type: 'svg',
      margin: 1,
      width: compact ? 168 : 220,
      color: {
        dark: '#231F1A',
        light: '#FFFDF9',
      },
      errorCorrectionLevel: 'M',
    })
      .then((svg) => {
        if (!cancelled) setSvgMarkup(svg);
      })
      .catch(() => {
        if (!cancelled) setSvgMarkup('');
      });

    return () => {
      cancelled = true;
    };
  }, [shareUrl, compact]);

  return (
    <div className={`qr-block ${compact ? 'qr-block-compact' : ''}`}>
      <div
        className="qr-frame"
        aria-label={`QR code per entrare nella stanza ${roomCode}`}
        dangerouslySetInnerHTML={{ __html: svgMarkup }}
      />
      <div className="qr-meta">
        <span className="room-share-eyebrow">Codice stanza</span>
        <div className="room-share-code">{roomCode}</div>
        {!compact && (
          <p className="room-share-desc">
            Inquadra il QR con lo smartphone per entrare: il primo che entra diventa il <strong>Capotribù</strong>.
          </p>
        )}
        <div className="room-share-actions">
          <button type="button" className="btn btn-sage btn-sm" onClick={onCopyLink}>
            <Link2 size={15} />
            Copia link
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onCopyCode}>
            <Copy size={15} />
            Codice
          </button>
        </div>
      </div>
    </div>
  );
}
