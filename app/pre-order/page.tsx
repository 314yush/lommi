import Image from 'next/image';
import Link from 'next/link';
import { Header, Footer } from '../../components/Chrome';
import { PreorderOffer } from '../../components/PreorderOffer';
import { preorderConfig } from '../../lib/preorder.mjs';

export const metadata = { title: 'Pre-order Lommi', description: 'Make room for Lommi, the kitchen robot companion that brings your phone into the moment. Explore the pre-order and join for launch updates.', alternates: { canonical: '/pre-order' } };

export default function Preorder() {
  const offer = preorderConfig();
  return <><Header /><main id="main" className="wrap conversion-main">
    <Link className="back-link" href="/">← Meet Lommi</Link>
    <div className="checkout-layout">
      <div className="checkout-story"><p className="eyebrow">GOOD FOOD. BETTER COMPANY.</p><h1>A place on<br />your counter.</h1>
        <figure className="order-figure"><Image src="/images/lommi-phone-kitchen.webp" alt="Concept render of the Lommi robot, with a phone mounted on its articulated arm in a kitchen." width={1536} height={1024} sizes="(max-width: 760px) 100vw, 55vw" preload /><figcaption>Concept render · Design in development · Phone not included</figcaption></figure>
        <div className="order-story-details"><div><p className="eyebrow">YOUR PHONE, REIMAGINED</p><p>The camera and screen you already own, given a little presence beside you.</p></div><div><p className="eyebrow">THOUGHTFUL BY DESIGN</p><p>A companion for cooking, your favorite soundtrack, and more intentional meals.</p></div></div>
      </div>
      <PreorderOffer />
    </div>
    <section className="order-next" aria-labelledby="next-title"><div><p className="eyebrow">A CLEAR NEXT STEP</p><h2 id="next-title">What happens next?</h2></div><ol>
      <li><span>01</span><div><h3>{offer.enabled ? 'Review your pre-order.' : 'Get to know Lommi.'}</h3><p>{offer.enabled ? 'Check what you’re buying, the delivery estimate, and cancellation terms above.' : 'Explore the hardware concept and the Lommi OS experience we’re building.'}</p></div></li>
      <li><span>02</span><div><h3>{offer.enabled ? 'Pre-order in our Shopify store.' : 'Join for launch news.'}</h3><p>{offer.enabled ? 'Select the pre-order on our Shopify product page, then enter your shipping and payment details at checkout.' : 'Sign up for emails about development and the opening of pre-orders. No purchase or reservation is made.'}</p></div></li>
      <li><span>03</span><div><h3>{offer.enabled ? 'Follow the build.' : 'Decide when it’s ready.'}</h3><p>{offer.enabled ? 'Keep your receipt. We’ll use your order email for delivery and essential order updates.' : 'Review the $119 USD full pre-order offer and estimated 6–8 week delivery. We’ll confirm shipping and cancellation terms before payment opens.'}</p></div></li>
    </ol></section>
    <div className="order-questions"><h3>A question before you decide?</h3><Link href="/#questions" className="text-link">Read the product FAQ ↗</Link><Link href="/contact" className="text-link">Contact Lommi ↗</Link></div>
  </main><Footer /></>;
}
