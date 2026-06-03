import styles from '@/app/layout/MainHeader.module.css';
import { Building } from 'lucide-react';
import { theme, Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import i18n from 'i18next';
import { Spacer } from '@/common/components/Spacer.tsx';
import { useIsMobile } from '@/common/hooks/useIsMobile.tsx';
import { UserMenu } from '@/app/layout/UserMenu.tsx';
import NotificationsBell from '@/app/layout/NotificationsBell';

const { Text } = Typography;

export const MainHeader = () => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();

  const {
    token: { colorPrimary },
  } = theme.useToken();

  const today = new Date();
  const formattedDate = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'full',
  }).format(today);

  return (
    <div className={styles.container}>
      <div className={styles.titleContainer}>
        <div className={styles.iconContainer}>
          <Building color={colorPrimary} size={16} />
        </div>
        <Text className={styles.titleText}>
          {t('layout.mainHeaderTitle', { appTitle: 'Office Manager' })}
        </Text>
      </div>
      <Spacer hidden={isMobile} />
      <Text className={styles.date} hidden={isMobile}>
        {formattedDate}
      </Text>
      <NotificationsBell />
      <UserMenu />
    </div>
  );
};
