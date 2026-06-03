import React from 'react';
import IconWithBackground from '@/common/components/IconWithBackground.tsx';
import { Button, Card, Typography } from 'antd';
import styles from '@/features/lunch/Lunch.module.css';
import { Spacer } from '@/common/components/Spacer.tsx';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useIsMobile } from '@/common/hooks/useIsMobile.tsx';

interface Props {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  variant?: 'default' | 'gray' | 'blueGreen';
  expandable?: boolean;
  onExpandedChanged?: () => void;
  expanded?: boolean;
}

/**
 * SectionHeaderCard
 *
 * A header card component for lunch event lists
 *
 * Props:
 * - `title` the title of the component
 * - `subtitle` the subtitle of the component
 * - `icon` the icon of the component
 * - `variant` the variant of the component. Support a gray value for archived orders and a blue/green value for open orders.
 * - `expandable` whether the order list below the section header is expandable
 * - `onExpandedChanged` called when the expanded state changes
 * - `expanded` expanded state
 */
const SectionHeaderCard: React.FC<Props> = ({
  title,
  subtitle,
  icon,
  variant = 'default',
  expandable = false,
  onExpandedChanged = () => {},
  expanded = true,
}) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const { Title, Text } = Typography;

  const iconVariant = variant === 'blueGreen' ? 'default' : variant;

  const colorClassName = () => {
    switch (variant) {
      case 'gray':
        return styles.sectionHeaderGray;
      case 'blueGreen':
        return styles.sectionHeaderBlueGreen;
      default:
        return '';
    }
  };

  return (
    <Card className={`${styles.sectionHeader} ${colorClassName()}`}>
      <IconWithBackground icon={icon} variant={iconVariant} />
      <div>
        <Title level={4} style={{ margin: 0 }}>
          {title}
        </Title>
        <Text type="secondary">{subtitle}</Text>
      </div>
      <Spacer />
      {expandable && (
        <Button
          type="text"
          icon={expanded ? <ChevronDown /> : <ChevronRight />}
          onClick={() => {
            onExpandedChanged();
          }}
        >
          {!isMobile && (expanded ? t('common.hide') : t('common.show'))}
        </Button>
      )}
    </Card>
  );
};

export default SectionHeaderCard;
