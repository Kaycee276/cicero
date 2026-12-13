import React from 'react';

interface SectionHeadingProps {
  numeral: string;
  eyebrow: string;
  title: string;
  lead?: string;
  id?: string;
  className?: string;
}

/** Shared "I · Integrate" style heading used by every landing section. */
export const SectionHeading: React.FC<SectionHeadingProps> = ({
  numeral,
  eyebrow,
  title,
  lead,
  id,
  className = '',
}) => (
  <div className={className}>
    <p className="font-mono text-xs uppercase tracking-[0.15em] text-[#3ecf8e]">
      {numeral} · {eyebrow}
    </p>
    <h2
      id={id}
      className="font-inscription mt-4 text-balance text-3xl font-semibold leading-[1.1] text-white sm:text-[2.75rem]"
    >
      {title}
    </h2>
    {lead && (
      <p className="mt-6 max-w-xl text-base leading-7 text-zinc-400 sm:text-[17px]">{lead}</p>
    )}
  </div>
);
