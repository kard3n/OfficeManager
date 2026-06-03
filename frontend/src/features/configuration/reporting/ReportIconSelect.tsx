import React from 'react';
import { Button, Col, Row } from 'antd';
import IconWithBackground from '@/common/components/IconWithBackground';
import { REPORT_ICONS, type ReportIconKey, type IconVariant } from '@/features/reporting/types';
import styles from './ReportingConfiguration.module.css';

interface Props {
  value?: ReportIconKey;
  onChange?: (value: ReportIconKey) => void;
}

/**
 * ReportIconSelect
 *
 * Displays all available report icons for selection.
 * Icons are ordered by theme/color group (repair, IT, security, building, etc.).
 * Designed to be used as a custom control inside an Ant Design Form.Item.
 */
const ReportIconSelect: React.FC<Props> = ({ value, onChange }) => {
  return (
    <div className={styles.iconSelect}>
      <Row gutter={[8, 8]}>
        {(
          Object.entries(REPORT_ICONS) as [
            ReportIconKey,
            { component: React.ComponentType; variant: IconVariant },
          ][]
        ).map(([key, { component: Icon, variant }]) => (
          <Col key={key}>
            <Button
              type="text"
              onClick={() => onChange?.(key)}
              className={`${styles.iconSelectButton} ${value === key ? styles.iconSelectButtonSelected : ''}`}
            >
              <IconWithBackground icon={<Icon />} variant={variant} />
            </Button>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default ReportIconSelect;
