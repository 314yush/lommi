import Link from 'next/link';
import { preorderConfig } from '../lib/preorder.mjs';

export function PreorderOffer({ compact = false }: { compact?: boolean }) {
  const offer = preorderConfig();
  return <div className={`preorder-offer${compact ? ' compact-offer' : ''}`}>
    <p className="eyebrow">{offer.enabled ? 'YOUR KITCHEN’S NEXT COMPANION' : 'THE FIRST CHAPTER · IN DEVELOPMENT'}</p>
    <h2>{compact ? 'Make room for a little future.' : 'Meet your new kitchen companion.'}</h2>
    <div className="offer-price"><span>{offer.price}</span><div>{offer.currency}<br />{offer.kind === 'deposit' ? 'deposit' : 'full pre-order price'}</div></div>
    <p className="offer-delivery">Estimated delivery: {offer.delivery}.</p>
    <p className="offer-description">A countertop robot with an articulated arm that holds your phone. Built around the Lommi OS cooking experience we’re developing.</p>
    <ul className="offer-inclusions"><li>Countertop robot base + articulated arm</li><li>Phone mount — bring your own phone</li><li>Cooking guidance, music, and meal insights in development</li></ul>
    {offer.enabled ? <>
      <dl className="order-details"><div><dt>Estimated delivery</dt><dd>{offer.delivery}</dd></div><div><dt>Shipping & taxes</dt><dd>{offer.shipping}</dd></div><div><dt>Cancellations & refunds</dt><dd>{offer.refunds}</dd></div>{offer.kind === 'deposit' && <div><dt>Remaining balance</dt><dd>{offer.balance}</dd></div>}</dl>
      <a className="button form-submit" href={compact ? '/pre-order' : offer.checkoutUrl}>{compact ? `Pre-order Lommi — ${offer.price}` : `Pre-order on Shopify — ${offer.price}`} <span aria-hidden="true">↗</span></a>
      <p className="form-footnote">{compact ? 'Review the offer and delivery details before payment.' : <>Continue to our Shopify store to select your pre-order and pay securely. No Lommi account needed. Review the <Link href="/terms#pre-orders">pre-order terms</Link> before continuing.</>}</p>
    </> : <>
      <p className="offer-availability">Checkout is opening soon. Supported phones, shipping costs, and cancellation terms will be confirmed before payment.</p>
      <Link className="button form-submit" href={compact ? '/pre-order' : '/signup?interest=preorder'}>{compact ? 'Explore the pre-order' : 'Get pre-order updates'} <span aria-hidden="true">↗</span></Link>
      <p className="form-footnote">No payment is taken today. The email list does not reserve a unit.</p>
    </>}
    {compact && <Link href="/signup" className="offer-secondary">Just browsing? Sign up for updates →</Link>}
  </div>;
}
