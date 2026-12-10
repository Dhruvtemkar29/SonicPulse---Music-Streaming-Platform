import { Compass } from 'lucide-react';
import { footerContent, siteConfig } from '../data/siteContent';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-sm">
            <a href="#" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <Compass className="h-4 w-4" />
              </div>
              <span className="text-base font-bold text-slate-900">{siteConfig.brandName}</span>
            </a>
            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              {footerContent.description}
            </p>
          </div>

          <nav className="flex flex-wrap gap-6">
            {footerContent.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-10 border-t border-slate-100 pt-6 text-center text-xs text-slate-500 sm:text-left">
          {footerContent.copyright}
        </div>
      </div>
    </footer>
  );
}
