import Link from 'next/link';
import { Header, Footer } from '../../components/Chrome';
import { Waitlist } from '../../components/Waitlist';
import { publicConfig } from '../../lib/signup.mjs';

export const metadata = { title: 'Sign up for Lommi', description: 'Join the Lommi email list for product reveals, build notes, and pre-order news. Free to join, with no account to create.', alternates: { canonical: '/signup' } };

export default async function Signup({ searchParams }: { searchParams: Promise<{ interest?: string }> }) {
  const config = publicConfig();
  const interest = (await searchParams).interest === 'preorder' ? 'preorder' : 'updates';
  return <><Header /><main id="main" className="wrap conversion-main">
    <Link className="back-link" href="/">← Meet Lommi</Link>
    <section className="signup-layout"><div className="signup-story"><p className="eyebrow">A SEAT AT THE TABLE</p><h1>Be here for<br /><span>the beginning.</span></h1><p className="signup-intro">The next chapter of cooking is taking shape. Come along as we bring Lommi to life.</p>
      <ul className="benefits"><li><span aria-hidden="true">↗</span> First looks at the robot and Lommi OS</li><li><span aria-hidden="true">↗</span> Build notes from behind the scenes</li><li><span aria-hidden="true">↗</span> Pre-order announcements in your inbox</li></ul>
      <p className="tiny">Free to join · No account to create · Unsubscribe anytime</p>
      <div className="signup-preorder"><img src="/brand/lommi-symbol-forest.svg" width="38" height="38" alt="" /><div><p>Already picturing it in your kitchen?</p><Link href="/pre-order" className="text-link">Explore the Lommi pre-order ↗</Link></div></div>
    </div><Waitlist enabled={config.enabled} hosted={config.hosted} siteKey={config.siteKey} newsletterUrl={config.newsletterUrl} newsletterProvider={config.newsletterProvider} interest={interest} /></section>
  </main><Footer /></>;
}
