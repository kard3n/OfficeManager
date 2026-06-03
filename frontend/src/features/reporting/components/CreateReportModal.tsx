import React, { useState, useMemo } from 'react';
import { Modal, Button, Alert, Input, Select, message } from 'antd';
import { useTranslation } from 'react-i18next';
import type { Report, ReportItem, ReportCategory } from '@/features/reporting/types';
import { REPORT_ICONS } from '@/features/reporting/types';
import type { ReportIconKey } from '@/features/reporting/types';
import { createReport } from '@/features/reporting/api';
import IconWithBackground from '@/common/components/IconWithBackground';
import UserDisplay from '@/common/components/UserDisplay';
import styles from '@/features/reporting/Reports.module.css';

interface Props {
  open: boolean;
  onClose: () => void;
  categories: ReportCategory[];
  items: ReportItem[];
  reports: Report[];
  onCreated: () => void;
}

const CreateReportModal: React.FC<Props> = ({
  open,
  onClose,
  categories,
  items,
  reports,
  onCreated,
}) => {
  const { t } = useTranslation();
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const filteredItems = useMemo(
    () =>
      selectedCategoryId != null ? items.filter((i) => i.categoryId === selectedCategoryId) : [],
    [items, selectedCategoryId],
  );

  const existingReports = useMemo(() => {
    if (selectedItemId == null) return [];
    return reports.filter(
      (r) => r.itemId === selectedItemId && (r.status === 'OPEN' || r.status === 'IN_PROGRESS'),
    );
  }, [reports, selectedItemId]);

  const handleSelectCategory = (id: number) => {
    setSelectedCategoryId(id);
    setSelectedItemId(null);
  };

  const handleClose = () => {
    setSelectedCategoryId(null);
    setSelectedItemId(null);
    setDescription('');
    onClose();
  };

  const handleSubmit = async () => {
    if (selectedItemId == null) return;
    setLoading(true);
    try {
      const created = await createReport({
        itemId: selectedItemId,
        description: description.trim() || undefined,
      });
      if (created) {
        void messageApi.success(t('reports.create.submitSuccess'));
        handleClose();
        onCreated();
      }
    } catch {
      void messageApi.error(t('reports.create.submitFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {contextHolder}
      <Modal
        open={open}
        title={t('reports.create.title')}
        onCancel={handleClose}
        footer={
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Button onClick={handleClose}>{t('common.cancel')}</Button>
            <Button
              type="primary"
              disabled={selectedItemId == null}
              loading={loading}
              onClick={handleSubmit}
            >
              {t('reports.create.submit')}
            </Button>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Step 1: Category selection */}
          <div>
            <div style={{ fontWeight: 500, marginBottom: 8 }}>
              {t('reports.create.selectCategory')}
            </div>
            <div className={styles.categoryGrid}>
              {categories.map((cat) => {
                const iconConfig = cat.icon ? REPORT_ICONS[cat.icon as ReportIconKey] : undefined;
                const isSelected = selectedCategoryId === cat.id;
                return (
                  <Button
                    key={cat.id}
                    type="text"
                    className={`${styles.categoryGridButton} ${isSelected ? styles.categoryGridButtonSelected : ''}`}
                    onClick={() => handleSelectCategory(cat.id)}
                  >
                    {iconConfig ? (
                      <IconWithBackground
                        icon={<iconConfig.component />}
                        variant={iconConfig.variant}
                        boxSize={36}
                        iconSize={20}
                      />
                    ) : null}
                    <span className={styles.categoryGridLabel}>{cat.name}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Item selection */}
          {selectedCategoryId != null && (
            <div>
              <div style={{ fontWeight: 500, marginBottom: 8 }}>
                {t('reports.create.selectItem')}
              </div>
              <Select
                style={{ width: '100%' }}
                placeholder={t('reports.create.selectItemPlaceholder')}
                value={selectedItemId ?? undefined}
                onChange={(value: number) => setSelectedItemId(value)}
                options={filteredItems.map((item) => ({ label: item.name, value: item.id }))}
              />
            </div>
          )}

          {/* Existing reports alert */}
          {existingReports.map((r) => (
            <Alert
              key={r.id}
              type="info"
              showIcon
              message={
                r.status === 'OPEN' ? (
                  <span>
                    {t('reports.create.existingOpen.prefix')} <UserDisplay userId={r.createdBy} />
                    {t('reports.create.existingOpen.suffix')}
                  </span>
                ) : (
                  <span>
                    {t('reports.create.existingInProgress.prefix')}{' '}
                    <UserDisplay userId={r.createdBy} />{' '}
                    {t('reports.create.existingInProgress.middle')}{' '}
                    <UserDisplay userId={r.handledBy!} />
                    {t('reports.create.existingInProgress.suffix')}
                  </span>
                )
              }
            />
          ))}

          {/* Step 3: Description */}
          {selectedItemId != null && (
            <div>
              <div style={{ fontWeight: 500, marginBottom: 8 }}>
                {t('reports.create.descriptionLabel')}
              </div>
              <Input.TextArea
                rows={3}
                placeholder={t('reports.create.descriptionPlaceholder')}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          )}
        </div>
      </Modal>
    </>
  );
};

export default CreateReportModal;
