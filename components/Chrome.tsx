import Link from 'next/link';

export function Header() {
  return <header className="site-header wrap">
    <Link href="/" className="brand" aria-label="Lommi home"><img src="/brand/lommi-lockup-forest.svg" width="150" height="42" alt="lommi" /></Link>
    <nav aria-label="Main navigation"><Link href="/#companion">The companion</Link><Link href="/#lommi-os">Lommi OS</Link><Link href="/#questions">Questions</Link></nav>
    <div className="header-actions"><Link className="header-signup" href="/signup">Sign up</Link><Link className="button button-small" href="/pre-order">Pre-order Lommi <span aria-hidden="true">↗</span></Link></div>
  </header>;
}

export function Footer() {
  return <footer className="site-footer wrap">
    <div><Link href="/" aria-label="Lommi home"><img src="/brand/lommi-lockup-forest.svg" width="150" height="42" alt="lommi" /></Link><p>A little more intention.<br />A little more company.</p></div>
    <div className="footer-right"><nav aria-label="Footer navigation"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/contact">Contact</Link></nav><p>© {new Date().getFullYear()} Lommi. Made for everyday life.</p></div>
  </footer>;
}
