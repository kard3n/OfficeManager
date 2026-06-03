import styles from '@/app/layout/SiderHeader.module.css';
import { Building, X } from 'lucide-react';
import { Button, Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import React from 'react';
import { useIsMobile } from '@/common/hooks/useIsMobile.tsx';
import { Spacer } from '@/common/components/Spacer.tsx';

const { Text } = Typography;

type SiderHeaderProps = {
  collapsed?: boolean;
  setCollapsed: (value: boolean) => void;
};

export const SiderHeader: React.FC<SiderHeaderProps> = ({ collapsed, setCollapsed }) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();

  return (
    <div className={styles.container}>
      <div className={styles.iconContainer}>
        <Building color="white" size={20} />
      </div>
      <div className={styles.titleContainer}>
        <Text className={styles.title}>Office Manager</Text>
        <Text className={styles.subtitle}>{t('layout.headerSubtitle')}</Text>
      </div>
      {!collapsed && isMobile && (
        <>
          <Spacer />
          <Button
            type="text"
            icon={<X size={16} />}
            onClick={() => setCollapsed(true)}
            style={{
              fontSize: '16px',
              width: 64,
              height: 64,
            }}
          />
        </>
      )}
    </div>
  );
};
