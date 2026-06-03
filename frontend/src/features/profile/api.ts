import { config } from '@/config';
import logger from '@/common/logger';

const BASE = config.backendUrl;

export async function toggleCoffeeDrinker(drinksCoffee: boolean): Promise<boolean> {
  const url = `${BASE}/users/drinksCoffee?drinksCoffee=${drinksCoffee}`;
  try {
    const res = await fetch(url, { method: 'PUT', credentials: 'include' });
    if (!res.ok) {
      logger.warn('toggleCoffeeDrinker: non-ok response', res.status, await res.text());
      return false;
    }
    return true;
  } catch (error) {
    logger.error('toggleCoffeeDrinker: fetch error', error);
    return false;
  }
}
