import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ShieldCheck, Star, Users, Gift, Heart, CheckCircle2, ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Sobre Nosotros | Quiénes Somos y Cómo Elegimos Regalos',
  description:
    'Conoce el equipo editorial detrás de Un Buen Regalo (unbuenregalo.es), nuestro criterio de selección de productos (4.5★+ verificados) y nuestras herramientas gratuitas para familias y grupos.',
  alternates: {
    canonical: 'https://www.unbuenregalo.es/sobre-nosotros',
  },
  openGraph: {
    title: 'Sobre Nosotros | Un Buen Regalo (unbuenregalo.es)',
    description:
      'Cómo analizamos y seleccionamos regalos originales en España y por qué nuestras herramientas de Carta a Papá Noel, Reyes Magos y Votación en Grupo son 100% gratis.',
    url: 'https://www.unbuenregalo.es/sobre-nosotros',
    siteName: 'Un Buen Regalo',
    locale: 'es_ES',
    type: 'website',
  },
};

export default function SobreNosotrosPage() {
  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'Sobre Un Buen Regalo',
    url: 'https://www.unbuenregalo.es/sobre-nosotros',
    inLanguage: 'es-ES',
    mainEntity: {
      '@type': 'Organization',
      name: 'Un Buen Regalo',
      url: 'https://www.unbuenregalo.es',
      logo: 'https://www.unbuenregalo.es/logo-square.png',
      sameAs: [
        'https://www.instagram.com/un_buenregalo/',
        'https://www.youtube.com/@UnBuenRegalo',
        'https://es.pinterest.com/unbuenregalo/',
        'https://www.tiktok.com/@unbuenregalo',
      ],
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f1f3f6] text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }}
      />

      <Header currentTheme="classic" />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <header className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-xs space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-black uppercase tracking-wider">
            <Heart className="w-3.5 h-3.5 fill-indigo-600 text-indigo-600" aria-hidden="true" />
            <span>Proyecto Editorial Independiente en España</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
            Sobre Un Buen Regalo (unbuenregalo.es)
          </h1>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
            <strong>Un Buen Regalo</strong> nace en España con una misión práctica: ahorrarte horas
            buscando qué regalar en Amazon y evitar las típicas discusiones interminables en grupos
            de WhatsApp cuando toca comprar un regalo entre varios o preparar la lista de Navidad y
            Reyes Magos en familia.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <Star className="w-5 h-5 fill-amber-500 text-amber-500" aria-hidden="true" />
            </div>
            <h2 className="text-base font-black text-slate-900">Filtro real de calidad</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Priorizamos productos con nota media igual o superior a <strong>4,5 estrellas</strong>,
              cientos o miles de reseñas verificadas y stock real en España, descartando copias de
              baja calidad.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <Gift className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="text-base font-black text-slate-900">Herramientas 100% gratis</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Creamos utilidades gratuitas sin registro ni spam: la{' '}
              <Link href="/carta-papa-noel" className="text-indigo-700 font-bold hover:underline">
                Carta a Papá Noel
              </Link>
              , la{' '}
              <Link href="/carta-reyes-magos" className="text-indigo-700 font-bold hover:underline">
                Carta a los Reyes Magos
              </Link>{' '}
              y la{' '}
              <Link href="/votar" className="text-indigo-700 font-bold hover:underline">
                Votación de regalos por WhatsApp
              </Link>
              .
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-800 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="text-base font-black text-slate-900">Transparencia total</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Participamos en el Programa de Afiliados de Amazon ES. Si compras a través de un
              enlace, Amazon nos asigna una pequeña comisión <strong>sin ningún coste extra</strong>{' '}
              para ti.
            </p>
          </div>
        </section>

        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-4">
          <h2 className="text-xl sm:text-2xl font-black text-slate-950">
            Cómo revisamos y actualizamos cada recomendación
          </h2>
          <ul className="space-y-3 text-sm text-slate-700">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>Organización por edad real y presupuesto:</strong> separamos ideas por franjas
                concretas (bebés, infantil, adolescentes, jóvenes y adultos) y presupuestos clave
                como amigo invisible (&lt;15 € y &lt;20 €).
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>Revisión de imágenes y fichas:</strong> auditamos que cada tarjeta corresponda
                exactamente al producto enlazado y que los reacondicionados incluyan garantía oficial
                Amazon Renewed de 1 año.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>Privacidad primero:</strong> no exigimos crear cuenta ni pedimos correos para
                usar el catálogo, la carta ilustrada imprimible ni las votaciones por WhatsApp.
              </span>
            </li>
          </ul>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#131921] hover:bg-[#232f3e] text-white font-bold text-xs sm:text-sm transition-colors"
            >
              <span>Explorar catálogo de regalos</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href="/carta-reyes-magos"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ffd814] hover:bg-[#f7ca00] text-slate-950 font-black text-xs sm:text-sm transition-colors"
            >
              <Users className="w-4 h-4" aria-hidden="true" />
              <span>Probar la Carta a los Reyes Magos</span>
            </Link>
          </div>
        </section>
      </main>

      <Footer currentTheme="classic" />
    </div>
  );
}
