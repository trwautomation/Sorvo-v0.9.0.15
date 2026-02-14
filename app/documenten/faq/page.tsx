import { Metadata } from 'next';
import Link from 'next/link';
import { BackButton } from '@/components/BackButton';

export const revalidate = 86400; // 24 hours - Static marketing page

export const metadata: Metadata = {
  title: 'Veelgestelde vragen',
  description: 'Veelgestelde vragen over bestellen, verzending en retourneren bij Sorvo',
};

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-linen">
      <div className="bg-linen border-b border-charcoal/[0.12]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <BackButton />
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        <h1 className="text-4xl font-bold text-graphite mb-8">Veelgestelde vragen</h1>

        <div className="prose prose-lg max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-semibold text-graphite mb-3">Hoe kan ik contact opnemen met Sorvo?</h2>
            <p className="text-graphite/80">
              Je kunt contact met ons opnemen via e-mail op{' '}
              <a href="mailto:info@sorvo.store" className="text-charcoal hover:underline font-medium">
                info@sorvo.store
              </a>{' '}
              of via ons{' '}
              <Link href="/contact" className="text-charcoal hover:underline font-medium">
                contactformulier
              </Link>.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-graphite mb-3">Leveren jullie wereldwijd?</h2>
            <p className="text-graphite/80">
              Nee. Wij verzenden momenteel uitsluitend binnen Nederland.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-graphite mb-3">Welke verzendkosten rekenen jullie?</h2>
            <ul className="list-disc pl-6 text-graphite/80 space-y-1 mt-2">
              <li>€3,49 per bestelling</li>
              <li>Gratis verzending bij bestellingen boven €50,-</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-graphite mb-3">Wanneer wordt mijn bestelling verwerkt?</h2>
            <p className="text-graphite/80">
              Bestellingen worden op dezelfde werkdag verwerkt zodra de betaling is ontvangen, mits de bestelling voor 21:00 is geplaatst.
            </p>
            <p className="text-graphite/80 mt-2">
              Bestellingen die na 21:00, in het weekend of op officiële feestdagen worden geplaatst, worden verwerkt op de eerstvolgende werkdag.
              Zodra je bestelling gereed is voor verzending, ontvang je een bevestigingsmail met de Track & Trace code.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-graphite mb-3">Hoe lang duurt het voordat ik mijn bestelling ontvang?</h2>
            <p className="text-graphite/80">
              De geschatte levertijd binnen Nederland is 7-20 werkdagen na verwerking.
            </p>
            <p className="text-graphite/80 mt-2">
              Dit betreft een indicatie. Vertragingen kunnen voorkomen door vervoerders, douanecontroles, piekperiodes of andere logistieke omstandigheden buiten onze invloedssfeer.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-graphite mb-3">Hoe kan ik mijn bestelling volgen?</h2>
            <p className="text-graphite/80">
              Na verzending ontvang je per e-mail een Track & Trace code.
              Het kan enkele werkdagen duren voordat de trackinginformatie actief of bijgewerkt is, afhankelijk van de vervoerder.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-graphite mb-3">Kan ik mijn bestelling wijzigen of annuleren?</h2>
            <p className="text-graphite/80">
              Neem zo snel mogelijk contact met ons op via{' '}
              <a href="mailto:info@sorvo.store" className="text-charcoal hover:underline font-medium">
                info@sorvo.store
              </a>{' '}
              of via ons{' '}
              <Link href="/contact" className="text-charcoal hover:underline font-medium">
                contactformulier
              </Link>{' '}
              als je een wijziging of annulering wilt aanvragen.
            </p>
            <p className="text-graphite/80 mt-2">
              Wij proberen hiermee te helpen, maar wijzigingen of annuleringen kunnen niet worden gegarandeerd zodra de verwerking is gestart. Zodra een bestelling is geaccepteerd en in behandeling is genomen, kan annuleren mogelijk niet meer.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-graphite mb-3">Wat als mijn pakket vertraagd is of zoek is geraakt?</h2>
            <p className="text-graphite/80">
              Alle vermelde levertijden zijn indicatief en niet gegarandeerd. Wij zijn niet aansprakelijk voor vertragingen die worden veroorzaakt door vervoerders, douaneafhandeling of andere omstandigheden buiten onze invloedssfeer.
            </p>
            <p className="text-graphite/80 mt-2">
              Indien je bestelling aanzienlijk vertraagd lijkt of mogelijk verloren is gegaan, neem dan contact met ons op via{' '}
              <a href="mailto:info@sorvo.store" className="text-charcoal hover:underline font-medium">
                info@sorvo.store
              </a>{' '}
              of via ons{' '}
              <Link href="/contact" className="text-charcoal hover:underline font-medium">
                contactformulier
              </Link>.
              Wij starten dan een onderzoek bij de betrokken vervoerder of leverancier.
            </p>
            <p className="text-graphite/80 mt-2">
              Wanneer uit dit onderzoek blijkt dat het pakket definitief als verloren moet worden beschouwd, bieden wij in overleg met de klant een passende oplossing, zoals een vervangend product of een terugbetaling.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-graphite mb-3">Hoe kan ik een artikel retourneren?</h2>
            <p className="text-graphite/80">
              Je hebt het recht om je bestelling binnen 14 dagen na ontvangst te retourneren, zonder opgave van reden.
            </p>
            <p className="text-graphite/80 mt-2 font-semibold">Zo meld je een retour aan:</p>
            <ul className="list-disc pl-6 text-graphite/80 space-y-1 mt-2">
              <li>
                Neem binnen 14 dagen na ontvangst contact met ons op via ons{' '}
                <Link href="/contact" className="text-charcoal hover:underline font-medium">
                  contactformulier
                </Link> of via{' '}
                <a href="mailto:info@sorvo.store" className="text-charcoal hover:underline font-medium">
                  info@sorvo.store
                </a>.
              </li>
              <li>Voeg je factuur toe aan je verzoek. Feedback over de reden van retour is welkom, maar niet verplicht.</li>
              <li>Na contact ontvang je verdere instructies voor het retourneren.</li>
            </ul>
            <p className="text-graphite/80 mt-3 font-semibold">Belangrijk:</p>
            <ul className="list-disc pl-6 text-graphite/80 space-y-1 mt-2">
              <li>Retourkosten zijn voor rekening van de klant.</li>
              <li>De klant is verantwoordelijk voor het aanmaken van een verzendlabel bij een koeriersdienst.</li>
              <li>Artikelen moeten ongebruikt zijn en waar mogelijk in de originele verpakking worden geretourneerd.</li>
              <li>Retourzendingen zonder voorafgaande retouraanmelding worden niet geaccepteerd.</li>
              <li>Er worden geen kosten in rekening gebracht voor retourverwerking of herbevoorrading.</li>
            </ul>
            <p className="text-graphite/80 mt-3 font-semibold">Retouradres:</p>
            <p className="text-graphite/80 mt-1">
              Sorvo<br />
              Nieuwwijkstraat 48<br />
              6451 GB Schinveld<br />
              Nederland
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-graphite mb-3">Wat als het artikel defect, beschadigd of onjuist is geleverd?</h2>
            <p className="text-graphite/80">
              Controleer je bestelling direct na ontvangst. Is een artikel defect, beschadigd of onjuist geleverd, neem dan meteen contact met ons op via{' '}
              <a href="mailto:info@sorvo.store" className="text-charcoal hover:underline font-medium">
                info@sorvo.store
              </a>{' '}
              of via ons{' '}
              <Link href="/contact" className="text-charcoal hover:underline font-medium">
                contactformulier
              </Link>. Vermeld daarbij je bestelgegevens en voeg indien mogelijk duidelijke foto's toe, zodat wij de situatie correct kunnen beoordelen volgens ons{' '}
              <Link href="/documenten/retourbeleid" className="text-charcoal underline decoration-dotted hover:decoration-solid font-medium">
                retourbeleid
              </Link>.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-graphite mb-3">Wanneer ontvang ik mijn terugbetaling?</h2>
            <p className="text-graphite/80">
              Zodra wij het geretourneerde artikel hebben ontvangen, verwerken wij de terugbetaling binnen 5 werkdagen.
            </p>
            <p className="text-graphite/80 mt-2">
              De terugbetaling wordt uitgevoerd via dezelfde betaalmethode als waarmee de oorspronkelijke betaling is gedaan. Het kan daarna nog enige tijd duren voordat je bank of creditcardmaatschappij de terugbetaling zichtbaar verwerkt.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-graphite mb-3">Kunnen jullie een artikel omruilen?</h2>
            <p className="text-graphite/80">
              Nee, ruilen is niet mogelijk.
              De snelste manier om een ander product te ontvangen is door het huidige artikel te retourneren en, zodra de retour is geaccepteerd, een nieuwe bestelling te plaatsen.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
