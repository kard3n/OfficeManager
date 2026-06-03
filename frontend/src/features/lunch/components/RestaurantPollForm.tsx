import React, { useEffect, useMemo } from 'react';
import {
  type LunchEvent,
  type PollFormValues,
  RESTAURANT_ICON_KEYS,
} from '@/features/lunch/types.ts';
import styles from '@/features/lunch/Lunch.module.css';
import { Button, Card, Form, Progress, Tag, theme, Typography } from 'antd';
import IconWithBackground from '@/common/components/IconWithBackground.tsx';
import { useTranslation } from 'react-i18next';
import { calculatePercentage, getLeadingPosition } from '@/features/lunch/util/pollUtils.ts';
import LinkWithIcon from '@/common/components/LinkWithIcon.tsx';
import LunchEventNotice from '@/features/lunch/components/LunchEventNotice.tsx';

interface Props {
  lunchEvent: LunchEvent;
  onSubmit: (values: PollFormValues) => void;
  vote: number | null;
  onUpdateNotice: (lunchEvent: LunchEvent) => void;
  canManageLunch: boolean;
}

/**
 * RestaurantPollForm
 *
 * Contains the form to vote for restaurants during VOTING phase of lunch events.
 *
 * - `lunchEvent` the lunch event.
 * - `onSubmit` called when the user votes for a restaurant.
 * - `vote` The vote of the user for the current restaurant poll. null if the user has not voted yet.
 * - `onUpdateNotice` called when admins/lunch responsible persons request to update the notice displayed to the users. Should trigger the modal to open.
 * - `canManageLunch` indicates whether the current user is allowed to perform administrative actions.
 */
const RestaurantPollForm: React.FC<Props> = ({
  lunchEvent,
  onSubmit,
  vote,
  canManageLunch,
  onUpdateNotice,
}) => {
  const { t } = useTranslation();
  const { Title, Text } = Typography;
  const {
    token: { colorPrimary },
  } = theme.useToken();
  const [form] = Form.useForm();
  const selected = Form.useWatch('candidateId', form);

  const leader = useMemo(() => getLeadingPosition(lunchEvent.candidates), [lunchEvent]);

  const totalVotes = lunchEvent.candidates
    .map((candidate) => candidate.voteCount)
    .reduce((a, b) => a + b, 0);

  useEffect(() => {
    if (vote != null) {
      form.setFieldValue('candidateId', vote);
    }
  }, [vote, form]);

  return (
    <div className={styles.restaurantPollForm}>
      <Title level={4} style={{ marginTop: 0 }}>
        {t('lunch.poll.title')}
      </Title>
      {(lunchEvent.notice || canManageLunch) && (
        <LunchEventNotice
          lunchEvent={lunchEvent}
          canManageLunch={canManageLunch}
          onUpdateNotice={onUpdateNotice}
        />
      )}
      <Form<PollFormValues>
        form={form}
        layout="vertical"
        id={`${lunchEvent.id}`}
        onFinish={onSubmit}
      >
        <Form.Item name="candidateId" rules={[{ required: true }]}>
          <div className={styles.restaurantList}>
            {lunchEvent.candidates.map((candidate) => {
              const isSelected = selected === candidate.id;
              const Icon = RESTAURANT_ICON_KEYS[candidate.restaurant.icon];
              const percentage = calculatePercentage(candidate.voteCount, totalVotes);

              return (
                <Card
                  key={candidate.id}
                  hoverable={vote == null}
                  onClick={() => {
                    if (vote == null) {
                      form.setFieldValue('candidateId', candidate.id);
                    }
                  }}
                  className={`${styles.restaurantCard} ${isSelected ? styles.restaurantCardSelected : ''}`}
                >
                  <div className={styles.restaurantCardContent}>
                    <IconWithBackground icon={<Icon />} />
                    <div className={styles.restaurantInfoSection}>
                      <div className={styles.restaurantNameContainer}>
                        <div className={styles.restaurantNameCategory}>
                          <Title level={5} style={{ margin: 0, textWrap: 'wrap' }}>
                            {candidate.restaurant.name}
                          </Title>
                          <Text
                            type="secondary"
                            style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}
                          >
                            {candidate.restaurant.category}
                          </Text>
                          {candidate.restaurant.menuUrl && (
                            <div className={styles.voteMenuUrlContainer}>
                              <LinkWithIcon
                                href={candidate.restaurant.menuUrl}
                                text={t('lunch.menu')}
                              />
                            </div>
                          )}
                        </div>
                        <div className={styles.restaurantVotes}>
                          {candidate.id === leader && (
                            <Tag color={colorPrimary}>{t('lunch.poll.leading')}</Tag>
                          )}
                          <Title level={5} style={{ margin: 0 }}>
                            {candidate.voteCount === 1
                              ? t('lunch.poll.vote', { nrOfVotes: candidate.voteCount })
                              : t('lunch.poll.votes', { nrOfVotes: candidate.voteCount })}
                          </Title>
                        </div>
                      </div>
                      <Progress percent={percentage} status="normal" />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </Form.Item>
        <div className={styles.voteButtonContainer}>
          <Button
            type="primary"
            htmlType="submit"
            form={`${lunchEvent.id}`}
            disabled={!selected || vote != null}
          >
            {t('lunch.poll.submit')}
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default RestaurantPollForm;
