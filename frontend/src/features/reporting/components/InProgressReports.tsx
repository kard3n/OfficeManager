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
  currentUserId?: number | null;
  onResolve: (reportId: number) => Promise<void>;
};

const InProgressReports: React.FC<Props> = ({
  reports,
  loading,
  itemMap,
  categoryMap,
  currentUserId,
  onResolve,
}) => {
  const { t } = useTranslation();

  return (
    <LabeledCard
      title={`${t('reports.inProgressReports')} (${reports.length})`}
      subtitle={t('reports.inProgressReportsSubtitle')}
    >
      {loading ? (
        <div style={{ textAlign: 'center', padding: 24 }}>
          <Spin />
        </div>
      ) : reports.length === 0 ? (
        <Empty description={t('reports.noInProgressReports')} />
      ) : (
        <div className={commonStyles.cardList}>
          {reports.map((report) => {
            const item = itemMap.get(report.itemId);
            const category = item ? categoryMap.get(item.categoryId) : undefined;
            const iconConfig = category?.icon
              ? REPORT_ICONS[category.icon as ReportIconKey]
              : undefined;
            const Icon = iconConfig?.component ?? FileWarning;
            const isMyReport = currentUserId != null && report.handledBy === currentUserId;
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
                processedBy={report.handledBy ?? undefined}
                closeAction={isMyReport ? () => onResolve(report.id) : undefined}
              />
            );
          })}
        </div>
      )}
    </LabeledCard>
  );
};

export default InProgressReports;
