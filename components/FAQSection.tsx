'use client';

import * as Accordion from '@radix-ui/react-accordion';
import { ChevronDown } from 'lucide-react';
import Link from 'next/link';

const faqs = [
  {
    question: 'Hoe kan ik contact opnemen met Sorvo?',
    answer: (
      <p>
        Je kunt contact met ons opnemen via e-mail op{' '}
        <a href="mailto:info@sorvo.store" className="text-charcoal hover:underline font-medium">
          info@sorvo.store
        </a>{' '}
        of via ons{' '}
        <Link href="/contact" className="text-charcoal hover:underline font-medium">
          contactformulier
        </Link>.
      </p>
    ),
  },
  {
    question: 'Leveren jullie wereldwijd?',
    answer: <p>Nee. Wij verzenden momenteel uitsluitend binnen Nederland.</p>,
  },
  {
    question: 'Welke verzendkosten rekenen jullie?',
    answer: (
      <ul className="list-disc pl-6 space-y-1">
        <li>€3,49 per bestelling</li>
        <li>Gratis verzending bij bestellingen boven €50,-</li>
      </ul>
    ),
  },
  {
    question: 'Wanneer wordt mijn bestelling verwerkt?',
    answer: (
      <>
        <p>
          Bestellingen worden op dezelfde werkdag verwerkt zodra de betaling is ontvangen, mits de bestelling voor 21:00 is geplaatst.
        </p>
        <p className="mt-2">
          Bestellingen die na 21:00, in het weekend of op officiële feestdagen worden geplaatst, worden verwerkt op de eerstvolgende werkdag.
          Zodra je bestelling gereed is voor verzending, ontvang je een bevestigingsmail met de Track & Trace code.
        </p>
      </>
    ),
  },
  {
    question: 'Hoe lang duurt het voordat ik mijn bestelling ontvang?',
    answer: (
      <>
        <p>
          De geschatte levertijd binnen Nederland is 7-20 werkdagen na verwerking.
        </p>
        <p className="mt-2">
          Dit betreft een indicatie. Vertragingen kunnen voorkomen door vervoerders, douanecontroles, piekperiodes of andere logistieke omstandigheden buiten onze invloedssfeer.
        </p>
      </>
    ),
  },
  {
    question: 'Hoe kan ik mijn bestelling volgen?',
    answer: (
      <p>
        Na verzending ontvang je per e-mail een Track & Trace code.
        Het kan enkele werkdagen duren voordat de trackinginformatie actief of bijgewerkt is, afhankelijk van de vervoerder.
      </p>
    ),
  },
  {
    question: 'Kan ik mijn bestelling wijzigen of annuleren?',
    answer: (
      <>
        <p>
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
        <p className="mt-2">
          Wij proberen hiermee te helpen, maar wijzigingen of annuleringen kunnen niet worden gegarandeerd zodra de verwerking is gestart. Zodra een bestelling is geaccepteerd en in behandeling is genomen, kan annuleren mogelijk niet meer.
        </p>
      </>
    ),
  },
  {
    question: 'Wat als mijn pakket vertraagd is of zoek is geraakt?',
    answer: (
      <>
        <p>
          Alle vermelde levertijden zijn indicatief en niet gegarandeerd. Wij zijn niet aansprakelijk voor vertragingen die worden veroorzaakt door vervoerders, douaneafhandeling of andere omstandigheden buiten onze invloedssfeer.
        </p>
        <p className="mt-2">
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
        <p className="mt-2">
          Wanneer uit dit onderzoek blijkt dat het pakket definitief als verloren moet worden beschouwd, bieden wij in overleg met de klant een passende oplossing, zoals een vervangend product of een terugbetaling.
        </p>
      </>
    ),
  },
  {
    question: 'Hoe kan ik een artikel retourneren?',
    answer: (
      <>
        <p>
          Je hebt het recht om je bestelling binnen 14 dagen na ontvangst te retourneren, zonder opgave van reden.
        </p>
        <p className="mt-2 font-semibold">Zo meld je een retour aan:</p>
        <ul className="list-disc pl-6 space-y-1 mt-2">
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
        <p className="mt-3 font-semibold">Belangrijk:</p>
        <ul className="list-disc pl-6 space-y-1 mt-2">
          <li>Retourkosten zijn voor rekening van de klant.</li>
          <li>De klant is verantwoordelijk voor het aanmaken van een verzendlabel bij een koeriersdienst.</li>
          <li>Artikelen moeten ongebruikt zijn en waar mogelijk in de originele verpakking worden geretourneerd.</li>
          <li>Retourzendingen zonder voorafgaande retouraanmelding worden niet geaccepteerd.</li>
          <li>Er worden geen kosten in rekening gebracht voor retourverwerking of herbevoorrading.</li>
        </ul>
        <p className="mt-3 font-semibold">Retouradres:</p>
        <p className="mt-1">
          Sorvo<br />
          Nieuwwijkstraat 48<br />
          6451 GB Schinveld<br />
          Nederland
        </p>
      </>
    ),
  },
  {
    question: 'Wat als het artikel defect, beschadigd of onjuist is geleverd?',
    answer: (
      <p>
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
    ),
  },
  {
    question: 'Wanneer ontvang ik mijn terugbetaling?',
    answer: (
      <>
        <p>
          Zodra wij het geretourneerde artikel hebben ontvangen, verwerken wij de terugbetaling binnen 5 werkdagen.
        </p>
        <p className="mt-2">
          De terugbetaling wordt uitgevoerd via dezelfde betaalmethode als waarmee de oorspronkelijke betaling is gedaan. Het kan daarna nog enige tijd duren voordat je bank of creditcardmaatschappij de terugbetaling zichtbaar verwerkt.
        </p>
      </>
    ),
  },
  {
    question: 'Kunnen jullie een artikel omruilen?',
    answer: (
      <p>
        Nee, ruilen is niet mogelijk.
        De snelste manier om een ander product te ontvangen is door het huidige artikel te retourneren en, zodra de retour is geaccepteerd, een nieuwe bestelling te plaatsen.
      </p>
    ),
  },
];

