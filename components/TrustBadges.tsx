import { RotateCcw, ShieldCheck, Truck } from 'lucide-react';

export function TrustBadges() {
  const badges = [
    {
      icon: RotateCcw,
      label: '14 Dagen Retour',
    },
    {
      icon: ShieldCheck,
      label: 'Veilige Betaling',
    },
    {
      icon: Truck,
      label: 'Verzending met Track & Trace',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
        {badges.map((badge) => {
          const Icon = badge.icon;
          return (
            <div
              key={badge.label}
              className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 bg-charcoal border border-charcoal/20 rounded-xl px-3 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-12 hover:-translate-y-0.5 hover:bg-charcoal/90 transition-all duration-150"
            >
              <Icon className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-linen flex-shrink-0" strokeWidth={1.5} />
              <span className="text-xs sm:text-sm lg:text-lg font-medium text-linen text-center sm:text-left">
                {badge.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
