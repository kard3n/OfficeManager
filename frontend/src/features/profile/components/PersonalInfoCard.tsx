import React from 'react';
import styles from '@/features/profile/Profile.module.css';
import { Avatar, Form, Input, Typography } from 'antd';
import LabeledCard from '@/common/components/LabeledCard.tsx';
import { useTranslation } from 'react-i18next';
import { AtSign, ShieldCheck, UserIcon } from 'lucide-react';
import TextWithIcon from '@/common/components/TextWithIcon.tsx';
import { ROLE_I18N_KEYS, type User } from '@/common/types/types.ts';

interface Props {
  user: User;
}

const PersonalInfoCard: React.FC<Props> = ({ user }) => {
  const { t } = useTranslation();
  const { Text, Title } = Typography;

  return (
    <LabeledCard
      title={
        <Title level={4} style={{ margin: 0 }}>
          {t('profile.info.title')}
        </Title>
      }
      className={styles.personalInfoCard}
    >
      <div className={styles.personalInfoContentContainer}>
        <div className={styles.profilePictureContainer}>
          <Avatar shape="circle" size={64} src={user.picture} />
          <div className={styles.profilePictureTextContainer}>
            <Text strong>{t('profile.info.profilePicture')}</Text>
            <Text type="secondary">{t('profile.info.profilePictureDescription')}</Text>
          </div>
        </div>
        <Form layout="vertical">
          <Form.Item
            label={<TextWithIcon icon={<UserIcon size={16} />} text={t('profile.info.username')} />}
          >
            <Input value={user.username} readOnly />
          </Form.Item>
          <Form.Item
            label={
              <TextWithIcon
                icon={<AtSign size={16} />}
                text={t('profile.info.preferredUsername')}
              />
            }
          >
            <Input value={user.preferredUsername} readOnly />
          </Form.Item>
          <Form.Item
            label={<TextWithIcon icon={<ShieldCheck size={16} />} text={t('profile.info.roles')} />}
          >
            <Input
              value={
                user.roles?.length
                  ? user.roles.map((role) => t(ROLE_I18N_KEYS[role])).join(', ')
                  : t('profile.info.noRoles')
              }
              readOnly
            />
          </Form.Item>
        </Form>
      </div>
    </LabeledCard>
  );
};

export default PersonalInfoCard;
