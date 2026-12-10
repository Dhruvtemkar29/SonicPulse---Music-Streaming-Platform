import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { infoSections } from '../data/siteContent';

export default function InfoSection() {
  return (
    <section id="overview" className="py-20 sm:py-24 bg-white border-y border-slate-200/70">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {infoSections.map((section) => (
          <div key={section.id} className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7"
            >
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                {section.eyebrow}
              </span>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                {section.title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                {section.description}
              </p>

              <ul className="mt-8 space-y-3.5">
                {section.points.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-indigo-600 mt-0.5" />
                    <span className="text-sm font-medium text-slate-700">{point}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-1">
                {section.stats.map((stat, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-6 shadow-sm"
                  >
                    <div className="text-3xl font-extrabold text-indigo-600">{stat.value}</div>
                    <div className="mt-1 text-sm font-medium text-slate-600">{stat.label}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        ))}
      </div>
    </section>
  );
}
