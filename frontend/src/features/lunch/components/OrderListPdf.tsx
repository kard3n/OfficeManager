import React from 'react';
import type { LunchEvent } from '@/features/lunch/types.ts';
import { Document, Page, Text, View } from '@react-pdf/renderer';
import { StyleSheet } from '@react-pdf/renderer/lib/react-pdf.browser';
import { formatUserDisplayName } from '@/common/utils/userUtils.ts';
import type { User } from '@/common/types/types.ts';
import { useTranslation } from 'react-i18next';

interface Props {
  lunchEvent: LunchEvent;
  userMap: Record<number, User>;
}

/**
 * OrderListPdf
 *
 * Component that renders the content for the PDF file that is created when the user requests to export the order list.
 * Uses ReactPDF package.
 *
 * Props:
 * - `lunchEvent` the lunch event for which the PDF should be created
 * - `userMap` the user map that allows extracting names by userIds
 */
const OrderListPdf: React.FC<Props> = ({ lunchEvent, userMap }) => {
  const { t } = useTranslation();

  const styles = StyleSheet.create({
    page: {
      alignItems: 'center',
      padding: '8',
    },
    line: {
      fontSize: '12',
      flexDirection: 'row',
    },
    left: {
      width: '30%',
    },
    right: {
      width: '70%',
    },
    title: {
      fontSize: '14',
      fontWeight: '600',
      marginBottom: '8',
    },
    header: {
      flexDirection: 'row',
      marginLeft: 'auto',
      fontSize: '10',
    },
    content: {
      padding: '24',
      gap: '8',
    },
  });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text>{`${lunchEvent.winningRestaurant?.name ?? t('common.unknown')} • ${lunchEvent.date.format('L')}`}</Text>
        </View>
        <View style={styles.content}>
          <View style={[styles.line, styles.title]}>
            <Text style={styles.left}>{t('lunch.pdf.name')}</Text>
            <Text style={styles.right}>{t('lunch.pdf.item')}</Text>
          </View>
          {lunchEvent.orders.map((order) => (
            <View style={styles.line} key={order.id}>
              <Text style={styles.left}>
                {order.userId
                  ? formatUserDisplayName(userMap, order.userId)
                  : (order.guestName ?? t('common.unknown'))}
              </Text>
              <Text style={styles.right}>{order.orderItem}</Text>
            </View>
          ))}
        </View>
      </Page>
    </Document>
  );
};

export default OrderListPdf;
