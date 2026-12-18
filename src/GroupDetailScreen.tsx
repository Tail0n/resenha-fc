// src/GroupDetailScreen.tsx
// Tela interna de um grupo do Resenha FC seguindo o protótipo:
// - Cabeçalho com botão voltar + nome/logo do Resenha FC
// - Barra de navegação INFERIOR (Bottom Bar) com: "Lista de Presença" e "Tabela"
// - Cartão resumo no topo da Lista de Presença com contador e botão "Sortear Times"
// - Exibição dos Times Sorteados diretamente na tela após o sorteio + registro de placar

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
  CheckSquare,
  Square,
  Clock,
  X,
} from 'lucide-react-native';
import { AppTheme, ThemeMode } from './theme';
import { BabaGroup } from './GroupsScreen';
import { Position, PreferredFoot, UserSetupData } from './OnboardingScreen';
import {
  Player,
  BalancedDrawResult,
  generateBalancedTeams,
  getPlayerWinRate,
} from './teamBalancer';

// As 2 abas do menu inferior conforme o protótipo
type BottomTab = 'PRESENCE' | 'TABLE';

interface GroupDetailScreenProps {
  themeMode: ThemeMode;
  group: BabaGroup;
  userData: UserSetupData;
  onBack: () => void;
}

export function GroupDetailScreen({
  themeMode,
  group,
  userData,
  onBack,
}: GroupDetailScreenProps) {
  const colors = AppTheme[themeMode];
  const isPresident = group.isPresident;
  const playersPerTeam = group.playersPerTeam || 6;

  // Aba ativa no menu inferior ('PRESENCE' ou 'TABLE')
  const [activeTab, setActiveTab] = useState<BottomTab>('PRESENCE');

  // Caixinha de seleção do modo de sorteio:
  // true = somente Time A e B (iniciais por ordem de chegada)
  // false = todos os confirmados divididos pela quantidade de times
  const [onlyInitialTwoTeams, setOnlyInitialTwoTeams] = useState<boolean>(true);

  const myPositionInGroup: Position =
    group.modality === 'COURT'
      ? userData.courtPosition || 'ALA'
      : userData.fieldPosition || 'MEI';

  // Elenco inicial com 12 boleiros em ordem de chegada
  const [players, setPlayers] = useState<Player[]>([
    {
      id: 'me',
      name: `${userData.name} (Você)`,
      position: myPositionInGroup,
      preferredFoot: userData.preferredFoot,
      isConfirmed: true,
      arrivalOrder: 1,
      points: 18,
      matches: 8,
      wins: 6,
      draws: 0,
      losses: 2,
      goalsFor: 14,
      goalsAgainst: 8,
    },
    {
      id: '2',
      name: 'Muralha',
      position: 'GOL',
      preferredFoot: 'RIGHT',
      isConfirmed: true,
      arrivalOrder: 2,
      points: 16,
      matches: 8,
      wins: 5,
      draws: 1,
      losses: 2,
      goalsFor: 12,
      goalsAgainst: 7,
    },
    {
      id: '3',
      name: 'Gato Félix',
      position: 'GOL',
      preferredFoot: 'LEFT',
      isConfirmed: true,
      arrivalOrder: 3,
      points: 10,
      matches: 8,
      wins: 3,
      draws: 1,
      losses: 4,
      goalsFor: 9,
      goalsAgainst: 13,
    },
    {
      id: '4',
      name: 'Xerife',
      position: group.modality === 'COURT' ? 'FIX' : 'ZAG',
      preferredFoot: 'RIGHT',
      isConfirmed: true,
      arrivalOrder: 4,
      points: 15,
      matches: 7,
      wins: 5,
      draws: 0,
      losses: 2,
      goalsFor: 11,
      goalsAgainst: 6,
    },
    {
      id: '5',
      name: 'Canhota',
      position: group.modality === 'COURT' ? 'ALA' : 'LAT',
      preferredFoot: 'LEFT',
      isConfirmed: true,
      arrivalOrder: 5,
      points: 19,
      matches: 8,
      wins: 6,
      draws: 1,
      losses: 1,
      goalsFor: 16,
      goalsAgainst: 7,
    },
    {
      id: '6',
      name: 'Maestro',
      position: group.modality === 'COURT' ? 'ALA' : 'MEI',
      preferredFoot: 'BOTH',
      isConfirmed: true,
      arrivalOrder: 6,
      points: 13,
      matches: 8,
      wins: 4,
      draws: 1,
      losses: 3,
      goalsFor: 12,
      goalsAgainst: 11,
    },
    {
      id: '7',
      name: 'Tanque',
      position: group.modality === 'COURT' ? 'PIV' : 'ATA',
      preferredFoot: 'RIGHT',
      isConfirmed: true,
      arrivalOrder: 7,
      points: 21,
      matches: 8,
      wins: 7,
      draws: 0,
      losses: 1,
      goalsFor: 19,
      goalsAgainst: 8,
    },
    {
      id: '8',
      name: 'Foguete',
      position: group.modality === 'COURT' ? 'PIV' : 'ATA',
      preferredFoot: 'LEFT',
      isConfirmed: true,
      arrivalOrder: 8,
      points: 7,
      matches: 7,
      wins: 2,
      draws: 1,
      losses: 4,
      goalsFor: 8,
      goalsAgainst: 14,
    },
    {
      id: '9',
      name: 'Paredão',
      position: 'GOL',
      preferredFoot: 'RIGHT',
      isConfirmed: true,
      arrivalOrder: 9,
      points: 12,
      matches: 6,
      wins: 4,
      draws: 0,
      losses: 2,
      goalsFor: 10,
      goalsAgainst: 9,
    },
    {
      id: '10',
      name: 'Motorzinho',
      position: group.modality === 'COURT' ? 'ALA' : 'MEI',
      preferredFoot: 'RIGHT',
      isConfirmed: true,
      arrivalOrder: 10,
      points: 14,
      matches: 8,
      wins: 4,
      draws: 2,
      losses: 2,
      goalsFor: 13,
      goalsAgainst: 10,
    },
    {
      id: '11',
      name: 'Imperador',
      position: group.modality === 'COURT' ? 'PIV' : 'ATA',
      preferredFoot: 'BOTH',
      isConfirmed: true,
      arrivalOrder: 11,
      points: 17,
      matches: 8,
      wins: 5,
      draws: 2,
      losses: 1,
      goalsFor: 15,
      goalsAgainst: 9,
    },
    {
      id: '12',
      name: 'Pitbull',
      position: group.modality === 'COURT' ? 'FIX' : 'ZAG',
      preferredFoot: 'LEFT',
      isConfirmed: true,
      arrivalOrder: 12,
      points: 9,
      matches: 7,
      wins: 3,
      draws: 0,
      losses: 4,
      goalsFor: 7,
      goalsAgainst: 12,
    },
  ]);

  // Resultado do sorteio (quando preenchido, mostra os times sorteados)
  const [drawResult, setDrawResult] = useState<BalancedDrawResult | null>(null);

  // Modal para adicionar jogador/diarista (Presidente)
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerPos, setNewPlayerPos] = useState<Position>(
    group.modality === 'COURT' ? 'ALA' : 'MEI'
  );
  const [newPlayerFoot, setNewPlayerFoot] = useState<PreferredFoot>('RIGHT');

  // Modal para registrar placar entre dois times sorteados (Presidente)
  const [scoreModalVisible, setScoreModalVisible] = useState(false);
  const [teamLeftIndex, setTeamLeftIndex] = useState(0);
  const [teamRightIndex, setTeamRightIndex] = useState(1);
  const [goalsLeft, setGoalsLeft] = useState('0');
  const [goalsRight, setGoalsRight] = useState('0');

  const confirmedCount = players.filter((p) => p.isConfirmed).length;

  // Ordena lista de presença: confirmados primeiro (ordem de chegada), depois não confirmados
  const orderedPresenceList = [...players].sort((a, b) => {
    if (a.isConfirmed && !b.isConfirmed) return -1;
    if (!a.isConfirmed && b.isConfirmed) return 1;
    return a.arrivalOrder - b.arrivalOrder;
  });

  // Confirma ou desmarca presença
  const toggleConfirmation = (playerId: string) => {
    if (!isPresident && playerId !== 'me') {
      Alert.alert(
        'Apenas Presidente',
        'Somente o presidente do baba pode alterar a presença de outros boleiros.'
      );
      return;
    }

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

  // Executa o sorteio respeitando o checkbox e o tamanho do campo
  const handleDrawTeams = () => {
    if (confirmedCount < 4) {
      Alert.alert(
        'Poucos confirmados',
        'É preciso ter pelo menos 4 jogadores confirmados para sortear os times.'
      );
      return;
    }

    const result = generateBalancedTeams(
      players,
      playersPerTeam,
      onlyInitialTwoTeams
    );
    setDrawResult(result);
    setTeamLeftIndex(0);
    setTeamRightIndex(1);
  };

  // Adiciona novo jogador/diarista ao elenco (Presidente)
  const handleAddPlayer = () => {
    if (!newPlayerName.trim()) {
      Alert.alert('Nome obrigatório', 'Digite o nome ou apelido do jogador.');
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

  // Registra o placar entre os dois times selecionados e atualiza a Tabela Brasileirão
  const handleSaveScore = () => {
    if (!drawResult || drawResult.teams.length < 2) return;
    if (teamLeftIndex === teamRightIndex) {
      Alert.alert('Times iguais', 'Selecione dois times diferentes para a partida.');
      return;
    }

    const teamA = drawResult.teams[teamLeftIndex];
    const teamB = drawResult.teams[teamRightIndex];
    const scoreA = parseInt(goalsLeft, 10) || 0;
    const scoreB = parseInt(goalsRight, 10) || 0;

    const teamAIds = new Set(teamA.players.map((p) => p.id));
    const teamBIds = new Set(teamB.players.map((p) => p.id));

    setPlayers((prev) =>
      prev.map((player) => {
        const inA = teamAIds.has(player.id);
        const inB = teamBIds.has(player.id);
        if (!inA && !inB) return player;

        const myGoals = inA ? scoreA : scoreB;
        const oppGoals = inA ? scoreB : scoreA;

        const won = myGoals > oppGoals;
        const drew = myGoals === oppGoals;
        const lost = myGoals < oppGoals;

        return {
          ...player,
          matches: player.matches + 1,
          wins: player.wins + (won ? 1 : 0),
          draws: player.draws + (drew ? 1 : 0),
          losses: player.losses + (lost ? 1 : 0),
          points: player.points + (won ? 3 : drew ? 1 : 0),
          goalsFor: player.goalsFor + myGoals,
          goalsAgainst: player.goalsAgainst + oppGoals,
        };
      })
    );

    setScoreModalVisible(false);
    setGoalsLeft('0');
    setGoalsRight('0');
    setActiveTab('TABLE');
    Alert.alert(
      'Placar Registrado!',
      `${teamA.name} ${scoreA} x ${scoreB} ${teamB.name}\nA tabela e o % de vitórias foram atualizados!`
    );
  };

  const getFootBadge = (foot: PreferredFoot) => {
    if (foot === 'LEFT') return 'Canhoto';
    if (foot === 'RIGHT') return 'Destro';
    return 'Ambidestro';
  };

  // Ordenação oficial estilo Brasileirão: Pontos > Vitórias > Saldo de Gols
  const sortedTable = [...players].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.wins !== a.wins) return b.wins - a.wins;
    const sgA = a.goalsFor - a.goalsAgainst;
    const sgB = b.goalsFor - b.goalsAgainst;
    return sgB - sgA;
  });

  const availablePositions: Position[] =
    group.modality === 'COURT'
      ? ['GOL', 'FIX', 'ALA', 'PIV']
      : ['GOL', 'ZAG', 'LAT', 'MEI', 'ATA'];

  const initialSlots = playersPerTeam * 2;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* CABEÇALHO SUPERIOR (Voltar à esquerda + Logo/Nome do Grupo à direita conforme protótipo) */}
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
            { backgroundColor: colors.surfaceHighlight, borderColor: colors.border },
          ]}
        >
          <ArrowLeft size={20} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.headerRightBrand}>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={[styles.groupTitle, { color: colors.text }]} numberOfLines={1}>
              {group.name}
            </Text>
            <Text style={[styles.groupSub, { color: colors.textMuted }]}>
              {group.modality === 'FIELD' ? 'Campo' : 'Quadra'} ({playersPerTeam}x
              {playersPerTeam}) • Cód: {group.code}
            </Text>
          </View>
          <Image
            source={require('../assets/logo.png')}
            style={{ width: 38, height: 38, borderRadius: 10 }}
          />
        </View>
      </View>

      {/* CONTEÚDO PRINCIPAL 1: LISTA DE PRESENÇA & TIMES SORTEADOS */}
      {activeTab === 'PRESENCE' && (
        <ScrollView contentContainerStyle={styles.content}>
          {/* CARTÃO DE DESTAQUE DO PROTOTIPO (Confirmados + Botão Sortear Times) */}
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
                  <Text style={{ fontSize: 16, color: colors.textMuted }}>
                    / {players.length} boleiros
                  </Text>
                </Text>
              </View>

              {isPresident && (
                <TouchableOpacity
                  onPress={handleDrawTeams}
                  style={[styles.drawBtn, { backgroundColor: colors.primary }]}
                >
                  <Shuffle size={18} color={colors.primaryForeground} />
                  <Text
                    style={[
                      styles.drawBtnText,
                      { color: colors.primaryForeground },
                    ]}
                  >
                    Sortear Times
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Caixinha de seleção: Somente Time A e B (iniciais por ordem de chegada) */}
            <TouchableOpacity
              onPress={() => setOnlyInitialTwoTeams(!onlyInitialTwoTeams)}
              style={[
                styles.checkboxRow,
                {
                  backgroundColor: colors.surfaceHighlight,
                  borderColor: onlyInitialTwoTeams
                    ? colors.primary
                    : colors.border,
                },
              ]}
            >
              {onlyInitialTwoTeams ? (
                <CheckSquare size={20} color={colors.primary} />
              ) : (
                <Square size={20} color={colors.textMuted} />
              )}
              <View style={{ flex: 1 }}>
                <Text style={[styles.checkboxTitle, { color: colors.text }]}>
                  Sortear somente Time A e B (Iniciais)
                </Text>
                <Text style={[styles.checkboxSub, { color: colors.textMuted }]}>
                  {onlyInitialTwoTeams
                    ? `Pega os ${initialSlots} primeiros que chegaram (${playersPerTeam}x${playersPerTeam} com goleiro).`
                    : `Sorteia todos os ${confirmedCount} presentes em times de ${playersPerTeam} jogadores.`}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* RESULTADO DO SORTEIO (Aparece logo abaixo quando os times são sorteados) */}
          {drawResult && (
            <View style={styles.drawnSection}>
              <View style={styles.drawnHeaderRow}>
                <Text style={[styles.sectionTitle, { color: colors.primary }]}>
                  Times Sorteados
                </Text>
                <TouchableOpacity
                  onPress={() => setDrawResult(null)}
                  style={styles.closeDrawBtn}
                >
                  <X size={16} color={colors.textMuted} />
                  <Text style={{ fontSize: 12, color: colors.textMuted }}>
                    Fechar
                  </Text>
                </TouchableOpacity>
              </View>

              {drawResult.teams.map((team, idx) => {
                const borderColor =
                  idx === 0
                    ? colors.primary
                    : idx === 1
                    ? colors.secondary
                    : colors.border;
                const titleColor =
                  idx === 0
                    ? colors.primary
                    : idx === 1
                    ? colors.secondary
                    : colors.text;

                return (
                  <View
                    key={team.id}
                    style={[
                      styles.teamBox,
                      { backgroundColor: colors.surface, borderColor },
                    ]}
                  >
                    <View style={styles.teamHeader}>
                      <Text style={[styles.teamTitle, { color: titleColor }]}>
                        {team.name} ({team.players.length}/{playersPerTeam})
                      </Text>
                      <Text style={[styles.teamRate, { color: colors.text }]}>
                        Força: {team.avgWinRate}%
                      </Text>
                    </View>

                    {team.players.map((p) => (
                      <View key={p.id} style={styles.teamPlayerRow}>
                        <Text style={[styles.posTag, { color: titleColor }]}>
                          {p.position}
                        </Text>
                        <Text
                          style={[styles.teamPlayerName, { color: colors.text }]}
                        >
                          {p.name}
                        </Text>
                        <Text
                          style={[
                            styles.playerRateSmall,
                            { color: colors.textMuted },
                          ]}
                        >
                          {Math.round(getPlayerWinRate(p))}%
                        </Text>
                      </View>
                    ))}
                  </View>
                );
              })}

              {/* Fila de Espera (quando sorteia só Time A e B) */}
              {drawResult.waitingPlayers.length > 0 && (
                <View
                  style={[
                    styles.waitingBox,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.waitingHeader}>
                    <Clock size={16} color={colors.secondary} />
                    <Text
                      style={[styles.waitingTitle, { color: colors.secondary }]}
                    >
                      Próximos / Aguardando Vaga ({drawResult.waitingPlayers.length})
                    </Text>
                  </View>

                  {drawResult.waitingPlayers.map((p, idx) => (
                    <Text
                      key={p.id}
                      style={[styles.waitingPlayer, { color: colors.textMuted }]}
                    >
                      {idx + 1}º da fila: {p.name} ({p.position})
                    </Text>
                  ))}
                </View>
              )}

              {/* Botão Registrar Placar (Presidente) */}
              {isPresident && (
                <TouchableOpacity
                  onPress={() => setScoreModalVisible(true)}
                  style={[
                    styles.scoreActionBtn,
                    { backgroundColor: colors.secondary },
                  ]}
                >
                  <Award size={19} color="#090D16" />
                  <Text style={styles.scoreActionBtnText}>
                    Registrar Placar da Partida
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* CABEÇALHO DA LISTA DE ORDEM DE CHEGADA */}
          <View style={styles.presenceTopRow}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Ordem de Chegada
            </Text>

            {isPresident && (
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
            )}
          </View>

          {/* LISTA DOS JOGADORES */}
          {orderedPresenceList.map((player, index) => {
            const winRate = Math.round(getPlayerWinRate(player));
            const arrivalNum = player.isConfirmed ? index + 1 : null;
            const isInsideInitialTwo =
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
                              backgroundColor: isInsideInitialTwo
                                ? colors.primary
                                : colors.secondary,
                            },
                          ]}
                        >
                          <Text
                            style={{
                              fontSize: 11,
                              fontWeight: '900',
                              color: isInsideInitialTwo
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

                    <Text style={[styles.playerMeta, { color: colors.textMuted }]}>
                      {player.position} • {getFootBadge(player.preferredFoot)} •{' '}
                      {player.wins}V/{player.matches}J ({winRate}%)
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.statusPill,
                    {
                      backgroundColor: player.isConfirmed
                        ? colors.surfaceHighlight
                        : colors.background,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: '800',
                      color: player.isConfirmed
                        ? colors.primary
                        : colors.textMuted,
                    }}
                  >
                    {player.isConfirmed ? 'VAI' : 'FORA'}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {/* CONTEÚDO PRINCIPAL 2: TABELA BRASILEIRÃO */}
      {activeTab === 'TABLE' && (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Classificação Geral do Baba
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
              const winRate = Math.round(getPlayerWinRate(player));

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
                    {winRate}%
                  </Text>
                </View>
              );
            })}
          </View>

          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View
                style={[styles.legendDot, { backgroundColor: colors.primary }]}
              />
              <Text style={[styles.legendText, { color: colors.textMuted }]}>
                Zona G4 (Elite do Baba)
              </Text>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[styles.legendDot, { backgroundColor: colors.danger }]}
              />
              <Text style={[styles.legendText, { color: colors.textMuted }]}>
                Zona da Resenha (Z4)
              </Text>
            </View>
          </View>
        </ScrollView>
      )}

      {/* BARRA DE NAVEGAÇÃO INFERIOR (BOTTOM BAR CONFORME PROTÓTIPO) */}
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

      {/* MODAL ADICIONAR JOGADOR (Presidente) */}
      <Modal visible={addModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Adicionar Boleiro / Diarista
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

            <Text style={[styles.modalLabel, { color: colors.text }]}>
              Posição:
            </Text>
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

            <Text
              style={[styles.modalLabel, { color: colors.text, marginTop: 12 }]}
            >
              Melhor Perna:
            </Text>
            <View style={styles.chipWrap}>
              {(
                [
                  { id: 'LEFT', label: 'Esquerda' },
                  { id: 'RIGHT', label: 'Direita' },
                  { id: 'BOTH', label: 'Ambas' },
                ] as { id: PreferredFoot; label: string }[]
              ).map((f) => (
                <TouchableOpacity
                  key={f.id}
                  onPress={() => setNewPlayerFoot(f.id)}
                  style={[
                    styles.miniChip,
                    {
                      backgroundColor:
                        newPlayerFoot === f.id
                          ? colors.secondary
                          : colors.surfaceHighlight,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontWeight: '800',
                      color: newPlayerFoot === f.id ? '#090D16' : colors.text,
                    }}
                  >
                    {f.label}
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

      {/* MODAL REGISTRAR PLACAR (Presidente) */}
      <Modal visible={scoreModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Placar Final da Partida
            </Text>
            <Text style={[styles.modalDesc, { color: colors.textMuted }]}>
              Selecione os dois times que jogaram e informe os gols.
            </Text>

            {drawResult && drawResult.teams.length > 2 && (
              <View style={{ marginBottom: 12 }}>
                <Text style={[styles.modalLabel, { color: colors.text }]}>
                  Confronto:
                </Text>
                <View style={styles.chipWrap}>
                  {drawResult.teams.map((t, idx) => (
                    <TouchableOpacity
                      key={t.id}
                      onPress={() => {
                        if (teamLeftIndex !== idx && teamRightIndex !== idx) {
                          setTeamRightIndex(idx);
                        }
                      }}
                      style={[
                        styles.miniChip,
                        {
                          backgroundColor:
                            teamLeftIndex === idx || teamRightIndex === idx
                              ? colors.primary
                              : colors.surfaceHighlight,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: '800',
                          color:
                            teamLeftIndex === idx || teamRightIndex === idx
                              ? colors.primaryForeground
                              : colors.text,
                        }}
                      >
                        {t.name.split(' ')[0]} {t.name.split(' ')[1]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            <View style={styles.scoreRow}>
              <View style={styles.scoreTeamCol}>
                <Text style={[styles.scoreTeamLabel, { color: colors.primary }]}>
                  {drawResult?.teams[teamLeftIndex]?.name.slice(0, 6) || 'TIME A'}
                </Text>
                <TextInput
                  value={goalsLeft}
                  onChangeText={setGoalsLeft}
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
                  {drawResult?.teams[teamRightIndex]?.name.slice(0, 6) || 'TIME B'}
                </Text>
                <TextInput
                  value={goalsRight}
                  onChangeText={setGoalsRight}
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
                  Salvar Placar
                </Text>
              </TouchableOpacity>
            </View>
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
  headerRightBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    justifyContent: 'flex-end',
    marginLeft: 12,
  },
  groupTitle: { fontSize: 17, fontWeight: '900' },
  groupSub: { fontSize: 11.5, marginTop: 2 },
  content: { padding: 18, paddingBottom: 110 },
  summaryCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 18,
    gap: 14,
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
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  checkboxTitle: { fontSize: 13.5, fontWeight: '800' },
  checkboxSub: { fontSize: 11.5, marginTop: 2, lineHeight: 16 },
  drawnSection: { marginBottom: 20 },
  drawnHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  closeDrawBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 4,
  },
  presenceTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800' },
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
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  playerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  arrivalBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  playerName: { fontSize: 15, fontWeight: '800' },
  playerMeta: { fontSize: 12, marginTop: 3 },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  teamBox: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
    marginBottom: 12,
  },
  teamHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  teamTitle: { fontSize: 15.5, fontWeight: '900' },
  teamRate: { fontSize: 12.5, fontWeight: '700' },
  teamPlayerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    gap: 10,
  },
  posTag: { width: 38, fontSize: 12.5, fontWeight: '900' },
  teamPlayerName: { flex: 1, fontSize: 14.5, fontWeight: '700' },
  playerRateSmall: { fontSize: 12, fontWeight: '600' },
  waitingBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  waitingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  waitingTitle: { fontSize: 13.5, fontWeight: '800' },
  waitingPlayer: { fontSize: 13, marginTop: 4 },
  scoreActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  scoreActionBtnText: {
    color: '#090D16',
    fontSize: 15,
    fontWeight: '900',
  },
  tableContainer: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    marginTop: 12,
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
  zoneIndicator: {
    width: 4,
    height: '100%',
    marginRight: 6,
  },
  colRank: { width: 28, fontSize: 12.5 },
  colName: { flex: 1, fontSize: 13.5, fontWeight: '700' },
  colStat: { width: 32, textAlign: 'center', fontSize: 12.5 },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 14,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12 },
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
  bottomNavText: {
    fontSize: 14,
    fontWeight: '800',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: { borderRadius: 18, borderWidth: 1, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 8 },
  modalDesc: { fontSize: 13, lineHeight: 18, marginBottom: 16 },
  modalLabel: { fontSize: 13, fontWeight: '700', marginBottom: 8 },
  modalInput: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    marginBottom: 12,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  miniChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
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
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 20 },
  modalBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
});
