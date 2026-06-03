import React, { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Card,
  Descriptions,
  type DescriptionsProps,
  Form,
  Input,
  Layout,
  message,
  theme,
  Typography,
} from 'antd';
import { useParams } from 'react-router-dom';
import type { GuestOrderFormValues, PublicLunchEvent } from '@/features/lunch/types.ts';
import { fetchLunchEventByGuestToken, submitGuestOrder } from '@/features/lunch/api.ts';
import styles from '@/features/lunch/Lunch.module.css';
import { useTranslation } from 'react-i18next';
import IconWithBackground from '@/common/components/IconWithBackground.tsx';
import { CircleCheck, Clock, UtensilsCrossed } from 'lucide-react';
import TextWithIcon from '@/common/components/TextWithIcon.tsx';
import LinkWithIcon from '@/common/components/LinkWithIcon.tsx';

/**
 * GuestOrderPage
 *
 * Top-level page component for the guest orders for community lunch events.
 * It should be publicly available, i.e. not be nested inside a ProtectedRoute component.
 * Expects guestToken as a url parameter that is used to retrieve the data for the lunch event.
 */
const GuestOrderPage: React.FC = () => {
  const { t } = useTranslation();
  const { Text, Title } = Typography;
  const { guestToken } = useParams<{ guestToken: string }>();
  const [messageApi, contextHolder] = message.useMessage();
  const [form] = Form.useForm();
  const {
    token: { colorSuccess },
  } = theme.useToken();

  const [lunchEvent, setLunchEvent] = useState<PublicLunchEvent | null>(null);
  const [hasOrdered, setHasOrdered] = useState(false);
  const [loading, setLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (guestToken) {
        const lunchEvent = await fetchLunchEventByGuestToken(guestToken);
        setLunchEvent(lunchEvent);
      }
    } catch {
      messageApi.error(t('lunch.loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [guestToken, messageApi, t]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSubmitGuestOrder = async (values: GuestOrderFormValues) => {
    setLoading(true);
    if (!guestToken) {
      messageApi.error(t('common.errorOccurred'));
    } else {
      try {
        await submitGuestOrder(guestToken, values.guestName, values.orderItem);
        setHasOrdered(true);
      } catch {
        messageApi.error(t('common.errorOccurred'));
      }
    }
    setLoading(false);
  };

  const deadlineDescriptionItems: DescriptionsProps['items'] = [
    {
      key: '1',
      label: (
        <TextWithIcon icon={<Clock size={12} />} text={t('lunch.orderDeadline')} type="secondary" />
      ),
      children: lunchEvent ? lunchEvent.orderDeadline.format('LLLL') : '',
    },
  ];

  return (
    <Layout className={styles.guestOrderLayout}>
      {contextHolder}
      <div className={styles.guestOrderTitle}>
        <IconWithBackground icon={<UtensilsCrossed />} iconSize={36} boxSize={64} />
        <Title level={2} style={{ margin: 0 }}>
          {t('lunch.guestOrder.title')}
        </Title>
        <Text style={{ fontSize: 16 }} type="secondary">
          {t('lunch.guestOrder.subtitle')}
        </Text>
      </div>
      <Card
        title={
          <div className={styles.guestOrderCardTitle}>
            <Title level={5} style={{ margin: 0 }}>
              {lunchEvent?.winningRestaurant?.name}
            </Title>
            <Descriptions items={deadlineDescriptionItems} />
          </div>
        }
        className={styles.guestOrderCard}
      >
        {lunchEvent?.status === 'ORDERING' && !hasOrdered && (
          <>
            <Form<GuestOrderFormValues>
              form={form}
              layout="vertical"
              id="guestOrderForm"
              onFinish={handleSubmitGuestOrder}
            >
              {lunchEvent.winningRestaurant?.menuUrl && (
                <Form.Item name="menuUrl" label={lunchEvent.date.format('dddd, LL')}>
                  <Input
                    readOnly
                    className={styles.guestOrderMenuInput}
                    tabIndex={-1}
                    prefix={t('lunch.menu')}
                    suffix={
                      <LinkWithIcon
                        href={lunchEvent.winningRestaurant?.menuUrl}
                        text={t('lunch.guestOrder.openMenu')}
                      />
                    }
                  />
                </Form.Item>
              )}

              <Form.Item
                name="guestName"
                label={t('lunch.guestOrder.yourName')}
                rules={[{ required: true, message: t('lunch.guestOrder.yourNameRequired') }]}
              >
                <Input placeholder={t('lunch.guestOrder.yourNamePlaceholder')}></Input>
              </Form.Item>
              <Form.Item
                name="orderItem"
                label={t('lunch.guestOrder.yourOrder')}
                rules={[{ required: true, message: t('lunch.guestOrder.yourOrderRequired') }]}
              >
                <Input
                  maxLength={255}
                  placeholder={t('lunch.guestOrder.yourOrderPlaceholder')}
                ></Input>
              </Form.Item>
            </Form>
            <Button
              type="primary"
              htmlType="submit"
              form="guestOrderForm"
              style={{ width: '100%' }}
              loading={loading}
            >
              {t('lunch.guestOrder.submit')}
            </Button>
          </>
        )}
        {lunchEvent?.status == 'ORDERING' && hasOrdered && (
          <div className={styles.guestOrderSuccess}>
            <CircleCheck color={colorSuccess} size={32} />
            <Text>{t('lunch.guestOrder.successTitle')}</Text>
          </div>
        )}
        {lunchEvent?.status !== 'ORDERING' && (
          <Text>{t('lunch.guestOrder.orderingCurrentlyNotPossible')}</Text>
        )}
      </Card>
    </Layout>
  );
};

export default GuestOrderPage;
