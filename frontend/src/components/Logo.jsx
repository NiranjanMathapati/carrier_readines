import { Link } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';

export default function Logo({ light }) {
  return (
    <Link to="/" className={light ? 'logo light' : 'logo'}>
      <span><TrendingUp size={20} /></span> CareerReady
    </Link>
  );
}
