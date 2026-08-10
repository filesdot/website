// src/components/Icon.tsx
// Reusable Font Awesome icon wrapper so icon sizing/alignment stays consistent
// across the app. Import the specific IconDefinition you need and pass it in:
//
//   import { faGithub } from '@fortawesome/free-brands-svg-icons';
//   <Icon icon={faGithub} />
//
// Font Awesome's core library is loaded once via src/lib/faIcons.ts.
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconProp, SizeProp } from '@fortawesome/fontawesome-svg-core';
import type { CSSProperties } from 'react';

interface IconProps {
  icon: IconProp;
  /** Font Awesome size token: 'xs' | 'sm' | 'lg' | 'xl' | '2x' ... */
  size?: SizeProp;
  className?: string;
  /** Keep icons a consistent width for aligned icon lists */
  fixedWidth?: boolean;
  /** Shorthand for setting font-size on the icon (e.g. '1.1rem') */
  fontSize?: string;
  style?: CSSProperties;
  title?: string;
}

export function Icon({
  icon,
  size,
  className,
  fixedWidth = true,
  fontSize,
  style,
  title,
}: IconProps) {
  const iconEl = (
    <FontAwesomeIcon
      icon={icon}
      size={size}
      className={className}
      fixedWidth={fixedWidth}
      title={title}
      aria-hidden={title ? undefined : true}
    />
  );

  if (fontSize || style) {
    return <span style={{ display: 'inline-flex', ...style, fontSize }}>{iconEl}</span>;
  }

  return iconEl;
}
