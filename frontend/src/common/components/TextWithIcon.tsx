import React from 'react';
import styles from './CommonComponents.module.css';
import { Typography } from 'antd';

/**
 * TextWithIcon
 *
 * Reusable component to render a text label alongside an icon.
 *
 * Props:
 * - icon: icon node rendered next to the text.
 * - text: text label to display.
 * - type (optional): type of the Text (success | danger | secondary | warning)
 */
interface Props {
  icon: React.ReactNode;
  text: string;
  type?: React.ComponentProps<typeof Typography.Text>['type'];
}

const TextWithIcon: React.FC<Props> = ({ icon, text, type }) => {
  const { Text } = Typography;

  return (
    <div className={styles.textWithIconContainer}>
      {icon}
      <Text type={type}>{text}</Text>
    </div>
  );
};

export default TextWithIcon;
