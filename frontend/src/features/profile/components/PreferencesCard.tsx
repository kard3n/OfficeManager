import React, { useState } from 'react';
import LabeledCard from '@/common/components/LabeledCard.tsx';
import { useTranslation } from 'react-i18next';
import { Card, Divider, message, Switch, Tag, Typography } from 'antd';
import styles from '../Profile.module.css';
import IconWithBackground from '@/common/components/IconWithBackground.tsx';
import { Coffee } from 'lucide-react';
import { Spacer } from '@/common/components/Spacer.tsx';
import { toggleCoffeeDrinker } from '@/features/profile/api.ts';
import type { User } from '@/common/types/types.ts';
import { useIsMobile } from '@/common/hooks/useIsMobile.tsx';

interface Props {
  user: User;
  onUserUpdated: () => Promise<void>;
}

const PreferencesCard: React.FC<Props> = ({ user, onUserUpdated }) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const { Text, Title } = Typography;

  const [coffeeDrinkerLoading, setCoffeeDrinkerLoading] = useState(false);

  const onCoffeeDrinkerChange = async (checked: boolean) => {
    setCoffeeDrinkerLoading(true);
    try {
      const success = await toggleCoffeeDrinker(checked);

      if (!success) {
        message.error(t('profile.preferences.coffee.changedFailed'));
        return;
      }

      await onUserUpdated();
      message.success(t('profile.preferences.coffee.changedMessage'));
    } finally {
      setCoffeeDrinkerLoading(false);
    }
  };

  return (
    <LabeledCard
      title={
        <Title level={4} style={{ margin: 0 }}>
          {t('profile.preferences.title')}
        </Title>
      }
      subtitle={<Text type="secondary">{t('profile.preferences.subtitle')}</Text>}
      className={styles.preferencesCard}
    >
      <div className={styles.preferencesContentContainer}>
        <Card>
          <div className={styles.coffeeDrinkerSwitchContainer}>
            {!isMobile && <IconWithBackground icon={<Coffee />} variant="orange" />}
            <div className={styles.coffeeDrinkerText}>
              <Text strong>{t('profile.preferences.coffee.title')}</Text>
              <Text type="secondary">{t('profile.preferences.coffee.subtitle')}</Text>
            </div>
            <Spacer />
            <Switch
              checked={user.drinksCoffee}
              onChange={onCoffeeDrinkerChange}
              loading={coffeeDrinkerLoading}
              disabled={coffeeDrinkerLoading}
            />
          </div>
          {user.drinksCoffee && (
            <>
              <Divider />
              <div className={styles.coffeePlanTagContainer}>
                <Tag color="default" bordered={false}>
                  {t('profile.preferences.coffee.activeTag')}
                </Tag>
                <Text type="secondary">{t('profile.preferences.coffee.activeTagDescription')}</Text>
              </div>
            </>
          )}
        </Card>
        <Card className={styles.hintCard}>
          <Text strong>{t('profile.preferences.coffee.hint.title')}</Text>
          <Text>{t('profile.preferences.coffee.hint.text')}</Text>
        </Card>
      </div>
    </LabeledCard>
  );
};

export default PreferencesCard;
