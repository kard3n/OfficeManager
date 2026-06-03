import React from 'react';
import { useTranslation } from 'react-i18next';
import styles from './Profile.module.css';
import PageHeader from '@/common/components/PageHeader.tsx';
import { Col, Row } from 'antd';
import PersonalInfoCard from '@/features/profile/components/PersonalInfoCard.tsx';
import PreferencesCard from '@/features/profile/components/PreferencesCard.tsx';
import { useAuth } from '@/auth/useAuth.tsx';

const ProfilePage: React.FC = () => {
  const { t } = useTranslation();

  const { user, refreshUser } = useAuth();

  if (!user) return null;
  return (
    <div className={styles.container}>
      <PageHeader title={t('profile.title')} subtitle={t('profile.subtitle')} />
      <Row gutter={[16, 16]}>
        <Col flex="1 1 350px">
          <PersonalInfoCard user={user} />
        </Col>
        <Col flex="1 1 350px">
          <PreferencesCard user={user} onUserUpdated={refreshUser} />
        </Col>
      </Row>
    </div>
  );
};

export default ProfilePage;
