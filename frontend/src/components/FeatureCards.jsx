import { motion } from 'framer-motion';
import {
  Layers,
  Sparkles,
  Database,
  ShieldCheck,
  Smartphone,
  Sliders,
} from 'lucide-react';
import { featureCards } from '../data/siteContent';

const iconMap = {
  Layers,
  Sparkles,
  Database,
  ShieldCheck,
  Smartphone,
  Sliders,
};

export default function FeatureCards() {
  return (
    <section id="features" className="py-20 sm:py-24 bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            Core Capabilities
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Everything You Need, Nothing You Don&apos;t
          </h2>
          <p className="mt-4 text-base text-slate-600">
            Cleanly engineered building blocks ready to be tailored to your next case study.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featureCards.map((card, index) => {
            const Icon = iconMap[card.icon] || Layers;
            return (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                className="group rounded-2xl border border-slate-200/80 bg-white p-7 shadow-sm transition-all hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-slate-900">{card.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {card.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
