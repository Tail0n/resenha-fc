// src/teamBalancer.ts
// Algoritmo de sorteio equilibrado do Resenha FC (Versão Estrita por Posição).
// Regras:
// 1. Goleiro (GOL) SÓ joga no gol (máximo 1 por time). Goleiros extras vão para a fila
//    (a não ser que tenham secondaryPosition de linha).
// 2. Jogador de linha NUNCA vai para o gol (a não ser que tenha secondaryPosition === 'GOL').
// 3. Cada jogador fica na sua posição principal (DEF: ZAG/LAT/FIX | MID: MEI/ALA | ATT: ATA/PIV).
// 4. Se faltar jogador em alguma posição, o algoritmo recorre à secondaryPosition.

import { Position, PreferredFoot } from './OnboardingScreen';

export interface Player {
  id: string;
  name: string;
  position: Position;
  secondaryPosition?: Position;
  preferredFoot: PreferredFoot;
  isConfirmed: boolean;
  arrivalOrder: number;
  points: number;
  matches: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
}

export interface GeneratedTeam {
  id: string;
  name: string;
  players: Player[];
  avgWinRate: number;
  formation: string;
}

export interface BalancedDrawResult {
  teams: GeneratedTeam[];
  waitingPlayers: Player[];
  onlyInitialTwoTeams: boolean;
}

const TEAM_LABELS = [
  'TIME A (Colete)',
  'TIME B (Sem Colete)',
  'TIME C (Próximo 1)',
  'TIME D (Próximo 2)',
  'TIME E (Próximo 3)',
  'TIME F (Próximo 4)',
];

interface FormationTemplate {
  name: string;
  def: number;
  mid: number;
  att: number;
}

const PROFESSIONAL_FORMATIONS: Record<number, FormationTemplate[]> = {
  5: [
    { name: '1-2-1', def: 1, mid: 2, att: 1 },
    { name: '2-1-1', def: 2, mid: 1, att: 1 },
    { name: '2-2', def: 2, mid: 0, att: 2 },
  ],
  6: [
    { name: '2-2-1', def: 2, mid: 2, att: 1 },
    { name: '2-1-2', def: 2, mid: 1, att: 2 },
    { name: '1-3-1', def: 1, mid: 3, att: 1 },
  ],
  7: [
    { name: '2-3-1', def: 2, mid: 3, att: 1 },
    { name: '3-2-1', def: 3, mid: 2, att: 1 },
    { name: '2-2-2', def: 2, mid: 2, att: 2 },
  ],
  8: [
    { name: '3-3-1', def: 3, mid: 3, att: 1 },
    { name: '3-2-2', def: 3, mid: 2, att: 2 },
    { name: '2-3-2', def: 2, mid: 3, att: 2 },
  ],
  9: [
    { name: '3-3-2', def: 3, mid: 3, att: 2 },
    { name: '3-4-1', def: 3, mid: 4, att: 1 },
  ],
  11: [
    { name: '4-4-2', def: 4, mid: 4, att: 2 },
    { name: '4-3-3', def: 4, mid: 3, att: 3 },
    { name: '4-2-3-1', def: 4, mid: 5, att: 1 },
  ],
};

function getSector(pos: Position): 'GK' | 'DEF' | 'MID' | 'ATT' {
  if (pos === 'GOL') return 'GK';
  if (pos === 'ZAG' || pos === 'LAT' || pos === 'FIX') return 'DEF';
  if (pos === 'MEI' || pos === 'ALA') return 'MID';
  return 'ATT';
}

export function getPlayerWinRate(player: Player): number {
  if (player.matches === 0) return 50;
  return (player.wins / player.matches) * 100;
}

