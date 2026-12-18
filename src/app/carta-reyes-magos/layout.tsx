import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Carta a los Reyes Magos Online Gratis (Imprimir 2027)',
  description:
    'Escribe gratis tu carta a los Reyes Magos (Melchor, Gaspar y Baltasar) online sin registro. Elige juguetes ilustrados e imprímela en 1 clic con Sello Real.',
  keywords: [
    'carta a los reyes magos',
    'carta a los reyes magos online gratis',
    'escribir carta a los reyes magos',
    'carta reyes magos para imprimir',
    'carta para los reyes magos para rellenar',
    'carta magica reyes magos',
    'carta reyes magos niños',
    'enviar carta a los reyes magos de oriente',
    'regalos reyes magos 2027',
    'juguetes reyes magos',
    'melchor gaspar baltasar carta',
  ],
  alternates: {
    canonical: 'https://www.unbuenregalo.es/carta-reyes-magos',
  },
  openGraph: {
    title: '👑 Carta Oficial a los Reyes Magos Online Gratis (Imprimir y Enviar)',
    description:
      'Carta mágica interactiva a Melchor, Gaspar y Baltasar con catálogo de +370 juguetes ilustrados. Gratis, sin registro y lista para imprimir.',
    url: 'https://www.unbuenregalo.es/carta-reyes-magos',
    siteName: 'Un Buen Regalo',
    locale: 'es_ES',
    type: 'website',
    images: [
      {
        url: 'https://www.unbuenregalo.es/og-cover.png',
        width: 1200,
        height: 630,
        alt: 'Carta Mágica a los Reyes Magos Online Gratis - Un Buen Regalo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: '👑 Carta a los Reyes Magos Online Gratis | Un Buen Regalo',
    description:
      'Redacta tu carta oficial a los Reyes Magos de Oriente con juguetes ilustrados e imprímela gratis.',
    images: ['https://www.unbuenregalo.es/og-cover.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function CartaReyesMagosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLdWebApp = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Carta Mágica a los Reyes Magos Online Gratis',
    url: 'https://www.unbuenregalo.es/carta-reyes-magos',
    applicationCategory: 'EntertainmentApplication',
    operatingSystem: 'All',
    inLanguage: 'es-ES',
    description:
      'Herramienta gratuita para que los niños escriban su carta a Melchor, Gaspar y Baltasar, seleccionen juguetes ilustrados del catálogo y la impriman o envíen por WhatsApp.',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'EUR',
    },
  };

  const jsonLdFaq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: '¿Cómo escribir y enviar la carta a los Reyes Magos online gratis?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Solo tienes que escribir el nombre del peque, su edad y su ciudad en la carta, elegir todos los juguetes ilustrados que quiera de nuestro catálogo y pulsar en Enviar mi carta a los Reyes Magos. Puedes imprimirla en PDF o compartir el enlace secreto por WhatsApp con abuelos y tíos sin registrarte.',
        },
      },
      {
        '@type': 'Question',
        name: '¿Se puede imprimir la carta para echarla al buzón real o dejarla bajo el árbol?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Sí. Al terminar la carta aparece el botón Imprimir / Guardar PDF que genera un diseño limpio con bordes de correo aéreo y los juguetes ilustrados listo para imprimir en casa.',
        },
      },
      {
        '@type': 'Question',
        name: '¿Hasta qué día se puede escribir la carta a los Reyes Magos?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'La herramienta está activa todos los días del año con cuenta atrás en directo hasta la Noche de Reyes (5 de enero), para que las familias puedan prepararla con antelación.',
        },
      },
    ],
  };

  const jsonLdHowTo = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'Cómo hacer e imprimir la Carta a los Reyes Magos online gratis en 3 pasos',
    description:
      'Crea, personaliza con Melchor, Gaspar o Baltasar e imprime en A4 la carta oficial a los Reyes Magos con Sello Real de Oriente en menos de 1 minuto y sin registro.',
    totalTime: 'PT1M',
    estimatedCost: {
      '@type': 'MonetaryAmount',
      currency: 'EUR',
      value: '0',
    },
    step: [
      {
        '@type': 'HowToStep',
        position: 1,
        name: 'Elige a tu Rey Mago favorito y personaliza la carta',
        text: 'Escribe el nombre, edad y ciudad del niño o niña, selecciona si va dirigida a Melchor, Gaspar o Baltasar y vota en el ranking en directo.',
      },
      {
        '@type': 'HowToStep',
        position: 2,
        name: 'Añade todos los deseos del catálogo ilustrado',
        text: 'Explora más de 370 juguetes y regalos filtrados por edad (0-3, 4-6, 7-9, 10-12 y +13 años) y pulsa para añadirlos con foto a la carta sin precios visibles.',
      },
      {
        '@type': 'HowToStep',
        position: 3,
        name: 'Envía a Oriente e imprime gratis con Sello Real',
        text: 'Pulsa Enviar carta para recibir la carta oficial con Sello Real de Oriente y bordes de correo aéreo lista para imprimir en casa o compartir por WhatsApp.',
      },
    ],
  };

  const jsonLdBreadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Inicio',
        item: 'https://www.unbuenregalo.es',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Carta a los Reyes Magos Gratis',
        item: 'https://www.unbuenregalo.es/carta-reyes-magos',
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebApp) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFaq) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBreadcrumbs) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdHowTo) }}
      />
      {children}
    </>
  );
}
