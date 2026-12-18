// src/PlayerGroupDetailScreen.tsx
// Tela interna EXCLUSIVA do Jogador no Resenha FC.
// Diferente do Presidente:
// - NÃO pode sortear times, adicionar diaristas, alterar presença de terceiros ou lançar placares.
// - Pode confirmar/desmarcar APENAS a própria presença.
// - Visualiza a ordem de chegada (#1, #2...) e acompanha a Tabela Brasileirão.

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
} from 'react-native';
import {
  ArrowLeft,
  Users,
  Trophy,
  CheckCircle2,
  Circle,
} from 'lucide-react-native';
import { AppTheme, ThemeMode } from './theme';
import { BabaGroup } from './PresidentGroupsScreen';
import { Position, PreferredFoot, UserSetupData } from './OnboardingScreen';
import { Player, getPlayerWinRate } from './teamBalancer';

type BottomTab = 'PRESENCE' | 'TABLE';

interface PlayerGroupDetailScreenProps {
  themeMode: ThemeMode;
  group: BabaGroup;
  userData: UserSetupData;
  onBack: () => void;
}

export function PlayerGroupDetailScreen({
  themeMode,
  group,
  userData,
  onBack,
}: PlayerGroupDetailScreenProps) {
  const colors = AppTheme[themeMode];
  const playersPerTeam = group.playersPerTeam || 7;
  const initialSlots = playersPerTeam * 2;

  const [activeTab, setActiveTab] = useState<BottomTab>('PRESENCE');

  const myPosition: Position =
    group.modality === 'COURT'
      ? userData.courtPosition || 'ALA'
      : userData.fieldPosition || 'MEI';

  // Elenco de exemplo (com o usuário logado incluído)
  const [players, setPlayers] = useState<Player[]>(() => {
    const names = [
      'Muralha', 'Gato Félix', 'Xerife', 'Canhota', 'Maestro',
      'Tanque', 'Foguete', 'Paredão', 'Motorzinho', 'Imperador',
      `${userData.name} (Você)`,
    ];
    const positions: Position[] =
      group.modality === 'COURT'
        ? ['GOL', 'FIX', 'ALA', 'PIV']
        : ['GOL', 'ZAG', 'LAT', 'MEI', 'ATA'];
    const feet: PreferredFoot[] = ['RIGHT', 'LEFT', 'BOTH'];

    return names.map((name, idx) => {
      const isMe = idx === names.length - 1;
      return {
        id: isMe ? 'me' : String(idx + 1),
        name,
        position: isMe ? myPosition : positions[idx % positions.length],
        preferredFoot: isMe ? userData.preferredFoot : feet[idx % feet.length],
        isConfirmed: !isMe, // Começa desmarcado para o jogador testar o botão de confirmar
        arrivalOrder: isMe ? 999 : idx + 1,
        points: 18 - (idx % 9),
        matches: 8,
        wins: Math.max(1, 6 - (idx % 5)),
        draws: 1,
        losses: 1 + (idx % 4),
        goalsFor: 15 - (idx % 6),
        goalsAgainst: 8 + (idx % 5),
      };
    });
  });

  const me = players.find((p) => p.id === 'me');
  const isMeConfirmed = Boolean(me?.isConfirmed);
  const confirmedCount = players.filter((p) => p.isConfirmed).length;

  const orderedPresenceList = [...players].sort((a, b) => {
    if (a.isConfirmed && !b.isConfirmed) return -1;
    if (!a.isConfirmed && b.isConfirmed) return 1;
    return a.arrivalOrder - b.arrivalOrder;
  });

  // Permite ao jogador confirmar ou cancelar APENAS a própria presença
  const handleToggleMyPresence = () => {
    setPlayers((prev) => {
      const maxOrder = prev.reduce(
        (max, item) =>
          item.isConfirmed && item.arrivalOrder > max ? item.arrivalOrder : max,
        0
      );

      return prev.map((p) => {
        if (p.id !== 'me') return p;
        const nextConfirmed = !p.isConfirmed;
        return {
          ...p,
          isConfirmed: nextConfirmed,
          arrivalOrder: nextConfirmed ? maxOrder + 1 : 999,
        };
      });
    });
  };

  const sortedTable = [...players].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.wins !== a.wins) return b.wins - a.wins;
    return b.goalsFor - b.goalsAgainst - (a.goalsFor - a.goalsAgainst);
  });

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

        <View style={styles.headerRightBrand}>
          <View style={{ alignItems: 'flex-end' }}>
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
          <Image
            source={require('../assets/logo.png')}
            style={{ width: 38, height: 38, borderRadius: 10 }}
          />
        </View>
      </View>

      {/* ABA 1: LISTA DE PRESENÇA (SOMENTE LEITURA + CONFIRMAÇÃO PRÓPRIA) */}
      {activeTab === 'PRESENCE' && (
        <ScrollView contentContainerStyle={styles.content}>
          {/* Cartão de destaque com o botão da própria presença */}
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
                onPress={handleToggleMyPresence}
                style={[
                  styles.myPresenceBtn,
                  {
                    backgroundColor: isMeConfirmed
                      ? colors.surfaceHighlight
                      : colors.primary,
                    borderColor: isMeConfirmed ? colors.primary : colors.primary,
                    borderWidth: 1.5,
                  },
                ]}
              >
                {isMeConfirmed ? (
                  <CheckCircle2 size={18} color={colors.primary} />
                ) : (
                  <Circle size={18} color={colors.primaryForeground} />
                )}
                <Text
                  style={[
                    styles.myPresenceBtnText,
                    {
                      color: isMeConfirmed
                        ? colors.primary
                        : colors.primaryForeground,
                    },
                  ]}
                >
                  {isMeConfirmed ? 'Estou Confirmado' : 'Confirmar Presença'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Ordem de Chegada
          </Text>

          {orderedPresenceList.map((player, index) => {
            const isMe = player.id === 'me';
            const arrivalNum = player.isConfirmed ? index + 1 : null;
            const isInitialSlot =
              arrivalNum !== null && arrivalNum <= initialSlots;

            return (
              <View
                key={player.id}
                style={[
                  styles.playerCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: isMe
                      ? colors.secondary
                      : player.isConfirmed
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
                      {Math.round(getPlayerWinRate(player))}%)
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
              </View>
            );
          })}
        </ScrollView>
      )}

      {/* ABA 2: TABELA BRASILEIRÃO (SOMENTE LEITURA) */}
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
  },
  summaryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  summaryLabel: { fontSize: 12.5, fontWeight: '600' },
  summaryBigCount: { fontSize: 24, fontWeight: '900', marginTop: 2 },
  myPresenceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
  },
  myPresenceBtnText: { fontSize: 13.5, fontWeight: '800' },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 12 },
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
});