import type { ReactNode } from 'react';

const INK = '#1d1b3a';

interface Mark {
  color: string;
  drawing: ReactNode;
}

// One flat picture for each invented company: a bicycle, a ship, a copper spire, northern lights, an open sandwich.
const MARKS: Record<string, Mark> = {
  CYKL: {
    color: '#e0a722',
    drawing: (
      <>
        <g fill="none" stroke={INK} strokeWidth="4">
          <circle cx="17" cy="41" r="11" />
          <circle cx="47" cy="41" r="11" />
        </g>
        <path d="M17 41l8-17h17l5 17M25 24l7 17 10-17M17 41h15" fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
        <path d="M19 20h11M42 24l-2-9h8" fill="none" stroke={INK} strokeWidth="4" />
      </>
    ),
  },
  HAVN: {
    color: '#3a7bc8',
    drawing: (
      <>
        <rect x="20" y="16" width="10" height="16" fill="#f0c33c" />
        <rect x="32" y="22" width="12" height="10" fill="#fff" />
        <path d="M8 32h48l-8 16H16z" fill={INK} />
        <path d="M0 48h64v16H0z" fill="#bcd7f2" />
      </>
    ),
  },
  KOBR: {
    color: '#58b09c',
    drawing: (
      <>
        <path d="M32 4l7 26H25z" fill="#c8693a" />
        <rect x="21" y="30" width="22" height="12" fill={INK} />
        <path d="M14 42h36v22H14z" fill="#c8693a" />
        <path d="M27 64V54a5 5 0 0 1 10 0v10z" fill={INK} />
      </>
    ),
  },
  NLYS: {
    color: '#5b45b8',
    drawing: (
      <>
        <path d="M6 50C6 30 18 32 18 6h10c0 28-10 26-10 44z" fill="#7de0b4" />
        <path d="M24 50c0-20 12-18 12-44h10c0 28-10 26-10 44z" fill="#b9a8f5" />
        <path d="M42 50c0-20 12-18 12-44h10c0 28-10 26-10 44z" fill="#7de0b4" />
        <path d="M0 50h64v14H0z" fill={INK} />
      </>
    ),
  },
  SMRB: {
    color: '#c23a66',
    drawing: (
      <>
        <path d="M18 30a14 14 0 0 1 28 0z" fill="#fff" />
        <path d="M25 30a7 7 0 0 1 14 0z" fill="#f0c33c" />
        <rect x="8" y="30" width="48" height="6" fill="#7dbb6a" />
        <rect x="8" y="36" width="48" height="6" fill="#f6b8a4" />
        <rect x="8" y="42" width="48" height="11" fill={INK} />
      </>
    ),
  },
};

export const companyColor = (symbol: string) => MARKS[symbol]?.color ?? INK;

/** Decoration only: the company's name always stands next to it. */
export function CompanyMark({ symbol }: { symbol: string }) {
  return (
    <svg className="mark" viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" fill={companyColor(symbol)} />
      {MARKS[symbol]?.drawing}
    </svg>
  );
}
