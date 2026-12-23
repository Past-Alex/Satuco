import { BAKING_TIPS } from '../data/restaurantData';
import { Section, cardClass } from './ui';

export default function BakingGuideSection() {
  return (
    <Section id="guia-horno" copyKey="bakingGuide">
      <div className="grid md:grid-cols-3 gap-4">
        {BAKING_TIPS.map((tip) => (
          <article key={tip.method} className={`${cardClass} p-5 sm:p-6`}>
            <h3 className="font-sans text-lg font-bold leading-snug">{tip.method}</h3>
            <p className="mt-3 text-2xl font-extrabold tracking-tight">{tip.temperature}</p>
            <p className="text-base font-semibold">{tip.time}</p>
            <p className="mt-3 text-base leading-relaxed text-muted">{tip.instructions}</p>
            <p className="mt-3 pt-3 border-t border-line text-sm leading-relaxed">{tip.proTip}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}
