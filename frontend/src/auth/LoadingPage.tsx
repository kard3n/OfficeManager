import React from 'react';
import styles from './LoadingPage.module.css';
import { Spin } from 'antd';
import { useTranslation } from 'react-i18next';

const LoadingPage: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className={styles.container}>
      <Spin tip={t('common.loading')}>
        <div style={{ padding: 50 }} />
      </Spin>
    </div>
  );
};

export default LoadingPage;
