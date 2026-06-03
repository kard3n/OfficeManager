import React from 'react';
import styles from '@/common/components/CommonComponents.module.css';
import IconWithBackground from '@/common/components/IconWithBackground';

/**
 * SmallListItem
 *
 * Reusable compact list item with an icon box, main text and subtitle.
 *
 * Props:
 * - `icon` (React.ReactNode | undefined): Optional icon node rendered inside the icon box.
 * - `variant` ('default' | 'green' | 'orange' | 'purple'): Visual variant controlling the icon box background color.
 *   - `green` maps to the previous 'reserved' visual style
 *   - `blue` maps to the previous 'waiting' visual style
 * - `iconColor` (string | undefined): Optional color string to apply to the icon.
 * - `title` (React.ReactNode): Main title content displayed prominently.
 * - `subtitle` (React.ReactNode | undefined): Optional subtitle content displayed below the title.
 * - `className` (string | undefined): Optional additional CSS class for custom styling.
 * - `actionButtonText` (string | undefined): Optional label for an action button shown on the right.
 * - `actionButtonVariant` ('blue' | 'gray'): Visual variant for the action button (default is 'gray').
 * - `actionButtonOnClick` (() => void) | undefined: Optional callback invoked when the action button is clicked.
 * - `actionSubText` (string | undefined): Optional small text shown under the button.
 * - `actionButtonIcon` (React.ReactNode | undefined): Optional icon to render inside the action button (e.g. Droplets, Sprout).
 */
interface Props {
  icon?: React.ReactNode;
  variant?: 'default' | 'green' | 'orange' | 'purple';
  isHighlighted?: boolean;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  className?: string;
  actionButtonText?: string;
  actionButtonVariant?: 'blue' | 'gray';
  actionButtonOnClick?: () => void;
  actionSubText?: string;
  actionButtonIcon?: React.ReactNode;
}

type IconProps = { size?: number; style?: React.CSSProperties };

const SmallListItem: React.FC<Props> = ({
  icon,
  variant = 'default',
  isHighlighted = false,
  title,
  subtitle,
  className,
  actionButtonText,
  actionButtonVariant = 'gray',
  actionButtonOnClick,
  actionSubText,
  actionButtonIcon,
}) => {
  return (
    <div
      className={`${styles.listCardItem} ${
        isHighlighted ? styles.listCardItemHighlighted : ''
      } ${className ?? ''}`}
    >
      <div className={styles.listItemRow}>
        <IconWithBackground icon={icon} variant={variant} />

        <div className={styles.listItemTexts}>
          <div className={styles.listItemTitle}>{title}</div>
          {subtitle ? <div className={styles.tileSubText}>{subtitle}</div> : null}
        </div>

        {/* Action area on the right: optional button and subtext */}
        {(actionButtonText || actionSubText) && (
          <div className={styles.listItemActions}>
            {actionButtonText ? (
              <button
                type="button"
                onClick={actionButtonOnClick}
                className={
                  actionButtonVariant === 'blue' ? styles.actionButtonBlue : styles.mutedButton
                }
              >
                {actionButtonVariant === 'blue' && actionButtonIcon
                  ? React.isValidElement(actionButtonIcon)
                    ? (() => {
                        const actEl = actionButtonIcon as React.ReactElement<IconProps> | null;
                        const actStyle = (actEl && (actEl.props as IconProps).style) || {};
                        return React.cloneElement(actEl as React.ReactElement<IconProps>, {
                          size: 14,
                          style: {
                            ...(actStyle || {}),
                            marginRight: 8,
                            color: 'currentColor',
                          },
                        });
                      })()
                    : actionButtonIcon
                  : null}
                {actionButtonText}
              </button>
            ) : null}
            {actionSubText ? <div className={styles.actionSubText}>{actionSubText}</div> : null}
          </div>
        )}
      </div>
    </div>
  );
};

export default SmallListItem;
