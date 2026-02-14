import { Metadata } from 'next';
import { Home, Sparkles, Package, Handshake } from 'lucide-react';
import { BackButton } from '@/components/BackButton';
import Link from 'next/link';

export const revalidate = 86400; // 24 hours - Static marketing page

export const metadata: Metadata = {
  title: 'Over Ons',
  description: 'Leer meer over Sorvo. Wij zijn een jonge Nederlandse online winkel met een duidelijke missie: beter wonen begint hier. Met zorgvuldig geselecteerde woonaccessoires en praktische home gadgets.',
};

export default function AboutPage() {
  const sections = [
    {
      title: 'Wie wij zijn',
      icon: Home,
      content: (
        <>
          <p className="leading-relaxed">
            Bij Sorvo draait alles om slimmer, comfortabeler en sfeervoller wonen. Wij zijn een jonge Nederlandse online winkel met een duidelijke missie: beter wonen begint hier. Met zorgvuldig geselecteerde woonaccessoires en praktische home gadgets helpen wij klanten hun woning op een eenvoudige manier te verbeteren.
          </p>
          <p className="leading-relaxed">
            Sorvo is gevestigd in Nederland en richt zich op de Nederlandse markt. Wij opereren volgens de geldende consumentenwetgeving en hechten veel waarde aan betrouwbaarheid, transparantie en duidelijke communicatie. Klanten moeten precies weten bij wie ze bestellen en wat ze kunnen verwachten.
          </p>
        </>
      ),
    },
    {
      title: 'Wat je bij Sorvo vindt',
      icon: Sparkles,
      content: (
        <>
          <p className="leading-relaxed">
            Onze collectie bestaat uit zorgvuldig geselecteerde producten die functionaliteit combineren met een moderne en tijdloze uitstraling. Of het nu gaat om sfeerverlichting, slimme opbergoplossingen of praktische gadgets voor dagelijks gebruik: bij Sorvo vindt u producten die zijn ontworpen om uw woonruimte écht te verbeteren.
          </p>
          <p className="leading-relaxed">
            Bij het samenstellen van ons assortiment letten wij nadrukkelijk op gebruiksgemak, kwaliteit en een eerlijke prijs-kwaliteitverhouding. Wij kiezen bewust voor producten die een duidelijke toegevoegde waarde hebben in huis.
          </p>
        </>
      ),
    },
    {
      title: 'Hoe wij werken',
      icon: Package,
      content: (
        <>
          <p className="leading-relaxed">
            Wij vinden het belangrijk dat u precies weet hoe een bestelling bij Sorvo verloopt. Bestellingen worden online geplaatst via onze webshop en vervolgens door ons verwerkt. Voor de opslag, verpakking en levering werken wij samen met gespecialiseerde en betrouwbare logistieke en fulfilmentpartners.
          </p>
          <p className="leading-relaxed">
            Uw bestelling wordt rechtstreeks bij u thuis geleverd via deze partners. Hierdoor kunnen wij een breed assortiment aanbieden zonder onnodige tussenstappen. De levertijden die op onze website worden vermeld zijn geschatte levertijden en kunnen per product verschillen, afhankelijk van herkomst, beschikbaarheid en verzendmethode.
          </p>
          <p className="leading-relaxed">
            Wij doen ons best om u vooraf zo duidelijk mogelijk te informeren, zodat u precies weet waar u aan toe bent. Mocht u alsnog vragen hebben over onze werkwijze, of over Sorvo in het algemeen, kunt u ons bereiken via het{' '}
            <Link href="/contact" className="text-charcoal hover:text-charcoal/80 underline underline-offset-2 transition-colors">
              contactformulier
            </Link>{' '}
            op onze website of per{' '}
            <a href="mailto:info@sorvo.store" className="text-charcoal hover:text-charcoal/80 underline underline-offset-2 transition-colors">
              email
            </a>.
          </p>
        </>
      ),
    },
    {
      title: 'Waarom Sorvo',
      icon: Handshake,
      content: (
        <>
          <p className="leading-relaxed">
            Klanttevredenheid staat bij Sorvo centraal. Wij streven naar een soepele bestelervaring, heldere communicatie en goede bereikbaarheid. Heeft u vragen over een product, uw bestelling of de levering, dan kunt u contact opnemen met onze klantenservice via het{' '}
            <Link href="/contact" className="text-charcoal hover:text-charcoal/80 underline underline-offset-2 transition-colors">
              contactformulier
            </Link>{' '}
            op de website of per{' '}
            <a href="mailto:info@sorvo.store" className="text-charcoal hover:text-charcoal/80 underline underline-offset-2 transition-colors">
              e-mail
            </a>.
          </p>
          <p className="leading-relaxed">
            Wij blijven ons assortiment en onze dienstverlening continu verbeteren. Zo bouwen wij stap voor stap aan een betrouwbare online winkel waar u met vertrouwen kunt bestellen en inspiratie opdoet voor een prettiger en beter ingericht huis.
          </p>
        </>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-linen">
      <div className="bg-linen border-b border-charcoal/[0.12]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <BackButton />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-4xl font-bold text-graphite mb-12">Over Ons</h1>

        <div className="space-y-8">
          {sections.map((section, index) => {
            const IconComponent = section.icon;
            return (
              <div
                key={index}
                className="bg-white border border-charcoal/[0.11] rounded-lg p-8 lg:p-10 shadow-sm"
              >
                <div className="flex items-start gap-4 mb-6">
                  <IconComponent className="w-7 h-7 text-charcoal flex-shrink-0 mt-1" />
                  <h2 className="text-2xl font-bold text-charcoal">{section.title}</h2>
                </div>

                <div className="space-y-4 text-graphite/80">
                  {section.content}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 bg-white border border-charcoal/[0.11] rounded-lg p-8 lg:p-10 shadow-sm">
          <h2 className="text-2xl font-bold text-charcoal mb-6 text-center">Volg ons</h2>
          <div className="flex items-center justify-center gap-6">
            <a
              href="https://www.facebook.com/61584729459848"
              target="_blank"
              rel="noopener noreferrer"
              className="text-graphite/70 hover:text-charcoal transition-colors"
              aria-label="Bezoek onze Facebook pagina"
            >
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </a>
            <a
              href="https://www.instagram.com/sorvo.store"
              target="_blank"
              rel="noopener noreferrer"
              className="text-graphite/70 hover:text-charcoal transition-colors"
              aria-label="Bezoek onze Instagram pagina"
            >
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </a>
            <a
              href="https://www.tiktok.com/@sorvo.store"
              target="_blank"
              rel="noopener noreferrer"
              className="text-graphite/70 hover:text-charcoal transition-colors"
              aria-label="Bezoek onze TikTok pagina"
            >
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
              </svg>
            </a>
          </div>
          <div className="mt-8 pt-6 border-t border-charcoal/[0.12] text-center">
            <Link
              href="/documenten/bedrijfsgegevens"
              className="text-graphite/70 hover:text-charcoal transition-colors underline decoration-graphite/40 hover:decoration-charcoal underline-offset-2"
            >
              Bedrijfsgegevens
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
