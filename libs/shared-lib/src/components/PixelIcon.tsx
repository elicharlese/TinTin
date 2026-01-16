import React from 'react';

// Shared PixelIcon component interface for 8-bit animations
export interface PixelIconProps {
  src: string;
  alt?: string;
  state?: 'idle' | 'hover' | 'active' | 'loading' | 'success' | 'error';
  size?: number;
  className?: string;
}

// This is a base interface - platform-specific implementations will extend this
export const PixelIcon: React.FC<PixelIconProps> = ({
  src,
  alt = 'pixel icon',
  state = 'idle',
  size = 24,
  className = '',
}) => {
  // This component serves as a shared interface
  // Platform-specific implementations would be in respective apps
  return (
    <img
      src={src}
      alt={alt}
      className={`pixel-icon ${className}`}
      style={{
        width: size,
        height: size,
        imageRendering: 'pixelated',
      }}
      data-state={state}
    />
  );
};

export default PixelIcon;