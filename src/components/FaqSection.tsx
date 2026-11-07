import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { soundFx } from '../utils/audioEffects';

export default function FaqSection() {
  const { state } = useCustomization();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    soundFx.playBoxDrop();
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <div className="text-center mb-10 sm:mb-14">
        <span 
          style={{ color: state.theme.accentGoldColor }}
          className="text-[10px] font-bold uppercase tracking-[0.25em] block mb-1"
        >
          ✦ Información & Protocolos
        </span>
        <h2 
          style={{ color: state.theme.textHeadingColor }}
          className="text-2xl sm:text-4xl font-serif mb-3 font-normal"
        >
          Preguntas Frecuentes de la Maison
        </h2>
        <p className="text-xs sm:text-sm text-[#7a6a58] font-sans">
          Detalles sobre nuestros envíos cuidados, conservación del hojaldre y salones privados.
        </p>
      </div>

      <div className="space-y-3 sm:space-y-3.5">
        {state.faqs.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div
              key={index}
              style={isOpen ? { borderColor: `${state.theme.primaryColor}55` } : undefined}
              className={`rounded-2xl bg-white border transition-colors duration-300 overflow-hidden ${
                isOpen ? 'shadow-md ring-1 ring-black/5' : 'border-[#ded2be] shadow-2xs'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleFaq(index)}
                className="w-full p-4 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-[#faf7f2]/80 transition-colors select-none"
                aria-expanded={isOpen}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span 
                    style={{ color: state.theme.primaryColor }}
                    className="font-serif text-xs sm:text-sm font-bold opacity-75 shrink-0"
                  >
                    0{index + 1}.
                  </span>
                  <span 
                    style={{ color: state.theme.textHeadingColor }}
                    className="text-sm sm:text-base font-serif font-normal"
                  >
                    {faq.q}
                  </span>
                </div>

                <motion.div
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1] }}
                  className="shrink-0 ml-2"
                >
                  <ChevronDown
                    style={{ color: state.theme.primaryColor }}
                    className="w-4 h-4 sm:w-4.5 sm:h-4.5"
                  />
                </motion.div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key="content"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{
                      height: 'auto',
                      opacity: 1,
                      transition: {
                        height: { duration: 0.38, ease: [0.25, 1, 0.5, 1] },
                        opacity: { duration: 0.28, delay: 0.08 },
                      },
                    }}
                    exit={{
                      height: 0,
                      opacity: 0,
                      transition: {
                        height: { duration: 0.3, ease: [0.25, 1, 0.5, 1] },
                        opacity: { duration: 0.2 },
                      },
                    }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 sm:px-6 pb-5 sm:pb-6 pt-2 text-xs sm:text-sm text-[#5c4f42] leading-relaxed border-t border-[#f0e7d8] bg-[#faf7f2]/70 font-sans">
                      <p className="pl-6 sm:pl-7 border-l-2 border-[#8c6f50]/30 py-0.5">
                        {faq.a}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
