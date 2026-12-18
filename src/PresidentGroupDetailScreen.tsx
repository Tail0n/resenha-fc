// src/PresidentGroupDetailScreen.tsx
// Tela interna EXCLUSIVA do Presidente do Baba no Resenha FC.
// Implementa a rotação real de um baba:
// - Os (2 * playersPerTeam) primeiros por ordem de chegada formam Time A e Time B (sorteio equilibrado).
// - Os demais completam Time C, Time D, etc. em ordem de chegada.
// - Se um time da fila estiver incompleto, o Presidente pode usar "Completar Time" puxando jogadores de fora.
// - No resultado do jogo: quem ganha fica, quem perde sai; em empate, saem os 2 (se houver 2+ fora)
//   ou decide na moeda (Cara ou Coroa) conforme a regra configurada no grupo.

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Modal,
  TextInput,
  Image,
} from 'react-native';
import {
  ArrowLeft,
  Users,
  Shuffle,
  Trophy,
  CheckCircle2,
  Circle,
  UserPlus,
  Award,
  Coins,
  Clock,
  Share2,
} from 'lucide-react-native';
import { AppTheme, ThemeMode } from './theme';
import { BabaGroup } from './PresidentGroupsScreen';
import { Position, PreferredFoot, UserSetupData } from './OnboardingScreen';
import { Player, getPlayerWinRate, generateBalancedTeams } from './teamBalancer';
import { TacticalPitchView } from './TacticalPitchView';

// Estrutura de um time na rotação do baba
interface ActiveTeam {
  id: string;
  name: string;
  players: Player[];
  guestIds?: string[]; // Jogadores emprestados de outros times para completar
}

type BottomTab = 'PRESENCE' | 'TABLE';

interface PresidentGroupDetailScreenProps {
  themeMode: ThemeMode;
  group: BabaGroup;
  userData: UserSetupData;
  onBack: () => void;
}

