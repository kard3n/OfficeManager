import { config } from '@/config.ts';
import { Button, Card, Layout, Typography } from 'antd';
import styles from '@/auth/LoginPage.module.css';
import { Building } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { GitlabFilled } from '@ant-design/icons';

const { Title, Text } = Typography;

export const LoginPage = () => {
  const { t } = useTranslation();

  const loginWithGitlab = () => {
    window.location.href = `${config.loginUrl}`;
  };

  return (
    <Layout className={styles.layout}>
      <Card className={styles.card}>
        <div className={styles.cardContainer}>
          <div className={styles.cardSection}>
            <div className={styles.iconContainer}>
              <Building color="white" size={24} />
            </div>
            <Title level={3} style={{ margin: 0 }}>
              Office Manager
            </Title>
          </div>

          <div className={styles.cardSection}>
            <Text type="secondary">{t('login.description')}</Text>
            <Button block type="primary" onClick={loginWithGitlab} icon={<GitlabFilled />}>
              {t('login.buttonText')}
            </Button>
          </div>
        </div>
      </Card>
    </Layout>
  );
};
