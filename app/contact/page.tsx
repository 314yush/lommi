import { LegalPage } from '../../components/LegalPage';
import { publicConfig } from '../../lib/signup.mjs';
export const metadata = { title: 'Contact', alternates: { canonical: '/contact' } };
export default function Contact() {
  const cfg = publicConfig();
  return <LegalPage title="Let’s talk kitchens."><p>Have a question about Lommi, a partnership idea, or something you’d love a cooking companion to help with?</p>{cfg.supportEmail ? <p><a className="button" href={`mailto:${cfg.supportEmail}`}>Email the Lommi team ↗</a></p> : <p className="legal-notice">Our public contact channel is being set up. We’ll publish it here when early access opens.</p>}{cfg.legalName && cfg.legalAddress && <p>{cfg.legalName}<br />{cfg.legalAddress}</p>}<h2>Already on the list?</h2><p>You can unsubscribe using the link in any Lommi update.</p>{cfg.newsletterUrl && <p><a href={cfg.newsletterUrl}>Manage or restart your subscription ↗</a></p>}</LegalPage>;
}
