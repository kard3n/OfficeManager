import { useTranslation } from 'react-i18next';
import PageHeader from '@/common/components/PageHeader';

// Dashboard page header
const DashboardHeader = () => {
  const { t } = useTranslation();

  return <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.subtitle')} />;
};

export default DashboardHeader;
