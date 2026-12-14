// src/teamBalancer.ts
// Algoritmo de sorteio equilibrado do Resenha FC baseado no HISTÓRICO DE VITÓRIAS.
// Ele analisa o aproveitamento de vitórias (%) de cada jogador presente por posição
// para montar dois times com forças históricas equivalentes.

import { Position } from './OnboardingScreen';

// Modelo completo de cada jogador no elenco e na tabela
export interface Player {
  id: string;
  name: string;
  position: Position;
  isConfirmed: boolean; // Se confirmou presença hoje
  // Estatísticas acumuladas no histórico do baba (alimentam o sorteio e a tabela)
  points: number;
  matches: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
}

// Resultado que o algoritmo devolve para a tela
export interface BalancedTeams {
  teamA: Player[];
  teamB: Player[];
  winRateA: number; // Média de aproveitamento de vitórias (%) do Time A
  winRateB: number; // Média de aproveitamento de vitórias (%) do Time B
}

// Função auxiliar: calcula a % de vitórias do jogador (novatos sem jogos começam com 50%)
export function getPlayerWinRate(player: Player): number {
  if (player.matches === 0) return 50;
  return (player.wins / player.matches) * 100;
}

export function generateBalancedTeams(players: Player[]): BalancedTeams {
  // 1. Filtra apenas os jogadores confirmados no baba de hoje
  const confirmedPlayers = players.filter((player) => player.isConfirmed);

  // Ordem tática das posições para distribuir equilibradamente
  const positions: Position[] = ['GOL', 'ZAG', 'LAT', 'MEI', 'ATA'];

  const teamA: Player[] = [];
  const teamB: Player[] = [];

  // 2. Percorre posição por posição
  positions.forEach((pos) => {
    const playersInPosition = confirmedPlayers
      .filter((p) => p.position === pos)
      // Embaralha levemente empates de aproveitamento para variar os times
      .sort(() => Math.random() - 0.5)
      // Ordena de quem tem maior % de vitórias para quem tem menor %
      .sort((a, b) => getPlayerWinRate(b) - getPlayerWinRate(a));

    // 3. Distribui cada jogador para o time que precisa equilibrar quantidade ou % de vitórias
    playersInPosition.forEach((player) => {
      const totalRateA = teamA.reduce((sum, p) => sum + getPlayerWinRate(p), 0);
      const totalRateB = teamB.reduce((sum, p) => sum + getPlayerWinRate(p), 0);

      if (teamA.length < teamB.length) {
        teamA.push(player);
      } else if (teamB.length < teamA.length) {
        teamB.push(player);
      } else if (totalRateA <= totalRateB) {
        teamA.push(player);
      } else {
        teamB.push(player);
      }
    });
  });

  // 4. Calcula a média de aproveitamento de vitórias (%) de cada time sorteado
  const winRateA =
    teamA.length > 0
      ? Math.round(teamA.reduce((sum, p) => sum + getPlayerWinRate(p), 0) / teamA.length)
      : 0;

  const winRateB =
    teamB.length > 0
      ? Math.round(teamB.reduce((sum, p) => sum + getPlayerWinRate(p), 0) / teamB.length)
      : 0;

  return { teamA, teamB, winRateA, winRateB };
}