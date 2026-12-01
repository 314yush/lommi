import Link from 'next/link';
import { LegalPage } from '../components/LegalPage';
export default function NotFound() { return <LegalPage title="A little off the menu."><p>We couldn’t find that page.</p><Link className="button" href="/">Back to Lommi ↗</Link></LegalPage>; }
