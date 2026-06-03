import React, { useState } from 'react';
import { Modal, Select, Button } from 'antd';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useUsers } from '@/common/hooks/useUsers';
import { formatUserDisplayName } from '@/common/utils/userUtils';
import styles from '@/features/games/components/NewGameModal.module.css';

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: (players: number[]) => void;
}

const NewGameModal: React.FC<Props> = ({ open, onClose, onConfirm }) => {
  const { t } = useTranslation();
  const { userMap } = useUsers();
  const [players, setPlayers] = useState<number[]>([]);

  const allOptions = Object.values(userMap)
    .filter((u) => u.id != null)
    .map((u) => ({
      value: u.id as number,
      label: formatUserDisplayName(userMap, u.id as number),
    }));

  const handleRemove = (userId: number) => {
    setPlayers((prev) => prev.filter((id) => id !== userId));
  };

  const handleConfirm = () => {
    onConfirm(players);
    setPlayers([]);
    onClose();
  };

  const handleClose = () => {
    setPlayers([]);
    onClose();
  };

  return (
    <Modal
      open={open}
      title={t('games.newGame.title')}
      onCancel={handleClose}
      footer={[
        <Button key="cancel" onClick={handleClose}>
          {t('common.cancel')}
        </Button>,
        <Button key="next" type="primary" disabled={players.length < 4} onClick={handleConfirm}>
          {t('common.next')}
        </Button>,
      ]}
      destroyOnHidden
    >
      <div className={styles.body}>
        {/* Player selector – multi-select so the dropdown stays open */}
        <Select
          mode="multiple"
          style={{ width: '100%' }}
          showSearch
          placeholder={t('games.newGame.selectPlayer')}
          value={players}
          onChange={(vals: number[]) => setPlayers(vals)}
          filterOption={(input, option) =>
            String(option?.label ?? '')
              .toLowerCase()
              .includes(input.toLowerCase())
          }
          options={allOptions}
          maxTagCount="responsive"
        />

        {/* Added players list */}
        {players.length > 0 && (
          <div className={styles.playerList}>
            {players.map((userId, index) => (
              <div key={userId} className={styles.playerRow}>
                <span className={styles.playerIndex}>{index + 1}.</span>
                <span className={styles.playerName}>{formatUserDisplayName(userMap, userId)}</span>
                <Button
                  type="text"
                  size="small"
                  icon={<X size={14} />}
                  onClick={() => handleRemove(userId)}
                />
              </div>
            ))}
          </div>
        )}

        {/* Hint: how many more players are needed */}
        {players.length < 4 && (
          <span className={styles.hint}>
            {t('games.newGame.minPlayersHint', { count: 4 - players.length })}
          </span>
        )}
      </div>
    </Modal>
  );
};

export default NewGameModal;
