import { useEffect, useState } from 'react';
import { NAV_IDS, type NavId } from '../i18n';

/**
 * The section ids from NAV_IDS that exist on the page right now. The header links and the hero
 * buttons use it to appear only once their section is there, so the page never has a dead link.
 */
export function useAvailableSections(): NavId[] {
  const [available, setAvailable] = useState<NavId[]>([]);

  useEffect(() => {
    setAvailable(NAV_IDS.filter((id) => document.getElementById(id) !== null));
  }, []);

  return available;
}
