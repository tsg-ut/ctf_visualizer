'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { TeamInfo } from '@ctf-visualizer/shared';
import { getTeamColor, getTeamInitials } from '@/lib/colors';

interface SidebarProps {
  teams: TeamInfo[];
}

export function Sidebar({ teams }: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: 'Dashboard', icon: '📊' },
    { href: '/teams', label: 'Teams', icon: '👥' },
    { href: '/solves', label: 'Solve Matrix', icon: '🧩' },
    { href: '/history', label: 'History', icon: '📜' },
  ];

  const sortedTeams = [...teams].sort((a, b) => b.score - a.score);

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-title">TSG CTF 2026</div>
        <div className="sidebar-subtitle">Live Visualizer</div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`sidebar-nav-item ${pathname === item.href ? 'active' : ''}`}
          >
            <span className="sidebar-nav-icon">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="sidebar-rankings">
        <div className="sidebar-rankings-title">Rankings</div>
        {sortedTeams.map((team, index) => (
          <Link
            key={team.id}
            href={`/teams/${team.id}`}
            className="ranking-item"
          >
            <span className="ranking-position">{index + 1}</span>
            <div
              className="ranking-avatar"
              style={{ background: getTeamColor(index) }}
            >
              {getTeamInitials(team.name)}
            </div>
            <div className="ranking-info">
              <div className="ranking-name">{team.name}</div>
              <div className="ranking-score">{team.score} pts</div>
            </div>
          </Link>
        ))}
      </div>
    </aside>
  );
}
