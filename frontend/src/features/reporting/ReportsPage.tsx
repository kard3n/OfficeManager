import { useTranslation } from 'react-i18next';
import { useAuth } from '@/auth/useAuth';
import { Tabs, message } from 'antd';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { Plus } from 'lucide-react';
import PageHeader from '@/common/components/PageHeader';
import styles from '@/features/reporting/Reports.module.css';
import ReportsTiles from '@/features/reporting/components/ReportsTiles';
import OpenReports from '@/features/reporting/components/OpenReports';
import InProgressReports from '@/features/reporting/components/InProgressReports';
import ClosedReports from '@/features/reporting/components/ClosedReports';
import CreateReportModal from '@/features/reporting/components/CreateReportModal';
import {
  fetchReports,
  fetchAllItems,
  fetchCategoriesList,
  assignReport,
  resolveReport,
} from '@/features/reporting/api';
import type { Report, ReportItem, ReportCategory } from '@/features/reporting/types';

/**
 * ReportsPage.tsx
 *
 * Top-level page component for the Reports feature. Responsible for
 * - reporting something
 * - showing open reports, reports in progress and solved reports
 */

const ReportsPage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const currentUserId = user?.id ?? null;
  const [messageApi, contextHolder] = message.useMessage();

  const [reports, setReports] = useState<Report[]>([]);
  const [items, setItems] = useState<ReportItem[]>([]);
  const [categories, setCategories] = useState<ReportCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [reportsData, itemsData, categoriesData] = await Promise.all([
      fetchReports(),
      fetchAllItems(),
      fetchCategoriesList(),
    ]);
    setReports(reportsData);
    setItems(itemsData);
    setCategories(categoriesData);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const itemMap = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const openReports = reports.filter((r) => r.status === 'OPEN');
  const inProgressReports = reports.filter((r) => r.status === 'IN_PROGRESS');
  const closedReports = reports.filter((r) => r.status === 'CLOSED');
  const myResponsibleCount = currentUserId
    ? inProgressReports.filter((r) => r.handledBy === currentUserId).length
    : 0;

  const handleAssign = async (reportId: number) => {
    try {
      await assignReport(reportId);
      void messageApi.success(t('reports.assignSuccess'));
      void loadData();
    } catch {
      void messageApi.error(t('reports.assignFailed'));
    }
  };

  const handleResolve = async (reportId: number) => {
    try {
      await resolveReport(reportId);
      void messageApi.success(t('reports.resolveSuccess'));
      void loadData();
    } catch {
      void messageApi.error(t('reports.resolveFailed'));
    }
  };

  return (
    <div>
      {contextHolder}
      <PageHeader
        title={t('reports.title')}
        subtitle={t('reports.subtitle')}
        onAction={() => setCreateModalOpen(true)}
        actionLabel={t('reports.create.button')}
        actionIcon={<Plus size={16} />}
      />
      <CreateReportModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        categories={categories}
        items={items}
        reports={reports}
        onCreated={loadData}
      />

      <div style={{ marginTop: 16 }}>
        <ReportsTiles
          numberOpenReports={openReports.length}
          numberInProgressReports={inProgressReports.length}
          numberResponsible={myResponsibleCount}
        />

        <div className={styles.tabsRow}>
          <Tabs
            defaultActiveKey="open"
            items={[
              {
                key: 'open',
                label: t('reports.tabs.openReports'),
                children: (
                  <div className={styles.tabContent}>
                    <OpenReports
                      reports={openReports}
                      loading={loading}
                      itemMap={itemMap}
                      categoryMap={categoryMap}
                      onAssign={handleAssign}
                    />
                  </div>
                ),
              },
              {
                key: 'inProgress',
                label: t('reports.tabs.reportsInProgress'),
                children: (
                  <div className={styles.tabContent}>
                    <InProgressReports
                      reports={inProgressReports}
                      loading={loading}
                      itemMap={itemMap}
                      categoryMap={categoryMap}
                      currentUserId={currentUserId}
                      onResolve={handleResolve}
                    />
                  </div>
                ),
              },
              {
                key: 'closed',
                label: t('reports.tabs.closedReports'),
                children: (
                  <div className={styles.tabContent}>
                    <ClosedReports
                      reports={closedReports}
                      loading={loading}
                      itemMap={itemMap}
                      categoryMap={categoryMap}
                    />
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
