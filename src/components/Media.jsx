import { useEffect, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { hashString } from '../utils';

// Shows a real image when `src` is set, otherwise a tidy placeholder.
// Also falls back to the placeholder if the image path is wrong.
export default function Media({ src, alt = '', label = 'Image placeholder', ratio = '16/10', icon: Icon = ImageIcon, fit = 'cover', className = '', iconSize = 28 }) {
  const [failed, setFailed] = useState(false);
  const style = { aspectRatio: ratio };

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (src && !failed) {
    return (
      <div className={`media ${className}`} style={style}>
        <img src={src} alt={alt} loading="lazy" style={{ objectFit: fit }} onError={() => setFailed(true)} />
      </div>
    );
  }

  return (
    <div
      className={`media media--placeholder ${className}`}
      style={{ ...style, '--angle': `${hashString(label + alt) % 90}deg` }}
      role="img"
      aria-label={alt || label}
    >
      <Icon size={iconSize} strokeWidth={1.6} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
