'use client';

import { useState } from 'react';
import { Mail, Send } from 'lucide-react';
import { FormResultModal } from './FormResultModal';

export function ContactFormSection() {
  const [formData, setFormData] = useState({
    naam: '',
    email: '',
    onderwerp: '',
    categorie: '',
    bericht: '',
  });
  const [modalState, setModalState] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const form = e.target as HTMLFormElement;
      const formDataToSend = new FormData(form);

      const response = await fetch('/netlify-forms.html', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(formDataToSend as any).toString(),
      });

      if (response.ok) {
        setModalState('success');
        setFormData({ naam: '', email: '', onderwerp: '', categorie: '', bericht: '' });
      } else {
        setModalState('error');
      }
    } catch {
      setModalState('error');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const inquiryTypes = [
    'Product gerelateerd',
    'Bestelling en betaling',
    'Verzending en levering',
    'Retourneren en terugbetaling',
    'Overige vragen',
  ];

  return (
    <section className="py-16 lg:py-24 bg-linen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-charcoal mb-4">Neem contact op</h2>
          <p className="text-lg text-graphite/70 max-w-2xl mx-auto">
            Heb je een vraag of hulp nodig? Wij helpen je graag. Stuur ons een bericht en we nemen zo snel mogelijk contact met je op.
          </p>
        </div>

        <div className="bg-white border border-charcoal/[0.11] rounded-lg p-8 lg:p-10 shadow-sm">
          <form onSubmit={handleSubmit} name="contact" method="POST" data-netlify="true" data-netlify-honeypot="bot-field" className="space-y-6">
            <input type="hidden" name="form-name" value="contact" />

            {/* Honeypot field for spam protection */}
            <div className="hidden">
              <label>
                Don't fill this out if you're human: <input name="bot-field" />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label htmlFor="naam" className="block text-sm font-medium text-charcoal mb-2">
                  Naam *
                </label>
                <input
                  type="text"
                  id="naam"
                  name="naam"
                  value={formData.naam}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-md border border-charcoal/[0.2] bg-white text-graphite placeholder:text-graphite/40 focus:outline-none focus:ring-2 focus:ring-sage/40 focus:border-sage transition-all"
                  placeholder="Je naam"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-charcoal mb-2">
                  E-mail *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-md border border-charcoal/[0.2] bg-white text-graphite placeholder:text-graphite/40 focus:outline-none focus:ring-2 focus:ring-sage/40 focus:border-sage transition-all"
                  placeholder="je.email@voorbeeld.nl"
                />
              </div>
            </div>

            <div>
              <label htmlFor="categorie" className="block text-sm font-medium text-charcoal mb-2">
                Type vraag
              </label>
              <select
                id="categorie"
                name="categorie"
                value={formData.categorie}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-md border border-charcoal/[0.2] bg-white text-graphite focus:outline-none focus:ring-2 focus:ring-sage/40 focus:border-sage transition-all"
              >
                <option value="">Selecteer een categorie</option>
                {inquiryTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="onderwerp" className="block text-sm font-medium text-charcoal mb-2">
                Onderwerp *
              </label>
              <input
                type="text"
                id="onderwerp"
                name="onderwerp"
                value={formData.onderwerp}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-md border border-charcoal/[0.2] bg-white text-graphite placeholder:text-graphite/40 focus:outline-none focus:ring-2 focus:ring-sage/40 focus:border-sage transition-all"
                placeholder="Korte omschrijving van je vraag"
              />
            </div>

            <div>
              <label htmlFor="bericht" className="block text-sm font-medium text-charcoal mb-2">
                Bericht *
              </label>
              <textarea
                id="bericht"
                name="bericht"
                value={formData.bericht}
                onChange={handleChange}
                required
                rows={6}
                className="w-full px-4 py-3 rounded-md border border-charcoal/[0.2] bg-white text-graphite placeholder:text-graphite/40 focus:outline-none focus:ring-2 focus:ring-sage/40 focus:border-sage transition-all resize-none"
                placeholder="Geef zoveel mogelijk details..."
              />
            </div>

            <button
              type="submit"
              className="w-full bg-charcoal text-linen px-8 py-4 rounded-md text-lg font-medium hover:bg-charcoal/90 focus:outline-none focus:ring-2 focus:ring-sage/40 focus:ring-offset-2 transition-all flex items-center justify-center gap-2"
            >
              <Send className="w-5 h-5" />
              Bericht versturen
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-charcoal/[0.12]">
            <div className="flex items-center justify-center gap-3 text-graphite/70">
              <Mail className="w-5 h-5" />
              <a
                href="mailto:info@sorvo.store"
                className="hover:text-charcoal transition-colors font-medium"
              >
                info@sorvo.store
              </a>
            </div>
            <p className="text-center text-sm text-graphite/60 mt-3">
              We reageren doorgaans binnen 24-48 uur
            </p>
          </div>
        </div>
      </div>

      <FormResultModal state={modalState} onClose={() => setModalState('idle')} />
    </section>
  );
}
