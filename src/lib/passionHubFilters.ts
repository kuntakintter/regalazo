import { COMPETICION_PRODUCTS } from '@/data/competicionData';
import { AUTOMOVIL_PRODUCTS } from '@/data/automovilData';
import { CAFE_HUB_PRODUCTS } from '@/data/cafeData';
import { CICLISMO_PRODUCTS } from '@/data/ciclismoData';
import { GAMING_PRODUCTS } from '@/data/gamingData';
import { GTA_PRODUCTS } from '@/data/gtaData';
import { HALLOWEEN_PRODUCTS } from '@/data/halloweenData';
import { MASCOTAS_PRODUCTS } from '@/data/mascotasData';
import { MOTORISTA_PRODUCTS } from '@/data/motoristasData';
import { NAVIDAD_PRODUCTS } from '@/data/navidadData';
import { REACONDICIONADOS_PRODUCTS } from '@/data/reacondicionadosData';

export {
  type PassionHubFilterItem,
  PASSION_HUB_FILTERS_MAP,
  getPassionHubFilterList,
  resolvePassionHubFilter,
} from '@/lib/passionHubFilterSlugs';

export interface PassionProductItem {
  id: string;
  title: string;
  category: string;
  priceText?: string;
  priceNumeric?: number;
  imageUrl: string;
}

export const PASSION_HUB_PRODUCTS_MAP: Record<string, PassionProductItem[]> = {
  'competicion': COMPETICION_PRODUCTS,
  'motoristas': MOTORISTA_PRODUCTS,
  'automovil': AUTOMOVIL_PRODUCTS,
  'ciclismo': CICLISMO_PRODUCTS,
  'gaming': GAMING_PRODUCTS,
  'amantes-del-cafe': CAFE_HUB_PRODUCTS,
  'mascotas': MASCOTAS_PRODUCTS,
  'halloween': HALLOWEEN_PRODUCTS,
  'navidad': NAVIDAD_PRODUCTS,
  'regalos-gta-6': GTA_PRODUCTS,
  'reacondicionados': REACONDICIONADOS_PRODUCTS,
};

export function getPassionHubFilterProducts(
  hubSlug: string,
  categoryId: string
): PassionProductItem[] {
  const pool = PASSION_HUB_PRODUCTS_MAP[hubSlug] || [];
  return pool.filter((p) => p.category === categoryId);
}
