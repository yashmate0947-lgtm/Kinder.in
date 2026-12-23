import { Compass, Heart, MessageCircle, User } from 'lucide-react';
import { AppView } from '../types';

interface SidebarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  locationLabel: string;
  newMatchesCount: number;
  messagesCount: number;
}

interface NavItem {
  id: AppView;
  label: string;
  icon: typeof Compass;
  count?: number;
}

export function Sidebar({
  activeView,
  onSelectView,
  locationLabel,
  newMatchesCount,
  messagesCount,
}: SidebarProps) {
  const items: NavItem[] = [
    { id: 'discover', label: 'Discover', icon: Compass },
    { id: 'matches', label: 'Matches', icon: Heart, count: newMatchesCount },
    { id: 'messages', label: 'Messages', icon: MessageCircle, count: messagesCount },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <>
      {/* Desktop Slim Left Navigation Rail */}
      <aside className="hidden md:flex w-56 shrink-0 bg-surface border-r border-hairline min-h-screen sticky top-0 h-screen flex-col justify-between py-8 px-5">
        <div className="flex flex-col gap-10">
          <button
            type="button"
            onClick={() => onSelectView('discover')}
            className="px-3 flex items-center gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta rounded-md"
          >
            <span className="font-headline text-headline-md text-charcoal whitespace-nowrap shrink-0">
              findadate
            </span>
          </button>

          <nav aria-label="Primary navigation" className="flex flex-col gap-1.5">
            {items.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectView(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-full transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta ${
                    isActive
                      ? 'bg-terracotta-tint text-on-terracotta-tint'
                      : 'text-warm-gray hover:text-charcoal hover:bg-surface-muted'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      size={18}
                      strokeWidth={1.75}
                      className={isActive ? 'text-terracotta-deep' : ''}
                      fill={isActive && item.id === 'matches' ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                    <span className="font-body text-label-lg whitespace-nowrap shrink-0">
                      {item.label}
                    </span>
                  </span>
                  {item.count !== undefined && item.count > 0 && (
                    <span
                      className={`font-body text-label-sm tabular-nums ${
                        isActive ? 'text-terracotta-deep' : 'text-warm-gray'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="px-3">
          <p className="font-body text-label-sm text-warm-gray truncate">
            {locationLabel || 'San Francisco'}
          </p>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar (<= 64px height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-surface/95 backdrop-blur-sm border-t border-hairline flex items-center justify-around px-2"
      >
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 px-4 py-1.5 rounded-full transition-colors duration-state-change ease-state-change ${
                isActive ? 'text-terracotta-deep' : 'text-warm-gray'
              }`}
            >
              <Icon
                size={19}
                strokeWidth={1.75}
                fill={isActive && item.id === 'matches' ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span className="font-body text-[11px] font-medium whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
