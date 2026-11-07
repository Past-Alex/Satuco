import { motion } from 'motion/react';
import { Flame, Wind, Sparkles, Clock, Thermometer } from 'lucide-react';
import { BAKING_TIPS } from '../data/restaurantData';
import { useCustomization } from '../context/CustomizationContext';

export default function BakingGuideSection() {
  const { state } = useCustomization();

  return (
    <section id="guia-horno" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-[#faf7f2] via-[#f5efe6] to-[#ede4d5] border border-[#ded2be] shadow-xl shadow-[#543d2b]/5"
      >
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#f2ebd9] border border-[#ded2be] text-xs font-serif uppercase tracking-widest text-[#543d2b] mb-3">
            <Flame className="w-3.5 h-3.5 text-[#8c6f50]" />
            <span>Guía de Degustación & Regenerado</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif text-[#543d2b] mb-3 font-normal">
            El Secreto del Crujiente Perfecto en su Mesa
          </h2>
          <p className="text-xs sm:text-sm text-[#6b5844] font-sans">
            Tanto si recibe sus creaciones horneadas como en cofre de conservación en frío, siga las indicaciones de nuestro atelier:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BAKING_TIPS.map((tip, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.7, delay: idx * 0.12, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -5 }}
              className="p-7 rounded-3xl bg-white border border-[#ded2be] shadow-xs hover:shadow-xl hover:border-[#8c6f50] transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-2xl bg-[#faf7f2] text-[#8c6f50] border border-[#ded2be] flex items-center justify-center font-bold">
                    {idx === 0 ? <Flame className="w-5 h-5" /> : idx === 1 ? <Wind className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="text-base font-serif font-bold text-[#543d2b]">{tip.method}</h3>
                    <div className="flex items-center gap-2 text-[11px] text-[#7a6a58]">
                      <span className="flex items-center gap-1 font-serif"><Thermometer className="w-3 h-3 text-[#8c6f50]" />{tip.temperature}</span>
                      <span>·</span>
                      <span className="flex items-center gap-1 font-serif"><Clock className="w-3 h-3 text-[#8c6f50]" />{tip.time}</span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#6b5844] leading-relaxed mb-4 font-sans">
                  {tip.instructions}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#faf7f2] border border-[#ded2be] text-[11px] text-[#543d2b] font-serif">
                💡 <strong className="text-[#8c6f50]">Consejo {state.restaurantInfo.name}:</strong> {tip.proTip}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
