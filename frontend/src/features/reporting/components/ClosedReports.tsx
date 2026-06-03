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
};

const ClosedReports: React.FC<Props> = ({ reports, loading, itemMap, categoryMap }) => {
  const { t } = useTranslation();

  return (
    <LabeledCard
      title={`${t('reports.closedReports')} (${reports.length})`}
      subtitle={t('reports.closedReportsSubtitle')}
    >
      {loading ? (
        <div style={{ textAlign: 'center', padding: 24 }}>
          <Spin />
        </div>
      ) : reports.length === 0 ? (
        <Empty description={t('reports.noClosedReports')} />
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
                processedBy={report.handledBy ?? undefined}
                closedBy={report.handledBy ?? undefined}
                closedDate={report.closedAt ?? undefined}
              />
            );
          })}
        </div>
      )}
    </LabeledCard>
  );
};

export default ClosedReports;
