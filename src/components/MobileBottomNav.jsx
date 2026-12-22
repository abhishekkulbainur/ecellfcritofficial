import { CalendarDays, Home, Mail, Rocket, Users } from 'lucide-react';
import useActiveSection from '../hooks/useActiveSection';

const allIds = ['home', 'about', 'initiatives', 'events', 'team', 'startups', 'sponsors', 'gallery', 'join', 'contact'];

const items = [
  { id: 'home', label: 'Home', icon: Home, match: ['home', 'about', 'initiatives'] },
  { id: 'events', label: 'Events', icon: CalendarDays, match: ['events', 'gallery'] },
  { id: 'startups', label: 'Startups', icon: Rocket, match: ['startups', 'sponsors', 'team'] },
  { id: 'join', label: 'Join', icon: Users, match: ['join'] },
  { id: 'contact', label: 'Contact', icon: Mail, match: ['contact'] },
];

export default function MobileBottomNav() {
  const active = useActiveSection(allIds);

  return (
    <nav className="bottom-nav" aria-label="Quick navigation">
      <ul className="bottom-nav__list">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.match.includes(active);
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={`bottom-nav__link${isActive ? ' is-active' : ''}`}
                aria-current={isActive ? 'true' : undefined}
              >
                <span className="bottom-nav__icon">
                  <Icon size={19} strokeWidth={isActive ? 2.3 : 1.8} aria-hidden="true" />
                </span>
                <span className="bottom-nav__label">{item.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
