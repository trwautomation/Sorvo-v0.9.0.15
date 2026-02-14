import { Metadata } from 'next';
import { BackButton } from '@/components/BackButton';
import { getTermsOfService } from '@/lib/shopifyPolicies';

export const revalidate = 86400; // 24 hours - Static marketing page

export const metadata: Metadata = {
  title: 'Algemene voorwaarden',
  description: 'Sorvo algemene voorwaarden. Lees onze servicevoorwaarden, gebruikersovereenkomsten en beleidsregels voor het winkelen bij ons.',
  robots: {
    index: true,
    follow: true,
  },
};

export default async function TermsPage() {
  const policy = await getTermsOfService();

  if (!policy) {
    return (
      <div className="min-h-screen bg-linen">
        <div className="bg-linen border-b border-charcoal/[0.12]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <BackButton />
          </div>
        </div>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
          <h1 className="text-4xl font-bold text-graphite mb-8">Algemene voorwaarden</h1>
          <p className="text-graphite/80">
            De algemene voorwaarden zijn momenteel niet beschikbaar. Neem contact met ons op via{' '}
            <a href="mailto:support@sorvo.com" className="text-charcoal hover:underline font-medium">
              support@sorvo.com
            </a>{' '}
            voor meer informatie.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linen">
      <div className="bg-linen border-b border-charcoal/[0.12]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <BackButton />
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        <h1 className="text-4xl font-bold text-graphite mb-8">Algemene voorwaarden</h1>

        <div
          className="product-description"
          dangerouslySetInnerHTML={{ __html: policy.body }}
        />
      </div>
    </div>
  );
}
