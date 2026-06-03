export type ActivityItem = {
  id: string;
  date: string;
  type: 'water' | 'fertilize' | 'coffee';
  variant: 'orange' | 'purple' | 'green' | 'default';
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  plantId?: number;
  actionButtonText?: string;
  actionButtonVariant?: 'blue' | 'gray';
  actionButtonIcon?: React.ReactNode;
  actionSubText?: string;
  actionButtonOnClick?: () => Promise<void> | (() => void);
};

export type ReservationItem = {
  id: string;
  date: string;
  type: 'parking' | 'parking-wait' | 'room';
  variant: 'green' | 'orange' | 'default';
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  actionButtonText?: string;
  actionButtonVariant?: 'blue' | 'gray' | string;
  actionButtonIcon?: React.ReactNode;
  actionSubText?: string;
};