function pickBestFormation(
  outfieldPlayers: Player[],
  playersPerTeam: number
): FormationTemplate {
  const templates = PROFESSIONAL_FORMATIONS[playersPerTeam];
  const neededOutfield = Math.max(1, playersPerTeam - 1);

  if (!templates || templates.length === 0) {
    const def = Math.max(1, Math.floor(neededOutfield / 3));
    const att = Math.max(1, Math.floor(neededOutfield / 3));
    const mid = Math.max(0, neededOutfield - def - att);
    return {
      name: mid > 0 ? `${def}-${mid}-${att}` : `${def}-${att}`,
      def,
      mid,
      att,
    };
  }

  const countDef = outfieldPlayers.filter((p) => getSector(p.position) === 'DEF').length;
  const countMid = outfieldPlayers.filter((p) => getSector(p.position) === 'MID').length;
  const countAtt = outfieldPlayers.filter((p) => getSector(p.position) === 'ATT').length;
  const total = Math.max(1, outfieldPlayers.length);

  let best = templates[0];
  let bestScore = Infinity;

  templates.forEach((t) => {
    const diff =
      Math.abs(countDef / total - t.def / neededOutfield) +
      Math.abs(countMid / total - t.mid / neededOutfield) +
      Math.abs(countAtt / total - t.att / neededOutfield);

    if (diff < bestScore) {
      bestScore = diff;
      best = t;
    }
  });

  return best;
}

