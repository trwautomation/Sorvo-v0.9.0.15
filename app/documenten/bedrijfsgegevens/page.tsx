import { Metadata } from 'next';
import { BackButton } from '@/components/BackButton';

export const revalidate = 86400; // 24 hours - Static marketing page

export const metadata: Metadata = {
  title: 'Bedrijfsgegevens',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    noarchive: true,
    noimageindex: true,
    nosnippet: true,
  },
};

export default function CompanyDetailsPage() {
  return (
    <div className="min-h-[90vh] bg-linen">
      <div className="bg-linen border-b border-charcoal/[0.12]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <BackButton />
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        <h1 className="text-4xl font-bold text-graphite mb-8">Bedrijfsgegevens</h1>

        <div className="bg-white rounded-lg border border-charcoal/[0.12] shadow-sm p-8">
          <ul className="space-y-4 text-graphite/80 text-lg">
            <li className="flex">
              <span className="font-semibold mr-2">•</span>
              <div>
                <span className="font-semibold">Handelsnaam:</span> Sorvo
              </div>
            </li>
            <li className="flex">
              <span className="font-semibold mr-2">•</span>
              <div>
                <span className="font-semibold">E-mail:</span>{' '}
                <a href="mailto:info@sorvo.store" className="text-charcoal hover:underline underline-offset-2 transition-colors">
                  info@sorvo.store
                </a>
              </div>
            </li>
            <li className="flex">
              <span className="font-semibold mr-2">•</span>
              <div>
                <span className="font-semibold">Adres:</span> Nieuwwijkstraat 48, 6451 GB Schinveld, Nederland
              </div>
            </li>
            <li className="flex">
              <span className="font-semibold mr-2">•</span>
              <div>
                <span className="font-semibold">BTW-nummer:</span> NL004660123B20
              </div>
            </li>
            <li className="flex">
              <span className="font-semibold mr-2">•</span>
              <div>
                <span className="font-semibold">KvK-nummer:</span> 91655722
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
