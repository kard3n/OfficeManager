import React, { useCallback, useEffect, useMemo } from 'react';
import type { LunchEvent, LunchOrder, OrderFormValues } from '@/features/lunch/types.ts';
import styles from '@/features/lunch/Lunch.module.css';
import { Button, Card, Col, Flex, Form, Input, Row, Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import { useUsers } from '@/common/hooks/useUsers.ts';
import { formatUserDisplayName } from '@/common/utils/userUtils.ts';
import { relativeDate } from '@/common/utils/dateUtils.ts';
import { Download, Trash } from 'lucide-react';
import { pdf } from '@react-pdf/renderer';
import OrderListPdf from '@/features/lunch/components/OrderListPdf.tsx';
import { useAuth } from '@/auth/useAuth.tsx';
import { Spacer } from '@/common/components/Spacer.tsx';
import LunchEventNotice from '@/features/lunch/components/LunchEventNotice.tsx';
import { useIsMobile } from '@/common/hooks/useIsMobile.tsx';

interface Props {
  lunchEvent: LunchEvent;
  onSubmit: (values: OrderFormValues) => void;
  onCancelOwnOrder: (eventId: number) => void;
  onCancelOrder: (order: LunchOrder) => void;
  onUpdateNotice: (lunchEvent: LunchEvent) => void;
  canManageLunch: boolean;
  loading: boolean;
}

/**
 * OrderComponent
 *
 * Component to handle orders of a lunch event which is in `ORDERING` or `CLOSED` state.
 * Presents a form for users to submit / change their own order besides a list of all orders for that event.
 * If the order is in the `CLOSED` state, only the list is rendered.
 *
 * Props:
 * - `lunchEvent` the lunch event for which the orders are to be handled.
 * - `onSubmit` called when user submits their own order (both initially or if changed).
 * - `onCancelOwnOrder` called when the user requests to cancel their own order. Should trigger the confirm modal to open.
 * - `onCancelOrder` called when admins/lunch responsible persons cancel an order. Should trigger the confirm modal to open.
 * - `onUpdateNotice` called when admins/lunch responsible persons request to update the notice displayed to the users. Should trigger the modal to open.
 * - `canManageLunch` indicates whether the current user is allowed to perform administrative actions.
 * - `loading` loading state.
 */
const OrderComponent: React.FC<Props> = ({
  lunchEvent,
  onSubmit,
  onCancelOwnOrder,
  onCancelOrder,
  onUpdateNotice,
  canManageLunch,
  loading,
}) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const { Title, Text } = Typography;
  const { userMap } = useUsers();
  const { user } = useAuth();
  const [form] = Form.useForm();

  const exportPdf = useCallback(async () => {
    const blob = await pdf(<OrderListPdf lunchEvent={lunchEvent} userMap={userMap} />).toBlob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lunch_orders_${lunchEvent.date.format('YYYY-MM-DD')}`;
    a.click();

    setTimeout(() => URL.revokeObjectURL(url), 100);
  }, [lunchEvent, userMap]);

  const ownOrder = useMemo(() => {
    if (!user) return;
    return lunchEvent.orders.find((order) => order.userId === user.id);
  }, [user, lunchEvent.orders]);

  useEffect(() => {
    if (ownOrder) {
      form.setFieldValue('orderItem', ownOrder.orderItem);
    } else {
      form.resetFields();
    }
  }, [ownOrder, form]);

  return (
    <Flex vertical gap={8}>
      {(lunchEvent.notice || canManageLunch) && (
        <LunchEventNotice
          lunchEvent={lunchEvent}
          canManageLunch={canManageLunch}
          onUpdateNotice={onUpdateNotice}
        />
      )}
      <Row gutter={[16, 16]}>
        {lunchEvent.status === 'ORDERING' && (
          <Col flex="1 1 250px">
            <Card
              title={
                <div className={styles.orderCardTitle}>
                  {t('lunch.positions.myOrder')}
                  {ownOrder && (
                    <Button
                      danger
                      type="text"
                      icon={<Trash size={16} />}
                      onClick={() => onCancelOwnOrder(lunchEvent.id)}
                    />
                  )}
                </div>
              }
            >
              <Form<OrderFormValues> form={form} id="orderItemForm" onFinish={onSubmit}>
                <Form.Item
                  name="orderItem"
                  rules={[{ required: true, message: t('lunch.positions.itemRequired') }]}
                >
                  <Input maxLength={255} placeholder={t('lunch.positions.orderItemPlaceholder')} />
                </Form.Item>
                <Form.Item label={null}>
                  <Button type="primary" htmlType="submit" loading={loading}>
                    {ownOrder ? t('lunch.positions.changeOrder') : t('lunch.positions.submit')}
                  </Button>
                </Form.Item>
              </Form>
            </Card>
          </Col>
        )}
        <Col flex="1 1 250px" className={styles.orderListContainer}>
          <Card
            title={
              <div className={styles.orderCardTitle}>
                {t('lunch.positions.title', { nrOrderPositions: lunchEvent.orders.length })}
                {lunchEvent.orders.length > 0 && (
                  <Button icon={<Download size={16} />} onClick={exportPdf}>
                    {!isMobile && t('lunch.pdf.export')}
                  </Button>
                )}
              </div>
            }
          >
            <div className={styles.orderList}>
              {lunchEvent.orders.map((order) => (
                <div className={styles.orderItem} key={order.id}>
                  <div className={styles.orderTitleRow}>
                    <Title level={5} style={{ margin: 0 }}>
                      {order.userId
                        ? formatUserDisplayName(userMap, order.userId)
                        : (order.guestName ?? t('common.unknown'))}
                    </Title>
                    <Spacer />
                    {!isMobile && <Text type="secondary">{relativeDate(order.createdAt, t)}</Text>}
                    {canManageLunch && (
                      <Button
                        type="text"
                        icon={<Trash size={20} />}
                        danger
                        onClick={() => onCancelOrder(order)}
                      />
                    )}
                  </div>
                  <div className={styles.orderItemRow}>
                    <Text type="secondary">{order.orderItem}</Text>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>
    </Flex>
  );
};

export default OrderComponent;