export function FAQSection() {
  return (
    <section className="py-16 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-graphite mb-4">
            Veelgestelde vragen
          </h2>
          <p className="text-lg text-graphite/70 max-w-2xl mx-auto">
            Vind snel antwoord op de meest gestelde vragen over bestellen, verzending en retourneren.
          </p>
        </div>

        <Accordion.Root type="single" collapsible>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              {faqs.slice(0, 6).map((faq, index) => (
                <Accordion.Item
                  key={index}
                  value={`item-${index}`}
                  className="bg-linen rounded-lg border border-charcoal/10 overflow-hidden transition-all hover:border-charcoal/20"
                >
                  <Accordion.Header>
                    <Accordion.Trigger className="w-full flex items-center justify-between px-6 py-5 text-left group">
                      <span className="text-lg font-semibold text-graphite pr-4">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className="w-5 h-5 text-charcoal transition-transform duration-300 group-data-[state=open]:rotate-180 flex-shrink-0"
                        aria-hidden
                      />
                    </Accordion.Trigger>
                  </Accordion.Header>
                  <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                    <div className="px-6 pb-5 text-graphite/80">
                      {faq.answer}
                    </div>
                  </Accordion.Content>
                </Accordion.Item>
              ))}
            </div>

            <div className="space-y-4">
              {faqs.slice(6).map((faq, index) => (
                <Accordion.Item
                  key={index + 6}
                  value={`item-${index + 6}`}
                  className="bg-linen rounded-lg border border-charcoal/10 overflow-hidden transition-all hover:border-charcoal/20"
                >
                  <Accordion.Header>
                    <Accordion.Trigger className="w-full flex items-center justify-between px-6 py-5 text-left group">
                      <span className="text-lg font-semibold text-graphite pr-4">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className="w-5 h-5 text-charcoal transition-transform duration-300 group-data-[state=open]:rotate-180 flex-shrink-0"
                        aria-hidden
                      />
                    </Accordion.Trigger>
                  </Accordion.Header>
                  <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                    <div className="px-6 pb-5 text-graphite/80">
                      {faq.answer}
                    </div>
                  </Accordion.Content>
                </Accordion.Item>
              ))}
            </div>
          </div>
        </Accordion.Root>
      </div>
    </section>
  );
}
