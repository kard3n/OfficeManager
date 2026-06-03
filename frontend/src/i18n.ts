import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enJSON from '@/locale/en.json';
import deJSON from '@/locale/de.json';
import dayjs from 'dayjs';
import localizedFormat from 'dayjs/plugin/localizedFormat';
import isToday from 'dayjs/plugin/isToday';
import isYesterday from 'dayjs/plugin/isYesterday';

void i18n.use(initReactI18next).init({
  resources: {
    en: { ...enJSON },
    de: { ...deJSON },
  },
  lng: 'de',
  interpolation: {
    escapeValue: false,
  },
});

dayjs.locale(i18n.language);
dayjs.extend(localizedFormat);
dayjs.extend(isToday);
dayjs.extend(isYesterday);
