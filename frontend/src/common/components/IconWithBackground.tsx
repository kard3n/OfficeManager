import React from 'react';
import styles from './CommonComponents.module.css';

/**
 * IconWithBackground
 *
 * Reusable component to render an icon inside a colored background box
 *
 * Props:
 * - icon: optional icon node rendered inside the icon box.
 * - variant: visual variant controlling the icon box background color (default, green, orange, purple, yellow, red)
 * - iconSize: optional size override for the icon (default is 18px)
 * - boxSize: optional size override for the icon box (default is 40px)
 */
interface Props {
  icon?: React.ReactNode;
  variant?:
    | 'default'
    | 'green'
    | 'teal'
    | 'cyan'
    | 'orange'
    | 'pink'
    | 'purple'
    | 'indigo'
    | 'yellow'
    | 'red'
    | 'gray'
    | 'lime';
  iconSize?: number;
  boxSize?: number;
}

type IconProps = { size?: number; style?: React.CSSProperties };

const IconWithBackground: React.FC<Props> = ({ icon, variant = 'default', iconSize, boxSize }) => {
  const renderedIcon = React.isValidElement(icon)
    ? (() => {
        const iconEl = icon as React.ReactElement<IconProps> | null;
        const iconStyle = (iconEl && (iconEl.props as IconProps).style) || {};
        return React.cloneElement(iconEl as React.ReactElement<IconProps>, {
          size: iconSize ?? 22,
          style: { ...(iconStyle || {}) },
        });
      })()
    : icon;

  const variantClass =
    variant === 'green'
      ? styles.iconBoxGreen
      : variant === 'teal'
        ? styles.iconBoxTeal
        : variant === 'cyan'
          ? styles.iconBoxCyan
          : variant === 'orange'
            ? styles.iconBoxOrange
            : variant === 'pink'
              ? styles.iconBoxPink
              : variant === 'purple'
                ? styles.iconBoxPurple
                : variant === 'indigo'
                  ? styles.iconBoxIndigo
                  : variant === 'yellow'
                    ? styles.iconBoxYellow
                    : variant === 'red'
                      ? styles.iconBoxRed
                      : variant === 'lime'
                        ? styles.iconBoxLime
                        : variant === 'gray'
                          ? styles.iconBoxGray
                          : styles.iconBoxBlue;

  // allow overriding the box size via inline style to support compact tiles
  const boxStyle: React.CSSProperties | undefined = boxSize
    ? {
        width: `${boxSize}px`,
        height: `${boxSize}px`,
        minWidth: `${boxSize}px`,
        borderRadius: `${Math.max(6, Math.round(boxSize * 0.22))}px`,
      }
    : undefined;

  return (
    <div className={`${styles.iconBox} ${variantClass}`} style={boxStyle}>
      {renderedIcon}
    </div>
  );
};

export default IconWithBackground;
