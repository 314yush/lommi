import type { ReactNode } from 'react';
import Link from 'next/link';
import { Header, Footer } from './Chrome';
export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return <><Header /><main id="main" className="legal-page wrap"><Link className="text-link" href="/">← Back to Lommi</Link><p className="eyebrow">LOMMI / WEBSITE INFORMATION</p><h1>{title}</h1><div className="legal-content">{children}</div></main><Footer /></>;
}
