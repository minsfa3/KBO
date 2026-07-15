import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  getBatterRankings,
  getPitcherRankings,
  getTeamNextGame,
  getTeamRecentGames,
  getTeamStandings,
  type KBOApiBatterRanking,
  type KBOApiNextGame,
  type KBOApiPitcherRanking,
  type KBOApiRecentGame,
  type KBOApiTeamStanding,
} from '../services/kboApi';

type TabId = 'teams' | 'batters' | 'pitchers';
type HomeAwayLabel = '홈' | '원정';

type TeamStanding = KBOApiTeamStanding;
type BatterRanking = KBOApiBatterRanking;
type PitcherRanking = KBOApiPitcherRanking;
type TeamRecentGame = KBOApiRecentGame & { homeAwayLabel: HomeAwayLabel };
type TeamNextGame = KBOApiNextGame & { homeAwayLabel: HomeAwayLabel };

const tabs: { id: TabId; label: string }[] = [
  { id: 'teams', label: '팀 순위' },
  { id: 'batters', label: '타자 순위' },
  { id: 'pitchers', label: '투수 순위' },
];

const toHomeAwayLabel = (homeAway: KBOApiRecentGame['homeAway']): HomeAwayLabel =>
  homeAway === 'HOME' ? '홈' : '원정';

const toResultLabel = (result: KBOApiRecentGame['result']) => {
  if (result === 'WIN') return '승';
  if (result === 'LOSS') return '패';
  return '무';
};

export function KBOStandingsPage() {
  const [activeTab, setActiveTab] = useState<TabId>('teams');
  const [teams, setTeams] = useState<TeamStanding[]>([]);
  const [batters, setBatters] = useState<BatterRanking[]>([]);
  const [pitchers, setPitchers] = useState<PitcherRanking[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string>();
  const [recentGames, setRecentGames] = useState<TeamRecentGame[]>([]);
  const [nextGame, setNextGame] = useState<TeamNextGame | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadRankings() {
      setIsLoading(true);
      const [teamData, batterData, pitcherData] = await Promise.all([
        getTeamStandings(),
        getBatterRankings(),
        getPitcherRankings(),
      ]);

      setTeams(teamData);
      setBatters(batterData);
      setPitchers(pitcherData);
      setSelectedTeamId(teamData[0]?.id);
      setIsLoading(false);
    }

    void loadRankings();
  }, []);

  useEffect(() => {
    if (!selectedTeamId) return;

    async function loadTeamDetail(teamId: string) {
      const [recentData, nextData] = await Promise.all([
        getTeamRecentGames(teamId),
        getTeamNextGame(teamId),
      ]);

      setRecentGames(
        recentData.map((game) => ({ ...game, homeAwayLabel: toHomeAwayLabel(game.homeAway) })),
      );
      setNextGame(nextData ? { ...nextData, homeAwayLabel: toHomeAwayLabel(nextData.homeAway) } : null);
    }

    void loadTeamDetail(selectedTeamId);
  }, [selectedTeamId]);

  const selectedTeam = useMemo(
    () => teams.find((team) => team.id === selectedTeamId),
    [selectedTeamId, teams],
  );

  return (
    <main className="page-shell">
      <section className="hero-card">
        <p className="eyebrow">KBO 리그 대시보드</p>
        <h1>팀·타자·투수 순위</h1>
        <p>실제 KBO 데이터 API 연동 전까지 mock API 계층을 통해 순위와 팀 상세 정보를 표시합니다.</p>
      </section>

      <nav className="tabs" aria-label="KBO 순위 종류">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={activeTab === tab.id ? 'tab active' : 'tab'}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {isLoading ? <p className="loading">순위 데이터를 불러오는 중입니다.</p> : null}

      {!isLoading && activeTab === 'teams' ? (
        <section className="content-grid">
          <article className="table-card">
            <h2>팀 순위</h2>
            <table>
              <thead>
                <tr>
                  <th>팀명</th>
                  <th>경기 수</th>
                  <th>승</th>
                  <th>패</th>
                  <th>무</th>
                  <th>승률</th>
                  <th>게임차</th>
                </tr>
              </thead>
              <tbody>
                {teams.map((team) => (
                  <tr
                    key={team.id}
                    className={team.id === selectedTeamId ? 'selected' : undefined}
                    onClick={() => setSelectedTeamId(team.id)}
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') setSelectedTeamId(team.id);
                    }}
                  >
                    <td>{team.name}</td>
                    <td>{team.games}</td>
                    <td>{team.wins}</td>
                    <td>{team.losses}</td>
                    <td>{team.draws}</td>
                    <td>{team.winningPercentage}</td>
                    <td>{team.gamesBehind}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </article>

          <aside className="detail-panel">
            <h2>팀 상세</h2>
            <h3>{selectedTeam?.name ?? '팀을 선택하세요'}</h3>
            <div className="next-game">
              <span>다음 경기</span>
              <strong>{nextGame ? `${nextGame.date} · ${nextGame.opponent}` : '일정 없음'}</strong>
              {nextGame ? <p>{nextGame.homeAwayLabel} · {nextGame.stadium}</p> : null}
            </div>
            <h4>최근 10경기 결과</h4>
            <ul className="recent-list">
              {recentGames.map((game) => (
                <li key={game.id}>
                  <span>{game.date}</span>
                  <strong>{toResultLabel(game.result)}</strong>
                  <span>{game.opponent} · {game.homeAwayLabel} · {game.score}</span>
                </li>
              ))}
            </ul>
          </aside>
        </section>
      ) : null}

      {!isLoading && activeTab === 'batters' ? (
        <RankingTable title="타자 순위" columns={['선수명', '팀', '타율', '홈런', '타점', '안타']}>
          {batters.map((batter) => (
            <tr key={batter.id}>
              <td>{batter.playerName}</td>
              <td>{batter.teamName}</td>
              <td>{batter.battingAverage}</td>
              <td>{batter.homeRuns}</td>
              <td>{batter.rbis}</td>
              <td>{batter.hits}</td>
            </tr>
          ))}
        </RankingTable>
      ) : null}

      {!isLoading && activeTab === 'pitchers' ? (
        <RankingTable title="투수 순위" columns={['선수명', '팀', '평균자책점', '승', '패', '세이브', '탈삼진']}>
          {pitchers.map((pitcher) => (
            <tr key={pitcher.id}>
              <td>{pitcher.playerName}</td>
              <td>{pitcher.teamName}</td>
              <td>{pitcher.earnedRunAverage}</td>
              <td>{pitcher.wins}</td>
              <td>{pitcher.losses}</td>
              <td>{pitcher.saves}</td>
              <td>{pitcher.strikeouts}</td>
            </tr>
          ))}
        </RankingTable>
      ) : null}
    </main>
  );
}

function RankingTable({ title, columns, children }: { title: string; columns: string[]; children: ReactNode }) {
  return (
    <article className="table-card full-width">
      <h2>{title}</h2>
      <table>
        <thead>
          <tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </article>
  );
}
