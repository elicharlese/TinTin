import React, { useState } from 'react';
import { PixelIconProps, pixelAnimations, shouldReduceMotion } from '@tintin/shared-lib';

export const PixelIcon: React.FC<PixelIconProps> = ({
  src,
  alt = 'pixel icon',
  state: initialState = 'idle',
  size = 24,
  className = '',
}) => {
  const [state, setState] = useState(initialState);
  const [isHovered, setIsHovered] = useState(false);
  const [isActive, setIsActive] = useState(false);

  const animation = pixelAnimations[state];
  const reduceMotion = shouldReduceMotion();

  const handleMouseEnter = () => {
    if (!reduceMotion) {
      setIsHovered(true);
      setState('hover');
    }
  };

  const handleMouseLeave = () => {
    if (!reduceMotion) {
      setIsHovered(false);
      setState('idle');
    }
  };

  const handleMouseDown = () => {
    if (!reduceMotion) {
      setIsActive(true);
      setState('active');
    }
  };

  const handleMouseUp = () => {
    if (!reduceMotion) {
      setIsActive(false);
      setState(isHovered ? 'hover' : 'idle');
    }
  };

  return (
    <img
      src={src}
      alt={alt}
      className={`pixel-icon ${className}`}
      style={{
        width: size,
        height: size,
        imageRendering: 'pixelated',
        imageRendering: '-moz-crisp-edges',
        imageRendering: 'crisp-edges',
        animation: reduceMotion ? 'none' : `${animation.duration} ${animation.timing} ${animation.iteration}`,
        cursor: 'pointer',
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      data-state={state}
    />
  );
};

export default PixelIcon;