export function generateBalancedTeams(
  players: Player[],
  playersPerTeam: number,
  onlyInitialTwoTeams: boolean
): BalancedDrawResult {
  const confirmedByArrival = players
    .filter((p) => p.isConfirmed)
    .sort((a, b) => a.arrivalOrder - b.arrivalOrder);

  let poolToSort: Player[] = [];
  let waitingPlayers: Player[] = [];
  let numberOfTeams = 2;

  if (onlyInitialTwoTeams) {
    const initialCapacity = playersPerTeam * 2;
    poolToSort = confirmedByArrival.slice(0, initialCapacity);
    waitingPlayers = confirmedByArrival.slice(initialCapacity);
    numberOfTeams = 2;
  } else {
    poolToSort = confirmedByArrival;
    waitingPlayers = [];
    numberOfTeams = Math.max(
      2,
      Math.ceil(poolToSort.length / Math.max(1, playersPerTeam))
    );
  }

  const teams: GeneratedTeam[] = Array.from({ length: numberOfTeams }, (_, i) => ({
    id: `team_${i}`,
    name: TEAM_LABELS[i] || `TIME ${i + 1}`,
    players: [],
    avgWinRate: 0,
    formation: '',
  }));

  const assignedIds = new Set<string>();

  // =========================================================================
  // 1. GOLEIROS: EXATAMENTE 1 GOL POR TIME (Goleiro NUNCA vira linha sem secondaryPosition)
  // =========================================================================
  const goalkeepers = poolToSort
    .filter((p) => p.position === 'GOL')
    .sort(() => Math.random() - 0.5)
    .sort((a, b) => getPlayerWinRate(b) - getPlayerWinRate(a));

  teams.forEach((team, idx) => {
    if (goalkeepers[idx]) {
      team.players.push(goalkeepers[idx]);
      assignedIds.add(goalkeepers[idx].id);
    }
  });

  // Se algum time ficou sem goleiro, tenta usar quem tem GOL como POSIÇÃO SECUNDÁRIA
  teams.forEach((team) => {
    if (!team.players.some((p) => p.position === 'GOL')) {
      const backupGk = poolToSort.find(
        (p) => !assignedIds.has(p.id) && p.secondaryPosition === 'GOL'
      );
      if (backupGk) {
        team.players.push({ ...backupGk, position: 'GOL' });
        assignedIds.add(backupGk.id);
      }
    }
  });

  // =========================================================================
  // 2. ESCOLHE A FORMAÇÃO PROFISSIONAL PARA OS JOGADORES DE LINHA
  // =========================================================================
  const outfieldPool = poolToSort.filter(
    (p) => !assignedIds.has(p.id) && p.position !== 'GOL'
  );
  const bestFormation = pickBestFormation(outfieldPool, playersPerTeam);

  teams.forEach((team) => {
    team.formation = bestFormation.name;
  });

  // =========================================================================
  // 3. DISTRIBUI CADA JOGADOR DE LINHA NA SUA POSIÇÃO PRINCIPAL
  // =========================================================================
  const sectors: { key: 'DEF' | 'MID' | 'ATT'; limit: number }[] = [
    { key: 'DEF', limit: bestFormation.def },
    { key: 'MID', limit: bestFormation.mid },
    { key: 'ATT', limit: bestFormation.att },
  ];

  // Primeira passada: posição principal (DEF, MID, ATT)
  sectors.forEach(({ key, limit }) => {
    if (limit <= 0) return;

    const candidates = poolToSort
      .filter(
        (p) =>
          !assignedIds.has(p.id) &&
          p.position !== 'GOL' &&
          getSector(p.position) === key
      )
      .sort(() => Math.random() - 0.5)
      .sort((a, b) => getPlayerWinRate(b) - getPlayerWinRate(a));

    candidates.forEach((player) => {
      const eligibleTeams = teams.filter(
        (t) =>
          t.players.length < playersPerTeam &&
          t.players.filter((tp) => getSector(tp.position) === key).length < limit
      );

      if (eligibleTeams.length === 0) return;

      eligibleTeams.sort((a, b) => {
        const sumA = a.players.reduce((s, p) => s + getPlayerWinRate(p), 0);
        const sumB = b.players.reduce((s, p) => s + getPlayerWinRate(p), 0);
        return sumA - sumB;
      });

      eligibleTeams[0].players.push(player);
      assignedIds.add(player.id);
    });
  });

  // Segunda passada: preenche vagas abertas com POSIÇÃO SECUNDÁRIA compatível
  sectors.forEach(({ key, limit }) => {
    if (limit <= 0) return;

    const secondaryCandidates = poolToSort
      .filter(
        (p) =>
          !assignedIds.has(p.id) &&
          p.secondaryPosition &&
          p.secondaryPosition !== 'GOL' &&
          getSector(p.secondaryPosition) === key
      )
      .sort((a, b) => getPlayerWinRate(b) - getPlayerWinRate(a));

    secondaryCandidates.forEach((player) => {
      const eligibleTeams = teams.filter(
        (t) =>
          t.players.length < playersPerTeam &&
          t.players.filter((tp) => getSector(tp.position) === key).length < limit
      );

      if (eligibleTeams.length === 0) return;

      eligibleTeams.sort((a, b) => {
        const sumA = a.players.reduce((s, p) => s + getPlayerWinRate(p), 0);
        const sumB = b.players.reduce((s, p) => s + getPlayerWinRate(p), 0);
        return sumA - sumB;
      });

      eligibleTeams[0].players.push({
        ...player,
        position: player.secondaryPosition!,
      });
      assignedIds.add(player.id);
    });
  });

  // Terceira passada: jogadores de linha que ainda sobraram entram mantendo sua posição real
  // (Goleiros extras NÃO são jogados na linha — vão para a fila de espera)
  const outfieldLeftovers = poolToSort
    .filter((p) => !assignedIds.has(p.id) && p.position !== 'GOL')
    .sort((a, b) => getPlayerWinRate(b) - getPlayerWinRate(a));

  outfieldLeftovers.forEach((player) => {
    const availableTeams = teams.filter((t) => t.players.length < playersPerTeam);
    if (availableTeams.length === 0) {
      waitingPlayers.push(player);
      return;
    }

    availableTeams.sort((a, b) => {
      if (a.players.length !== b.players.length) {
        return a.players.length - b.players.length;
      }
      const sumA = a.players.reduce((s, p) => s + getPlayerWinRate(p), 0);
      const sumB = b.players.reduce((s, p) => s + getPlayerWinRate(p), 0);
      return sumA - sumB;
    });

    availableTeams[0].players.push(player);
    assignedIds.add(player.id);
  });

  // Goleiros extras sem vaga no gol e sem posição secundária de linha vão para a fila
  const unusedGoalkeepers = poolToSort.filter(
    (p) => !assignedIds.has(p.id) && p.position === 'GOL'
  );
  waitingPlayers = [...waitingPlayers, ...unusedGoalkeepers];

  // 4. Calcula a média de aproveitamento (%) final de cada time
  teams.forEach((team) => {
    if (team.players.length > 0) {
      const totalRate = team.players.reduce(
        (sum, p) => sum + getPlayerWinRate(p),
        0
      );
      team.avgWinRate = Math.round(totalRate / team.players.length);
    }
  });

  return {
    teams,
    waitingPlayers,
    onlyInitialTwoTeams,
  };
}