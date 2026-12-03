import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Carta a los Reyes Magos Online Gratis (Imprimir 2027)',
  description:
    'Escribe gratis tu carta oficial a los Reyes Magos (Melchor, Gaspar y Baltasar) online sin registro. Elige todos los juguetes ilustrados que quieras, descárgala para imprimir o envíala por WhatsApp.',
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
      {children}
    </>
  );
}
