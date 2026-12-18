import { slugify } from '@/lib/seoRoutes';

export interface PassionHubFilterItem {
  hubSlug: string;
  id: string;
  slug: string;
  label: string;
  icon: string;
}

const RAW_HUB_CATEGORIES: Record<
  string,
  { id: string; label: string; icon: string }[]
> = {
  competicion: [
    { id: 'ropa-merch', label: 'Merchandising', icon: '👕' },
    { id: 'f1', label: 'Fórmula 1', icon: '🏎️' },
    { id: 'motogp', label: 'MotoGP', icon: '🏍️' },
    { id: 'scalextric', label: 'Scalextric', icon: '🚦' },
    { id: 'simracing', label: 'Simracing', icon: '🎮' },
    { id: 'maquetas', label: 'Maquetas', icon: '🏆' },
    { id: 'garaje-lifestyle', label: 'Garaje Racing', icon: '🛠️' },
  ],
  motoristas: [
    { id: 'cascos', label: 'Cascos de Moto', icon: '⛑️' },
    { id: 'chaquetas', label: 'Chaquetas y Protecciones', icon: '🧥' },
    { id: 'guantes', label: 'Guantes Homologados', icon: '🧤' },
    { id: 'intercom', label: 'Intercomunicadores & Audio', icon: '🎧' },
    { id: 'antirrobo', label: 'Antirrobos & Candados', icon: '🔒' },
    { id: 'accesorios', label: 'Accesorios & Mantenimiento', icon: '🧰' },
  ],
  automovil: [
    { id: 'dashcam', label: 'Dashcams & Cámaras', icon: '📹' },
    { id: 'arrancadores', label: 'Arrancadores & Baterías', icon: '⚡' },
    { id: 'detailing', label: 'Detailing & Limpieza', icon: '✨' },
    { id: 'compresores', label: 'Compresores & Neumáticos', icon: '🛞' },
    { id: 'gadgets', label: 'Soportes & Gadgets Viaje', icon: '📱' },
    { id: 'diagnostico', label: 'Diagnosis OBD2 & Motor', icon: '🔧' },
  ],
  ciclismo: [
    { id: 'gps', label: 'Ciclocomputadores & GPS', icon: '🧭' },
    { id: 'luces', label: 'Luces & Radares de Seguridad', icon: '💡' },
    { id: 'cascos', label: 'Cascos MIPS & Gafas', icon: '⛑️' },
    { id: 'herramientas', label: 'Herramientas & Bombas CO2', icon: '🔧' },
    { id: 'bolsas', label: 'Bolsas Cuadro & Hidratación', icon: '🎒' },
    { id: 'mantenimiento', label: 'Cera de Cadena & Limpieza', icon: '🧴' },
  ],
  gaming: [
    { id: 'auriculares', label: 'Auriculares & Audio', icon: '🎧' },
    { id: 'teclados', label: 'Teclados Mecánicos', icon: '⌨️' },
    { id: 'ratones', label: 'Ratones & Alfombrillas XXL', icon: '🖱️' },
    { id: 'iluminacion', label: 'Iluminación RGB & Barras Monitor', icon: '💡' },
    { id: 'mandos', label: 'Mandos Pro & Soporte', icon: '🕹️' },
    { id: 'sillas', label: 'Cojines & Confort Setup', icon: '🪑' },
  ],
  'amantes-del-cafe': [
    { id: 'espresso', label: 'Cafeteras Espresso & Moka', icon: '♨️' },
    { id: 'molinillos', label: 'Molinillos Manuales & Eléctricos', icon: '⚙️' },
    { id: 'filtro', label: 'Café de Especialidad & Filtro (V60)', icon: '🧪' },
    { id: 'espumadores', label: 'Espumadores de Leche & Jarras', icon: '🥛' },
    { id: 'balanzas', label: 'Básculas de Precisión con Crono', icon: '⚖️' },
    { id: 'termos', label: 'Tazas Térmicas & Mugs (Stanley)', icon: '🧊' },
  ],
  mascotas: [
    { id: 'kong-ansiedad', label: 'Juguetes KONG & Ansiedad al Comer', icon: '🦴' },
    { id: 'comederos', label: 'Comederos & Fuentes Inteligentes', icon: '🥣' },
    { id: 'gps', label: 'Localizadores GPS & Seguridad', icon: '📍' },
    { id: 'camas', label: 'Camas Ortopédicas & Relax', icon: '🛏️' },
    { id: 'juguetes', label: 'Juguetes Interactivos & Puzzles', icon: '🎾' },
    { id: 'viaje', label: 'Transportines & Fundas de Coche', icon: '🚙' },
    { id: 'gadgets', label: 'Cámaras con Dispensador & Cepillos', icon: '📹' },
  ],
  halloween: [
    { id: 'disfraces', label: 'Disfraces Terror & Cosplay', icon: '👻' },
    { id: 'decoracion', label: 'Decoración de Terror & Telarañas', icon: '🕷️' },
    { id: 'luces-calabaza', label: 'Calabazas LED & Iluminación', icon: '🕯️' },
    { id: 'mascaras', label: 'Máscaras LED La Purga & Maquillaje FX', icon: '🎭' },
    { id: 'chuches', label: 'Caramelos Truco o Trato & Fiestas', icon: '🍬' },
  ],
  navidad: [
    { id: 'trenes', label: 'Trenes de Navidad para Árbol', icon: '🚂' },
    { id: 'decoracion', label: 'Decoración & Luces Navideñas', icon: '✨' },
    { id: 'adviento', label: 'Calendarios de Adviento 2026', icon: '📅' },
    { id: 'amigo-invisible', label: 'Regalos Amigo Invisible (<15 €)', icon: '🎁' },
    { id: 'jerseis-luces', label: 'Jerséis Navideños con Luces & Ropa', icon: '🦌' },
    { id: 'gourmet', label: 'Bombones & Cestas Gourmet', icon: '🍫' },
  ],
  'regalos-gta-6': [
    { id: 'juego', label: 'Juegos GTA VI / GTA V & Consolas', icon: '🎮' },
    { id: 'coleccion', label: 'Vinilos BSO, Libros & Coleccionismo', icon: '🏆' },
    { id: 'setup', label: 'Pósters GTA, Neón Vice City & Setup', icon: '💡' },
    { id: 'mandos', label: 'Mandos PS5 & Periféricos', icon: '🕹️' },
    { id: 'merch', label: 'Ropa, Tazas & Llaveros GTA', icon: '👕' },
  ],
  reacondicionados: [
    { id: 'portatiles', label: 'Ordenador & Accesorios', icon: '💻' },
    { id: 'smartphones', label: 'Smartphones & Telefonía', icon: '📱' },
    { id: 'audio', label: 'Electrónica & Fotografía', icon: '🎧' },
    { id: 'hogar', label: 'Hogar, Cocina y Jardín', icon: '☕' },
    { id: 'bricolaje', label: 'Bricolaje & Herramientas', icon: '🛠️' },
    { id: 'juguetes', label: 'Juguetes & Juegos', icon: '🧸' },
    { id: 'bebe', label: 'Bebé', icon: '🍼' },
    { id: 'libros', label: 'Libros', icon: '📚' },
    { id: 'deportes', label: 'Deportes y aire libre', icon: '⌚' },
    { id: 'musica', label: 'Instrumentos musicales', icon: '🎙️' },
    { id: 'moda', label: 'Zapatos & Complementos', icon: '🥾' },
    { id: 'gaming', label: 'Videojuegos & Consolas', icon: '🎮' },
    { id: 'motor', label: 'Coche & Moto', icon: '🚗' },
    { id: 'salud', label: 'Salud & Cuidado personal', icon: '✨' },
    { id: 'oficina', label: 'Productos de oficina', icon: '🖨️' },
    { id: 'mascotas', label: 'Productos para mascotas', icon: '🐾' },
  ],
};

export const PASSION_HUB_FILTERS_MAP: Record<string, PassionHubFilterItem[]> =
  Object.fromEntries(
    Object.entries(RAW_HUB_CATEGORIES).map(([hubSlug, cats]) => [
      hubSlug,
      cats.map((c) => ({
        hubSlug,
        id: c.id,
        slug: slugify(c.label),
        label: c.label,
        icon: c.icon,
      })),
    ])
  );

export function getPassionHubFilterList(hubSlug: string): PassionHubFilterItem[] {
  return PASSION_HUB_FILTERS_MAP[hubSlug] || [];
}

export function resolvePassionHubFilter(
  hubSlug: string,
  filterSlug: string
): PassionHubFilterItem | undefined {
  const list = PASSION_HUB_FILTERS_MAP[hubSlug];
  if (!list) return undefined;
  return list.find((item) => item.slug === filterSlug || item.id === filterSlug);
}