export function PresidentGroupDetailScreen({
  themeMode,
  group,
  userData,
  onBack,
}: PresidentGroupDetailScreenProps) {
  const colors = AppTheme[themeMode];
  const playersPerTeam = group.playersPerTeam || 7;
  const initialSlots = playersPerTeam * 2; // Ex: 7x7 -> 14 primeiros em A e B

  const [activeTab, setActiveTab] = useState<BottomTab>('PRESENCE');

  const myPosition: Position =
    group.modality === 'COURT'
      ? userData.courtPosition || 'ALA'
      : userData.fieldPosition || 'MEI';

  // Elenco inicial de teste com 18 jogadores em ordem de chegada
  const [players, setPlayers] = useState<Player[]>(() => {
    const names = [
      `${userData.name} (Você)`, 'Muralha', 'Gato Félix', 'Xerife', 'Canhota',
      'Maestro', 'Tanque', 'Foguete', 'Paredão', 'Motorzinho', 'Imperador',
      'Pitbull', 'Relâmpago', 'Baixinho', 'Kaka', 'Zagueirão', 'Ligeirinho', 'Camisa 10',
    ];
    const positions: Position[] =
      group.modality === 'COURT'
        ? ['GOL', 'FIX', 'ALA', 'PIV']
        : ['GOL', 'ZAG', 'LAT', 'MEI', 'ATA'];
    const feet: PreferredFoot[] = ['RIGHT', 'LEFT', 'BOTH'];

    return names.map((name, idx) => ({
      id: idx === 0 ? 'me' : String(idx + 1),
      name,
      position: idx === 0 ? myPosition : positions[idx % positions.length],
      preferredFoot: idx === 0 ? userData.preferredFoot : feet[idx % feet.length],
      isConfirmed: true,
      arrivalOrder: idx + 1,
      points: 18 - (idx % 10),
      matches: 8,
      wins: Math.max(1, 6 - (idx % 5)),
      draws: 1,
      losses: 1 + (idx % 4),
      goalsFor: 15 - (idx % 7),
      goalsAgainst: 8 + (idx % 5),
    }));
  });

  // Estado da rotação dos jogos
  // teamQueue[0] e teamQueue[1] são os times EM CAMPO; o restante é a FILA DE ESPERA (C, D...)
  const [teamQueue, setTeamQueue] = useState<ActiveTeam[]>([]);

  // Modais
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerPos, setNewPlayerPos] = useState<Position>(
    group.modality === 'COURT' ? 'ALA' : 'MEI'
  );
  const [newPlayerFoot, setNewPlayerFoot] = useState<PreferredFoot>('RIGHT');

  const [scoreModalVisible, setScoreModalVisible] = useState(false);
  const [goalsA, setGoalsA] = useState('0');
  const [goalsB, setGoalsB] = useState('0');

  const [coinModalVisible, setCoinModalVisible] = useState(false);
  const [coinResult, setCoinResult] = useState<string | null>(null);

  const [fillModalVisible, setFillModalVisible] = useState(false);
  const [teamToFillIndex, setTeamToFillIndex] = useState<number | null>(null);

  const confirmedCount = players.filter((p) => p.isConfirmed).length;

  const orderedPresenceList = [...players].sort((a, b) => {
    if (a.isConfirmed && !b.isConfirmed) return -1;
    if (!a.isConfirmed && b.isConfirmed) return 1;
    return a.arrivalOrder - b.arrivalOrder;
  });

  // Marca ou desmarca presença de qualquer boleiro (exclusivo Presidente)
  const toggleConfirmation = (playerId: string) => {
    setPlayers((prev) => {
      const maxOrder = prev.reduce(
        (max, item) =>
          item.isConfirmed && item.arrivalOrder > max ? item.arrivalOrder : max,
        0
      );
      return prev.map((p) => {
        if (p.id !== playerId) return p;
        const nextConfirmed = !p.isConfirmed;
        return {
          ...p,
          isConfirmed: nextConfirmed,
          arrivalOrder: nextConfirmed ? maxOrder + 1 : 999,
        };
      });
    });
  };

  // Inicia o baba:
  // Os (2 * playersPerTeam) primeiros vão para Time A e B (sorteio equilibrado por vitórias).
  // Os demais entram na fila em ordem de chegada formando Time C, Time D...
  const handleStartRotation = () => {
    const confirmed = players
      .filter((p) => p.isConfirmed)
      .sort((a, b) => a.arrivalOrder - b.arrivalOrder);

    if (confirmed.length < 4) {
      Alert.alert(
        'Poucos confirmados',
        'É necessário ter pelo menos 4 jogadores confirmados para montar os times.'
      );
      return;
    }

    // 1. Sorteia Time A e Time B equilibrados com os primeiros que chegaram
    const drawAB = generateBalancedTeams(confirmed, playersPerTeam, true);
    const queue: ActiveTeam[] = [
      {
        id: 'team_A',
        name: 'TIME A',
        players: drawAB.teams[0].players,
      },
      {
        id: 'team_B',
        name: 'TIME B',
        players: drawAB.teams[1].players,
      },
    ];

    // 2. Agrupa quem chegou depois (waitingPlayers) em Time C, Time D, Time E...
    const waiting = drawAB.waitingPlayers;
    const extraLetters = ['C', 'D', 'E', 'F', 'G'];
    let extraIdx = 0;

    for (let i = 0; i < waiting.length; i += playersPerTeam) {
      const chunk = waiting.slice(i, i + playersPerTeam);
      const letter = extraLetters[extraIdx] || String(extraIdx + 3);
      queue.push({
        id: `team_${letter}`,
        name: `TIME ${letter}`,
        players: chunk,
      });
      extraIdx++;
    }

    setTeamQueue(queue);
    Alert.alert(
      'Times Formados!',
      `Os ${Math.min(confirmed.length, initialSlots)} primeiros formaram Time A e B.\n` +
        (queue.length > 2
          ? `${queue.length - 2} time(s) aguardando na fila de espera.`
          : 'Nenhum time na fila de espera ainda.')
    );
  };

  // Atualiza estatísticas na Tabela Brasileirão
  const applyMatchStats = (
    teamLeft: ActiveTeam,
    teamRight: ActiveTeam,
    scoreLeft: number,
    scoreRight: number
  ) => {
    const leftIds = new Set(teamLeft.players.map((p) => p.id));
    const rightIds = new Set(teamRight.players.map((p) => p.id));

    setPlayers((prev) =>
      prev.map((p) => {
        const inLeft = leftIds.has(p.id);
        const inRight = rightIds.has(p.id);
        if (!inLeft && !inRight) return p;

        const myG = inLeft ? scoreLeft : scoreRight;
        const oppG = inLeft ? scoreRight : scoreLeft;
        const won = myG > oppG;
        const drew = myG === oppG;
        const lost = myG < oppG;

        return {
          ...p,
          matches: p.matches + 1,
          wins: p.wins + (won ? 1 : 0),
          draws: p.draws + (drew ? 1 : 0),
          losses: p.losses + (lost ? 1 : 0),
          points: p.points + (won ? 3 : drew ? 1 : 0),
          goalsFor: p.goalsFor + myG,
          goalsAgainst: p.goalsAgainst + oppG,
        };
      })
    );
  };

  // Salva placar e aplica a regra de rotação dos times
  const handleSaveScore = () => {
    if (teamQueue.length < 2) return;
    const scoreLeft = parseInt(goalsA, 10) || 0;
    const scoreRight = parseInt(goalsB, 10) || 0;

    const teamLeft = teamQueue[0];
    const teamRight = teamQueue[1];
    const waitingQueue = teamQueue.slice(2);

    applyMatchStats(teamLeft, teamRight, scoreLeft, scoreRight);
    setScoreModalVisible(false);
    setGoalsA('0');
    setGoalsB('0');

    // Caso 1: Vitória do time da esquerda (fica em campo)
    if (scoreLeft > scoreRight) {
      if (waitingQueue.length > 0) {
        const nextTeam = waitingQueue[0];
        const rest = waitingQueue.slice(1);
        setTeamQueue([teamLeft, nextTeam, ...rest, teamRight]);
      }
      Alert.alert(
        'Fim de Jogo!',
        `${teamLeft.name} venceu (${scoreLeft} x ${scoreRight}) e continua em campo!\n${teamRight.name} foi para o final da fila.`
      );
      return;
    }

    // Caso 2: Vitória do time da direita (fica em campo)
    if (scoreRight > scoreLeft) {
      if (waitingQueue.length > 0) {
        const nextTeam = waitingQueue[0];
        const rest = waitingQueue.slice(1);
        setTeamQueue([teamRight, nextTeam, ...rest, teamLeft]);
      }
      Alert.alert(
        'Fim de Jogo!',
        `${teamRight.name} venceu (${scoreRight} x ${scoreLeft}) e continua em campo!\n${teamLeft.name} foi para o final da fila.`
      );
      return;
    }

    // Caso 3: EMPATE
    const canDropBoth =
      group.drawRule === 'BOTH_OUT_OR_COIN' && waitingQueue.length >= 2;

    if (canDropBoth) {
      const next1 = waitingQueue[0];
      const next2 = waitingQueue[1];
      const rest = waitingQueue.slice(2);
      setTeamQueue([next1, next2, ...rest, teamLeft, teamRight]);
      Alert.alert(
        'Empate!',
        `Como há 2+ times na fila, saíram ${teamLeft.name} e ${teamRight.name}.\nEntram ${next1.name} x ${next2.name}!`
      );
    } else {
      // Decidir na moeda (Cara ou Coroa)
      setCoinResult(null);
      setCoinModalVisible(true);
    }
  };

  // Lança a moeda (Cara ou Coroa) em caso de empate
  const handleFlipCoin = () => {
    if (teamQueue.length < 2) return;
    const stayLeft = Math.random() < 0.5;
    const winner = stayLeft ? teamQueue[0] : teamQueue[1];
    const loser = stayLeft ? teamQueue[1] : teamQueue[0];
    const waitingQueue = teamQueue.slice(2);

    setCoinResult(winner.name);

    if (waitingQueue.length > 0) {
      const nextTeam = waitingQueue[0];
      const rest = waitingQueue.slice(1);
      setTeamQueue([winner, nextTeam, ...rest, loser]);
    }
  };

  // Adiciona jogador emprestado de A/B para completar um time incompleto (C ou D)
  const handleAddGuestToTeam = (player: Player) => {
    if (teamToFillIndex === null) return;
    setTeamQueue((prev) =>
      prev.map((team, idx) => {
        if (idx !== teamToFillIndex) return team;
        if (team.players.some((p) => p.id === player.id)) return team;
        if (team.players.length >= playersPerTeam) return team;
        return {
          ...team,
          players: [...team.players, player],
        };
      })
    );
  };

  const handleAddPlayer = () => {
    if (!newPlayerName.trim()) {
      Alert.alert('Nome obrigatório', 'Digite o nome ou apelido do boleiro.');
      return;
    }
    const maxOrder = players.reduce(
      (max, item) =>
        item.isConfirmed && item.arrivalOrder > max ? item.arrivalOrder : max,
      0
    );
    const created: Player = {
      id: String(Date.now()),
      name: newPlayerName.trim(),
      position: newPlayerPos,
      preferredFoot: newPlayerFoot,
      isConfirmed: true,
      arrivalOrder: maxOrder + 1,
      points: 0,
      matches: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
    };
    setPlayers((prev) => [...prev, created]);
    setNewPlayerName('');
    setAddModalVisible(false);
  };

  const sortedTable = [...players].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.wins !== a.wins) return b.wins - a.wins;
    return b.goalsFor - b.goalsAgainst - (a.goalsFor - a.goalsAgainst);
  });

  const availablePositions: Position[] =
    group.modality === 'COURT'
      ? ['GOL', 'FIX', 'ALA', 'PIV']
      : ['GOL', 'ZAG', 'LAT', 'MEI', 'ATA'];

  const teamInFieldA = teamQueue[0];
  const teamInFieldB = teamQueue[1];
  const waitingTeams = teamQueue.slice(2);

  // Candidatos para completar um time incompleto (jogadores dos outros times)
  const guestCandidates =
    teamToFillIndex !== null
      ? players.filter(
          (p) =>
            p.isConfirmed &&
            !teamQueue[teamToFillIndex]?.players.some((tp) => tp.id === p.id)
        )
      : [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* CABEÇALHO SUPERIOR */}
      <View
        style={[
          styles.header,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <TouchableOpacity
          onPress={onBack}
          style={[
            styles.iconBtn,
            {
              backgroundColor: colors.surfaceHighlight,
              borderColor: colors.border,
            },
          ]}
        >
          <ArrowLeft size={20} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text
            style={[styles.groupTitle, { color: colors.text }]}
            numberOfLines={1}
          >
            {group.name}
          </Text>
          <Text style={[styles.groupSub, { color: colors.textMuted }]}>
            {playersPerTeam}x{playersPerTeam} ({initialSlots} iniciais) • Cód:{' '}
            {group.code}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() =>
            Alert.alert(
              'Código de Convite',
              `Envie ${group.code} no WhatsApp para os jogadores entrarem no grupo!`
            )
          }
          style={[
            styles.iconBtn,
            {
              backgroundColor: colors.surfaceHighlight,
              borderColor: colors.border,
            },
          ]}
        >
          <Share2 size={18} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* ABA 1: LISTA DE PRESENÇA, EM CAMPO & FILA */}
      {activeTab === 'PRESENCE' && (
        <ScrollView contentContainerStyle={styles.content}>
          {/* CARTÃO DE AÇÃO PRINCIPAL */}
          <View
            style={[
              styles.summaryCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.summaryTopRow}>
              <View>
                <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>
                  Confirmados Hoje
                </Text>
                <Text style={[styles.summaryBigCount, { color: colors.text }]}>
                  {confirmedCount}{' '}
                  <Text style={{ fontSize: 15, color: colors.textMuted }}>
                    / {players.length}
                  </Text>
                </Text>
              </View>

              <TouchableOpacity
                onPress={handleStartRotation}
                style={[styles.drawBtn, { backgroundColor: colors.primary }]}
              >
                <Shuffle size={18} color={colors.primaryForeground} />
                <Text
                  style={[
                    styles.drawBtnText,
                    { color: colors.primaryForeground },
                  ]}
                >
                  {teamQueue.length > 0 ? 'Refazer Times' : 'Sortear Times'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* CONFRONTO ATUAL EM CAMPO */}
          {teamInFieldA && teamInFieldB && (
            <View style={styles.sectionBlock}>
              <Text style={[styles.sectionTitle, { color: colors.primary }]}>
                Em Campo Agora
              </Text>

              <View
                style={[
                  styles.matchCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.primary,
                  },
                ]}
              >
                <View style={styles.versusRow}>
                  <Text style={[styles.versusTeam, { color: colors.primary }]}>
                    {teamInFieldA.name} ({teamInFieldA.players.length}/
                    {playersPerTeam})
                  </Text>
                  <Text style={[styles.versusX, { color: colors.textMuted }]}>
                    VS
                  </Text>
                  <Text
                    style={[styles.versusTeam, { color: colors.secondary }]}
                  >
                    {teamInFieldB.name} ({teamInFieldB.players.length}/
                    {playersPerTeam})
                  </Text>
                </View>

                {/* CAMPINHO TÁTICO DINÂMICO: Time A e Time B */}
              <TacticalPitchView
                themeMode={themeMode}
                teamName={teamInFieldA.name}
                players={teamInFieldA.players}
                modality={group.modality}
                accentColor={colors.primary}
              />

              <TacticalPitchView
                themeMode={themeMode}
                teamName={teamInFieldB.name}
                players={teamInFieldB.players}
                modality={group.modality}
                accentColor={colors.secondary}
              />

                <View style={styles.teamsColumns}>
                  <View style={{ flex: 1 }}>
                    {teamInFieldA.players.map((p) => (
                      <Text
                        key={p.id}
                        style={[styles.miniPlayer, { color: colors.text }]}
                        numberOfLines={1}
                      >
                        • {p.name} ({p.position})
                      </Text>
                    ))}
                  </View>
                  <View style={{ flex: 1 }}>
                    {teamInFieldB.players.map((p) => (
                      <Text
                        key={p.id}
                        style={[styles.miniPlayer, { color: colors.text }]}
                        numberOfLines={1}
                      >
                        • {p.name} ({p.position})
                      </Text>
                    ))}
                  </View>
                </View>

                <TouchableOpacity
                  onPress={() => setScoreModalVisible(true)}
                  style={[
                    styles.scoreActionBtn,
                    { backgroundColor: colors.secondary },
                  ]}
                >
                  <Award size={18} color="#090D16" />
                  <Text style={styles.scoreActionBtnText}>
                    Encerrar Jogo e Lançar Placar
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* FILA DE ESPERA (TIME C, TIME D...) */}
          {waitingTeams.length > 0 && (
            <View style={styles.sectionBlock}>
              <Text style={[styles.sectionTitle, { color: colors.secondary }]}>
                Fila de Próximos ({waitingTeams.length})
              </Text>

              {waitingTeams.map((team, idx) => {
                const isIncomplete = team.players.length < playersPerTeam;
                const missingCount = playersPerTeam - team.players.length;
                const queueRealIndex = idx + 2;

                return (
                  <View
                    key={team.id}
                    style={[
                      styles.queueCard,
                      {
                        backgroundColor: colors.surface,
                        borderColor: isIncomplete
                          ? colors.secondary
                          : colors.border,
                      },
                    ]}
                  >
                    <View style={styles.queueHeader}>
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <Clock size={15} color={colors.secondary} />
                        <Text
                          style={[styles.queueTitle, { color: colors.text }]}
                        >
                          {idx + 1}º: {team.name} ({team.players.length}/
                          {playersPerTeam})
                        </Text>
                      </View>

                      {isIncomplete && (
                        <TouchableOpacity
                          onPress={() => {
                            setTeamToFillIndex(queueRealIndex);
                            setFillModalVisible(true);
                          }}
                          style={[
                            styles.fillBtn,
                            { backgroundColor: colors.secondary },
                          ]}
                        >
                          <Text style={styles.fillBtnText}>
                            Completar (+{missingCount})
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>

                    <Text
                      style={[
                        styles.queuePlayersText,
                        { color: colors.textMuted },
                      ]}
                    >
                      {team.players.map((p) => p.name).join(', ')}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}

          {/* LISTA DE ORDEM DE CHEGADA */}
          <View style={styles.presenceTopRow}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Ordem de Chegada
            </Text>

            <TouchableOpacity
              onPress={() => setAddModalVisible(true)}
              style={[
                styles.addPlayerBtn,
                { backgroundColor: colors.surfaceHighlight },
              ]}
            >
              <UserPlus size={15} color={colors.primary} />
              <Text style={[styles.addPlayerText, { color: colors.primary }]}>
                + Boleiro
              </Text>
            </TouchableOpacity>
          </View>

          {orderedPresenceList.map((player, index) => {
            const winRate = Math.round(getPlayerWinRate(player));
            const arrivalNum = player.isConfirmed ? index + 1 : null;
            const isInitialSlot =
              arrivalNum !== null && arrivalNum <= initialSlots;

            return (
              <TouchableOpacity
                key={player.id}
                onPress={() => toggleConfirmation(player.id)}
                style={[
                  styles.playerCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: player.isConfirmed
                      ? colors.primary
                      : colors.border,
                  },
                ]}
              >
                <View style={styles.playerLeft}>
                  {player.isConfirmed ? (
                    <CheckCircle2 size={22} color={colors.primary} />
                  ) : (
                    <Circle size={22} color={colors.textMuted} />
                  )}

                  <View style={{ flex: 1 }}>
                    <View style={styles.nameRow}>
                      {arrivalNum !== null && (
                        <View
                          style={[
                            styles.arrivalBadge,
                            {
                              backgroundColor: isInitialSlot
                                ? colors.primary
                                : colors.secondary,
                            },
                          ]}
                        >
                          <Text
                            style={{
                              fontSize: 11,
                              fontWeight: '900',
                              color: isInitialSlot
                                ? colors.primaryForeground
                                : '#090D16',
                            }}
                          >
                            #{arrivalNum}
                          </Text>
                        </View>
                      )}
                      <Text style={[styles.playerName, { color: colors.text }]}>
                        {player.name}
                      </Text>
                    </View>
                    <Text
                      style={[styles.playerMeta, { color: colors.textMuted }]}
                    >
                      {player.position} • {player.wins}V/{player.matches}J (
                      {winRate}%)
                    </Text>
                  </View>
                </View>

                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '800',
                    color: isInitialSlot
                      ? colors.primary
                      : player.isConfirmed
                      ? colors.secondary
                      : colors.textMuted,
                  }}
                >
                  {isInitialSlot
                    ? 'A / B'
                    : player.isConfirmed
                    ? 'FILA'
                    : 'FORA'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {/* ABA 2: TABELA BRASILEIRÃO */}
      {activeTab === 'TABLE' && (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Classificação Geral
          </Text>

          <View
            style={[
              styles.tableContainer,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.tableHeaderRow,
                { borderBottomColor: colors.border },
              ]}
            >
              <Text style={[styles.colRank, { color: colors.textMuted }]}>#</Text>
              <Text style={[styles.colName, { color: colors.textMuted }]}>
                Boleiro
              </Text>
              <Text style={[styles.colStat, { color: colors.text }]}>P</Text>
              <Text style={[styles.colStat, { color: colors.textMuted }]}>J</Text>
              <Text style={[styles.colStat, { color: colors.textMuted }]}>V</Text>
              <Text style={[styles.colStat, { color: colors.textMuted }]}>SG</Text>
              <Text style={[styles.colStat, { color: colors.textMuted }]}>%</Text>
            </View>

            {sortedTable.map((player, index) => {
              const rank = index + 1;
              const isG4 = rank <= 4;
              const isZ4 =
                sortedTable.length >= 6 && rank > sortedTable.length - 2;
              const sg = player.goalsFor - player.goalsAgainst;

              return (
                <View
                  key={player.id}
                  style={[
                    styles.tableRow,
                    { borderBottomColor: colors.border },
                  ]}
                >
                  <View
                    style={[
                      styles.zoneIndicator,
                      {
                        backgroundColor: isG4
                          ? colors.primary
                          : isZ4
                          ? colors.danger
                          : 'transparent',
                      },
                    ]}
                  />
                  <Text
                    style={[
                      styles.colRank,
                      {
                        color: isG4
                          ? colors.primary
                          : isZ4
                          ? colors.danger
                          : colors.textMuted,
                        fontWeight: '800',
                      },
                    ]}
                  >
                    {rank}º
                  </Text>
                  <Text
                    style={[styles.colName, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {player.name}
                  </Text>
                  <Text
                    style={[
                      styles.colStat,
                      { color: colors.text, fontWeight: '900' },
                    ]}
                  >
                    {player.points}
                  </Text>
                  <Text style={[styles.colStat, { color: colors.textMuted }]}>
                    {player.matches}
                  </Text>
                  <Text style={[styles.colStat, { color: colors.textMuted }]}>
                    {player.wins}
                  </Text>
                  <Text style={[styles.colStat, { color: colors.textMuted }]}>
                    {sg > 0 ? `+${sg}` : sg}
                  </Text>
                  <Text
                    style={[
                      styles.colStat,
                      { color: colors.primary, fontWeight: '700' },
                    ]}
                  >
                    {Math.round(getPlayerWinRate(player))}%
                  </Text>
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}

      {/* BARRA DE NAVEGAÇÃO INFERIOR */}
      <View
        style={[
          styles.bottomNavBar,
          { backgroundColor: colors.surface, borderTopColor: colors.border },
        ]}
      >
        <TouchableOpacity
          onPress={() => setActiveTab('PRESENCE')}
          style={[
            styles.bottomNavItem,
            activeTab === 'PRESENCE' && {
              backgroundColor: colors.surfaceHighlight,
            },
          ]}
        >
          <Users
            size={20}
            color={activeTab === 'PRESENCE' ? colors.primary : colors.textMuted}
          />
          <Text
            style={[
              styles.bottomNavText,
              {
                color:
                  activeTab === 'PRESENCE' ? colors.primary : colors.textMuted,
              },
            ]}
          >
            Lista de Presença
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('TABLE')}
          style={[
            styles.bottomNavItem,
            activeTab === 'TABLE' && {
              backgroundColor: colors.surfaceHighlight,
            },
          ]}
        >
          <Trophy
            size={20}
            color={activeTab === 'TABLE' ? colors.primary : colors.textMuted}
          />
          <Text
            style={[
              styles.bottomNavText,
              {
                color: activeTab === 'TABLE' ? colors.primary : colors.textMuted,
              },
            ]}
          >
            Tabela
          </Text>
        </TouchableOpacity>
      </View>

      {/* MODAL: ADICIONAR BOLEIRO */}
      <Modal visible={addModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Adicionar Boleiro
            </Text>
            <TextInput
              placeholder="Nome ou apelido"
              placeholderTextColor={colors.textMuted}
              value={newPlayerName}
              onChangeText={setNewPlayerName}
              style={[
                styles.modalInput,
                {
                  backgroundColor: colors.surfaceHighlight,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
            />
            <View style={styles.chipWrap}>
              {availablePositions.map((pos) => (
                <TouchableOpacity
                  key={pos}
                  onPress={() => setNewPlayerPos(pos)}
                  style={[
                    styles.miniChip,
                    {
                      backgroundColor:
                        newPlayerPos === pos
                          ? colors.primary
                          : colors.surfaceHighlight,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontWeight: '800',
                      color:
                        newPlayerPos === pos
                          ? colors.primaryForeground
                          : colors.text,
                    }}
                  >
                    {pos}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={() => setAddModalVisible(false)}
                style={[
                  styles.modalBtn,
                  { backgroundColor: colors.surfaceHighlight },
                ]}
              >
                <Text style={{ color: colors.text, fontWeight: '700' }}>
                  Cancelar
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleAddPlayer}
                style={[styles.modalBtn, { backgroundColor: colors.primary }]}
              >
                <Text
                  style={{ color: colors.primaryForeground, fontWeight: '800' }}
                >
                  Adicionar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL: PLACAR DO JOGO */}
      <Modal visible={scoreModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Placar da Partida
            </Text>
            <View style={styles.scoreRow}>
              <View style={styles.scoreTeamCol}>
                <Text style={[styles.scoreTeamLabel, { color: colors.primary }]}>
                  {teamInFieldA?.name}
                </Text>
                <TextInput
                  value={goalsA}
                  onChangeText={setGoalsA}
                  keyboardType="number-pad"
                  maxLength={2}
                  style={[
                    styles.scoreInput,
                    {
                      backgroundColor: colors.surfaceHighlight,
                      color: colors.text,
                      borderColor: colors.primary,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.vsText, { color: colors.textMuted }]}>X</Text>
              <View style={styles.scoreTeamCol}>
                <Text
                  style={[styles.scoreTeamLabel, { color: colors.secondary }]}
                >
                  {teamInFieldB?.name}
                </Text>
                <TextInput
                  value={goalsB}
                  onChangeText={setGoalsB}
                  keyboardType="number-pad"
                  maxLength={2}
                  style={[
                    styles.scoreInput,
                    {
                      backgroundColor: colors.surfaceHighlight,
                      color: colors.text,
                      borderColor: colors.secondary,
                    },
                  ]}
                />
              </View>
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={() => setScoreModalVisible(false)}
                style={[
                  styles.modalBtn,
                  { backgroundColor: colors.surfaceHighlight },
                ]}
              >
                <Text style={{ color: colors.text, fontWeight: '700' }}>
                  Cancelar
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSaveScore}
                style={[styles.modalBtn, { backgroundColor: colors.primary }]}
              >
                <Text
                  style={{ color: colors.primaryForeground, fontWeight: '800' }}
                >
                  Confirmar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL: CARA OU COROA (MOEDA) */}
      <Modal visible={coinModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.secondary },
            ]}
          >
            <View style={{ alignItems: 'center', gap: 10 }}>
              <Coins size={42} color={colors.secondary} />
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Empate! Decisão na Moeda
              </Text>
              {!coinResult ? (
                <TouchableOpacity
                  onPress={handleFlipCoin}
                  style={[
                    styles.drawBtn,
                    { backgroundColor: colors.secondary, marginTop: 8 },
                  ]}
                >
                  <Text style={{ color: '#090D16', fontWeight: '900' }}>
                    Jogar a Moeda
                  </Text>
                </TouchableOpacity>
              ) : (
                <>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: '800',
                      color: colors.primary,
                      textAlign: 'center',
                    }}
                  >
                    {coinResult} venceu na moeda e fica em campo!
                  </Text>
                  <TouchableOpacity
                    onPress={() => setCoinModalVisible(false)}
                    style={[
                      styles.drawBtn,
                      { backgroundColor: colors.primary, marginTop: 8 },
                    ]}
                  >
                    <Text
                      style={{
                        color: colors.primaryForeground,
                        fontWeight: '800',
                      }}
                    >
                      OK
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL: COMPLETAR TIME INCOMPLETO */}
      <Modal visible={fillModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Completar {teamToFillIndex !== null ? teamQueue[teamToFillIndex]?.name : ''}
            </Text>
            <Text style={[styles.modalDesc, { color: colors.textMuted }]}>
              Toque nos jogadores de A/B para emprestar a este time:
            </Text>
            <ScrollView style={{ maxHeight: 240 }}>
              {guestCandidates.map((p) => (
                <TouchableOpacity
                  key={p.id}
                  onPress={() => handleAddGuestToTeam(p)}
                  style={[
                    styles.guestRow,
                    { backgroundColor: colors.surfaceHighlight },
                  ]}
                >
                  <Text style={{ color: colors.text, fontWeight: '700' }}>
                    {p.name} ({p.position})
                  </Text>
                  <Text style={{ color: colors.primary, fontWeight: '800' }}>
                    + Chamar
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              onPress={() => setFillModalVisible(false)}
              style={[
                styles.modalBtn,
                { backgroundColor: colors.primary, marginTop: 14 },
              ]}
            >
              <Text
                style={{ color: colors.primaryForeground, fontWeight: '800' }}
              >
                Concluir
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 52,
    paddingBottom: 14,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center', marginHorizontal: 10 },
  groupTitle: { fontSize: 17, fontWeight: '900' },
  groupSub: { fontSize: 11.5, marginTop: 2 },
  content: { padding: 18, paddingBottom: 110 },
  summaryCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 18,
  },
  summaryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: { fontSize: 12.5, fontWeight: '600' },
  summaryBigCount: { fontSize: 24, fontWeight: '900', marginTop: 2 },
  drawBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  drawBtnText: { fontSize: 14, fontWeight: '800' },
  sectionBlock: { marginBottom: 18 },
  sectionTitle: { fontSize: 15.5, fontWeight: '800', marginBottom: 10 },
  matchCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
    gap: 12,
  },
  versusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  versusTeam: { fontSize: 14.5, fontWeight: '900' },
  versusX: { fontSize: 12, fontWeight: '900' },
  teamsColumns: { flexDirection: 'row', gap: 10 },
  miniPlayer: { fontSize: 12.5, marginBottom: 3 },
  scoreActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  scoreActionBtnText: { color: '#090D16', fontSize: 14, fontWeight: '900' },
  queueCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
    gap: 6,
  },
  queueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  queueTitle: { fontSize: 13.5, fontWeight: '800' },
  fillBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  fillBtnText: { color: '#090D16', fontSize: 11, fontWeight: '900' },
  queuePlayersText: { fontSize: 12 },
  presenceTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  addPlayerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  addPlayerText: { fontSize: 12.5, fontWeight: '800' },
  playerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
  },
  playerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  arrivalBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  playerName: { fontSize: 14.5, fontWeight: '800' },
  playerMeta: { fontSize: 11.5, marginTop: 2 },
  tableContainer: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingRight: 10,
    borderBottomWidth: 1,
  },
  zoneIndicator: { width: 4, height: '100%', marginRight: 6 },
  colRank: { width: 28, fontSize: 12.5 },
  colName: { flex: 1, fontSize: 13.5, fontWeight: '700' },
  colStat: { width: 32, textAlign: 'center', fontSize: 12.5 },
  bottomNavBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 24,
    borderTopWidth: 1,
    gap: 12,
  },
  bottomNavItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 14,
  },
  bottomNavText: { fontSize: 14, fontWeight: '800' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: { borderRadius: 18, borderWidth: 1, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 10 },
  modalDesc: { fontSize: 13, marginBottom: 12 },
  modalInput: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    marginBottom: 12,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  miniChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    marginVertical: 14,
  },
  scoreTeamCol: { alignItems: 'center', gap: 8 },
  scoreTeamLabel: { fontSize: 14, fontWeight: '900' },
  scoreInput: {
    width: 72,
    height: 64,
    borderRadius: 14,
    borderWidth: 2,
    textAlign: 'center',
    fontSize: 28,
    fontWeight: '900',
  },
  vsText: { fontSize: 20, fontWeight: '900', marginTop: 22 },
  guestRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
  },
  modalActions: { flexDirection: 'row', gap: 10 },
  modalBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
});