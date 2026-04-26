'use client';

import type { TeamInfo, ChallengeInfo, SolveInfo } from '@ctf-visualizer/shared';
import { getTeamColor, getTeamInitials, getCategoryColor } from '@/lib/colors';

interface SolveMatrixProps {
  teams: TeamInfo[];
  challenges: ChallengeInfo[];
  solves: SolveInfo[];
}

interface CategoryGroup {
  category: string;
  challenges: ChallengeInfo[];
}

export function SolveMatrix({ teams, challenges, solves }: SolveMatrixProps) {
  // チャレンジをカテゴリでグルーピング
  const categoryGroups: CategoryGroup[] = [];
  const categoryMap = new Map<string, ChallengeInfo[]>();

  for (const challenge of challenges) {
    if (!categoryMap.has(challenge.category)) {
      categoryMap.set(challenge.category, []);
    }
    categoryMap.get(challenge.category)!.push(challenge);
  }

  for (const [category, chals] of categoryMap.entries()) {
    categoryGroups.push({
      category,
      challenges: chals.sort((a, b) => a.value - b.value),
    });
  }
  categoryGroups.sort((a, b) => a.category.localeCompare(b.category));

  // solveの高速ルックアップ
  const solveSet = new Set<string>();
  for (const solve of solves) {
    solveSet.add(`${solve.teamId}-${solve.challengeId}`);
  }

  const sortedTeams = [...teams].sort((a, b) => b.score - a.score);

  // 全チャレンジを一つのフラットリストとして取得（カテゴリ順）
  const allChallenges = categoryGroups.flatMap((g) => g.challenges);

  return (
    <div className="solve-matrix">
      <table>
        <thead>
          {/* カテゴリ行 */}
          <tr>
            <th
              className="team-cell"
              rowSpan={3}
              style={{
                verticalAlign: 'bottom',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Team
              </div>
            </th>
            {categoryGroups.map((group) => (
              <th
                key={group.category}
                colSpan={group.challenges.length}
                className="category-header"
                style={{
                  borderBottomColor: getCategoryColor(group.category),
                  borderBottom: `2px solid ${getCategoryColor(group.category)}`,
                  verticalAlign: 'bottom',
                  padding: '6px 4px',
                }}
              >
                {group.category}
              </th>
            ))}
          </tr>
          {/* チャレンジ名行 */}
          <tr>
            {allChallenges.map((challenge) => (
              <th
                key={challenge.id}
                className="challenge-header"
                title={`${challenge.name} (${challenge.category})`}
              >
                <span>{challenge.name}</span>
              </th>
            ))}
          </tr>
          {/* ポイント・solve数行 */}
          <tr>
            {allChallenges.map((challenge) => (
              <th key={`pts-${challenge.id}`} style={{ padding: '4px 2px' }}>
                <div className="challenge-points">{challenge.value}pt</div>
                <div className="challenge-solves-count">{challenge.solves} solves</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedTeams.map((team) => (
            <tr key={team.id}>
              <td className="team-cell">
                <div className="team-cell-content">
                  <div
                    className="ranking-avatar"
                    style={{
                      background: getTeamColor(teams.findIndex((t) => t.id === team.id)),
                      width: '28px',
                      height: '28px',
                      fontSize: '0.6rem',
                    }}
                  >
                    {getTeamInitials(team.name)}
                  </div>
                  <div>
                    <div className="ranking-name" style={{ fontSize: '0.8rem' }}>
                      {team.name}
                    </div>
                    <div className="ranking-score" style={{ fontSize: '0.7rem' }}>
                      {team.score} pts
                    </div>
                  </div>
                </div>
              </td>
              {allChallenges.map((challenge) => {
                const isSolved = solveSet.has(`${team.id}-${challenge.id}`);
                return (
                  <td key={`${team.id}-${challenge.id}`} className="solve-cell">
                    <span className={`solve-flag ${isSolved ? 'solved' : 'unsolved'}`}>
                      {isSolved ? '🚩' : '·'}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
