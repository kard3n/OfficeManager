import React from 'react';
import styles from './CommonComponents.module.css';
import { Typography } from 'antd';
import { ExternalLink } from 'lucide-react';

interface Props {
  icon?: React.ReactNode;
  href: string;
  text: string;
  target?: string;
  rel?: string;
}

/**
 * LinkWithIcon
 *
 * Reusable component to render a link component together with an icon.
 *
 * Props:
 * - `icon`: icon node rendered next to the text. Default: ExternalLink icon
 * - `href`: URL of the external link (should be fully qualified)
 * - `text`: Display text of the link
 * - `target` (optional): target of the link. Default: '_blank'
 * - `rel` (optional): rel of the link. Default: 'noopener noreferrer'
 */
const LinkWithIcon: React.FC<Props> = ({
  icon = <ExternalLink size={16} />,
  href,
  text,
  target = '_blank',
  rel = 'noopener noreferrer',
}) => {
  const { Link } = Typography;

  return (
    <Link href={href} target={target} rel={rel} className={styles.textWithIconContainer}>
      {icon}
      {text}
    </Link>
  );
};

export default LinkWithIcon;
