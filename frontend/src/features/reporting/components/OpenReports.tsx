import React from 'react';
import { FileWarning } from 'lucide-react';
import { Spin, Empty } from 'antd';
import ReportsListItem from './ReportsListItem';
import LabeledCard from '@/common/components/LabeledCard';
import commonStyles from '@/common/components/CommonComponents.module.css';
import { useTranslation } from 'react-i18next';
import {
  type Report,
  type ReportItem,
  type ReportCategory,
  REPORT_ICONS,
  type ReportIconKey,
} from '@/features/reporting/types';

type Props = {
  reports: Report[];
  loading: boolean;
  itemMap: Map<number, ReportItem>;
  categoryMap: Map<number, ReportCategory>;
  onAssign: (reportId: number) => Promise<void>;
};

const OpenReports: React.FC<Props> = ({ reports, loading, itemMap, categoryMap, onAssign }) => {
  const { t } = useTranslation();

  return (
    <LabeledCard
      title={`${t('reports.openReports')} (${reports.length})`}
      subtitle={t('reports.openReportsSubtitle')}
    >
      {loading ? (
        <div style={{ textAlign: 'center', padding: 24 }}>
          <Spin />
        </div>
      ) : reports.length === 0 ? (
        <Empty description={t('reports.noOpenReports')} />
      ) : (
        <div className={commonStyles.cardList}>
          {reports.map((report) => {
            const item = itemMap.get(report.itemId);
            const category = item ? categoryMap.get(item.categoryId) : undefined;
            const iconConfig = category?.icon
              ? REPORT_ICONS[category.icon as ReportIconKey]
              : undefined;
            const Icon = iconConfig?.component ?? FileWarning;
            return (
              <ReportsListItem
                key={report.id}
                icon={<Icon />}
                color={iconConfig?.variant ?? 'default'}
                category={category?.name ?? ''}
                title={item?.name}
                description={report.description ?? ''}
                status={report.status}
                openedBy={report.createdBy}
                openedDate={report.createdAt}
                processAction={() => onAssign(report.id)}
              />
            );
          })}
        </div>
      )}
    </LabeledCard>
  );
};

export default OpenReports;
