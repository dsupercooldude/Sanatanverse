import React from 'react';
import { LINEAGE_DOCUMENTATION, VEDIC_GLOSSARY } from '../data/taxonomy';

export const DocumentationView: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      {/* Header */}
      <div className="border-b border-[#D4AF37]/25 pb-6 space-y-2">
        <p className="text-xs uppercase tracking-widest text-[#C85A17] dark:text-[#E59A3C] font-medium">
          Grantha Documentation
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
          Vedic Glossary & Historical Parampara
        </h1>
        <p className="text-sm text-[#665649] dark:text-[#B0A394] max-w-2xl">
          Foundational Sanskrit hermeneutical terms, Vedic Swara accentuation standards, and the unbroken oral-to-commentarial lineage of Sanatan Dharma.
        </p>
      </div>

      {/* Vedic Glossary */}
      <section className="space-y-6">
        <h2 className="font-display text-3xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
          Core Terminological Glossary
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {VEDIC_GLOSSARY.map((entry) => (
            <div
              key={entry.term}
              className="rounded-xl border border-[#D4AF37]/30 bg-white/85 dark:bg-[#1B1613] p-5 space-y-2"
            >
              <div className="text-xs text-[#665649] dark:text-[#B0A394]">
                {entry.category}
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                  {entry.term}
                </h3>
                <span className="font-devanagari text-sm text-[#C85A17] dark:text-[#E59A3C]">
                  {entry.devanagari}
                </span>
              </div>
              <p className="text-xs text-[#665649] dark:text-[#B0A394] leading-relaxed">
                {entry.definition}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Historical Lineage */}
      <section className="space-y-6">
        <h2 className="font-display text-3xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
          Transmission Lineage (Parampara)
        </h2>
        <div className="divide-y divide-[#D4AF37]/25 rounded-xl border border-[#D4AF37]/30 bg-white/85 dark:bg-[#1B1613] overflow-hidden">
          {LINEAGE_DOCUMENTATION.map((node, index) => (
            <div key={node.era} className="p-6 grid md:grid-cols-12 gap-4 items-start">
              <div className="md:col-span-3 space-y-1">
                <div className="text-xs font-mono-tabular text-[#C85A17] dark:text-[#E59A3C]">
                  0{index + 1} · {node.era}
                </div>
                <div className="font-display text-xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                  {node.sampradaya}
                </div>
              </div>
              <div className="md:col-span-4 text-xs text-[#665649] dark:text-[#B0A394] space-y-1">
                <div>
                  <strong className="text-[#23170F] dark:text-[#F2ECE1]">Key Acharyas & Rishis:</strong>{' '}
                  {node.acharyas}
                </div>
                <div>
                  <strong className="text-[#23170F] dark:text-[#F2ECE1]">Primary Texts:</strong>{' '}
                  {node.foundationalTexts}
                </div>
              </div>
              <div className="md:col-span-5 text-sm text-[#665649] dark:text-[#B0A394] leading-relaxed">
                {node.overview}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
