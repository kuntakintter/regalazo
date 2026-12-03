import HomeCatalogView from '@/components/HomeCatalogView';

export const revalidate = 3600;

function getServerMadridDaySeed(): number {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Madrid',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    const numeric = Number(parts.replace(/-/g, ''));
    return Number.isFinite(numeric) && numeric > 0 ? numeric : 20261203;
  } catch {
    return 20261203;
  }
}

export default function HomePage() {
  return <HomeCatalogView initialDaySeed={getServerMadridDaySeed()} />;
}
