import React, { useState } from 'react';

export default function SafeImage({ src, alt, className = '', style = {}, fallbackText = 'WellWith' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={className}
        style={{
          background: 'linear-gradient(135deg, var(--bg-ivory) 0%, var(--peach-bar) 100%)',
          color: 'var(--olive-dark)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 16,
          textAlign: 'center',
          fontWeight: 600,
          fontSize: 13,
          width: '100%',
          height: '100%',
          ...style
        }}
      >
        <span style={{ fontSize: 24, marginBottom: 4 }}>🍊</span>
        <span>{fallbackText || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={{ width: '100%', height: '100%', objectFit: 'cover', ...style }}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
