export type KBOApiTeamStanding = {
  id: string;
  name: string;
  games: number;
  wins: number;
  losses: number;
  draws: number;
  winningPercentage: string;
  gamesBehind: string;
};

export type KBOApiBatterRanking = {
  id: string;
  playerName: string;
  teamName: string;
  battingAverage: string;
  homeRuns: number;
  rbis: number;
  hits: number;
};

export type KBOApiPitcherRanking = {
  id: string;
  playerName: string;
  teamName: string;
  earnedRunAverage: string;
  wins: number;
  losses: number;
  saves: number;
  strikeouts: number;
};

export type KBOApiRecentGame = {
  id: string;
  date: string;
  opponent: string;
  homeAway: 'HOME' | 'AWAY';
  result: 'WIN' | 'LOSS' | 'DRAW';
  score: string;
};

export type KBOApiNextGame = {
  id: string;
  date: string;
  opponent: string;
  homeAway: 'HOME' | 'AWAY';
  stadium: string;
};

const teamStandings: KBOApiTeamStanding[] = [
  { id: 'lg', name: 'LG 트윈스', games: 92, wins: 56, losses: 34, draws: 2, winningPercentage: '0.622', gamesBehind: '-' },
  { id: 'hanwha', name: '한화 이글스', games: 91, wins: 52, losses: 36, draws: 3, winningPercentage: '0.591', gamesBehind: '3.0' },
  { id: 'lotte', name: '롯데 자이언츠', games: 93, wins: 49, losses: 41, draws: 3, winningPercentage: '0.544', gamesBehind: '7.0' },
  { id: 'kia', name: 'KIA 타이거즈', games: 90, wins: 47, losses: 41, draws: 2, winningPercentage: '0.534', gamesBehind: '8.0' },
  { id: 'samsung', name: '삼성 라이온즈', games: 92, wins: 45, losses: 45, draws: 2, winningPercentage: '0.500', gamesBehind: '11.0' },
];

const batterRankings: KBOApiBatterRanking[] = [
  { id: 'b1', playerName: '김도영', teamName: 'KIA', battingAverage: '0.347', homeRuns: 24, rbis: 78, hits: 132 },
  { id: 'b2', playerName: '레이예스', teamName: '롯데', battingAverage: '0.341', homeRuns: 12, rbis: 66, hits: 141 },
  { id: 'b3', playerName: '홍창기', teamName: 'LG', battingAverage: '0.333', homeRuns: 6, rbis: 45, hits: 118 },
  { id: 'b4', playerName: '노시환', teamName: '한화', battingAverage: '0.319', homeRuns: 21, rbis: 72, hits: 109 },
];

const pitcherRankings: KBOApiPitcherRanking[] = [
  { id: 'p1', playerName: '폰세', teamName: '한화', earnedRunAverage: '2.08', wins: 12, losses: 3, saves: 0, strikeouts: 149 },
  { id: 'p2', playerName: '후라도', teamName: '삼성', earnedRunAverage: '2.62', wins: 10, losses: 5, saves: 0, strikeouts: 126 },
  { id: 'p3', playerName: '엔스', teamName: 'LG', earnedRunAverage: '3.01', wins: 11, losses: 4, saves: 0, strikeouts: 111 },
  { id: 'p4', playerName: '정해영', teamName: 'KIA', earnedRunAverage: '2.81', wins: 3, losses: 2, saves: 24, strikeouts: 46 },
];

const recentGamesByTeam: Record<string, KBOApiRecentGame[]> = Object.fromEntries(
  teamStandings.map((team, teamIndex) => [
    team.id,
    Array.from({ length: 10 }, (_, index) => ({
      id: `${team.id}-recent-${index + 1}`,
      date: `2026-07-${String(14 - index).padStart(2, '0')}`,
      opponent: teamStandings[(teamIndex + index + 1) % teamStandings.length].name,
      homeAway: index % 2 === 0 ? 'HOME' : 'AWAY',
      result: index % 5 === 0 ? 'DRAW' : index % 3 === 0 ? 'LOSS' : 'WIN',
      score: index % 5 === 0 ? '4-4' : index % 3 === 0 ? '2-5' : '6-3',
    })),
  ]),
);

const nextGamesByTeam: Record<string, KBOApiNextGame> = Object.fromEntries(
  teamStandings.map((team, index) => [
    team.id,
    {
      id: `${team.id}-next`,
      date: '2026-07-16 18:30',
      opponent: teamStandings[(index + 2) % teamStandings.length].name,
      homeAway: index % 2 === 0 ? 'HOME' : 'AWAY',
      stadium: index % 2 === 0 ? '잠실야구장' : '원정 구장',
    },
  ]),
);

const delay = async () => new Promise((resolve) => window.setTimeout(resolve, 150));

export async function getTeamStandings(): Promise<KBOApiTeamStanding[]> {
  await delay();
  return teamStandings;
}

export async function getBatterRankings(): Promise<KBOApiBatterRanking[]> {
  await delay();
  return batterRankings;
}

export async function getPitcherRankings(): Promise<KBOApiPitcherRanking[]> {
  await delay();
  return pitcherRankings;
}

export async function getTeamRecentGames(teamId: string, limit = 10): Promise<KBOApiRecentGame[]> {
  await delay();
  return (recentGamesByTeam[teamId] ?? []).slice(0, limit);
}

export async function getTeamNextGame(teamId: string): Promise<KBOApiNextGame | null> {
  await delay();
  return nextGamesByTeam[teamId] ?? null;
}
