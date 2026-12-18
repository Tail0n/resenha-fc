// src/PlayerHistoryScreen.tsx
// Tela de Histórico Multi-Baba e Configuração de Posição Secundária do Jogador.
// Permite ao jogador:
// 1. Visualizar suas estatísticas gerais somando todos os babas que participa.
// 2. Escolher ou alterar sua Posição Secundária (para cobrir vagas faltantes no sorteio).
// 3. Acompanhar o desempenho separado em cada grupo/baba.

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Alert,
} from 'react-native';
import {
  ArrowLeft,
  Trophy,
  Target,
  Edit3,
  Shield,
  Calendar,
} from 'lucide-react-native';
import { AppTheme, ThemeMode } from './theme';
import { Position, UserSetupData } from './OnboardingScreen';
import { BabaGroup } from './PresidentGroupsScreen';

interface PlayerHistoryScreenProps {
  themeMode: ThemeMode;
  userData: UserSetupData;
  groups: BabaGroup[];
  onUpdateSecondaryPosition: (secondaryPosition: Position) => void;
  onBack: () => void;
}

export function PlayerHistoryScreen({
  themeMode,
  userData,
  groups,
  onUpdateSecondaryPosition,
  onBack,
}: PlayerHistoryScreenProps) {
  const colors = AppTheme[themeMode];

  // Posição secundária selecionada no momento
  const [secondaryPos, setSecondaryPos] = useState<Position>(
    (userData as UserSetupData & { secondaryPosition?: Position })
      .secondaryPosition || 'ZAG'
  );
  const [modalVisible, setModalVisible] = useState(false);

  // Lista completa de posições (Campo e Quadra)
  const fieldPositions: Position[] = ['GOL', 'ZAG', 'LAT', 'MEI', 'ATA'];
  const courtPositions: Position[] = ['GOL', 'FIX', 'ALA', 'PIV'];

  // Dados consolidados de exemplo por baba (integrado aos grupos reais do usuário)
  const historyByGroup = groups.map((group, idx) => {
    const matches = 6 + (idx % 5);
    const wins = 4 + (idx % 3);
    const draws = 1;
    const losses = Math.max(0, matches - wins - draws);
    const goals = 5 + (idx % 6);
    const winRate = Math.round((wins / matches) * 100);

    return {
      group,
      matches,
      wins,
      draws,
      losses,
      goals,
      winRate,
    };
  });

  // Totais gerais somando todos os babas
  const totalMatches = historyByGroup.reduce((s, item) => s + item.matches, 0);
  const totalWins = historyByGroup.reduce((s, item) => s + item.wins, 0);
  const totalDraws = historyByGroup.reduce((s, item) => s + item.draws, 0);
  const totalLosses = historyByGroup.reduce((s, item) => s + item.losses, 0);
  const totalGoals = historyByGroup.reduce((s, item) => s + item.goals, 0);
  const overallWinRate =
    totalMatches > 0 ? Math.round((totalWins / totalMatches) * 100) : 0;

  const handleSelectSecondary = (pos: Position) => {
    setSecondaryPos(pos);
    onUpdateSecondaryPosition(pos);
    setModalVisible(false);
    Alert.alert(
      'Posição Atualizada!',
      `Sua posição secundária agora é ${pos}. Nos próximos sorteios, o app poderá escalar você nessa função se faltar jogador.`
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* CABEÇALHO */}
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

        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Meu Histórico
          </Text>
          <Text style={[styles.headerSub, { color: colors.textMuted }]}>
            {userData.name} • {groups.length} baba(s)
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* CARTÃO DE POSIÇÃO PRINCIPAL & SECUNDÁRIA */}
        <View
          style={[
            styles.positionCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.positionHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Shield size={18} color={colors.primary} />
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                Minhas Posições no Sorteio
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => setModalVisible(true)}
              style={[
                styles.editPosBtn,
                { backgroundColor: colors.surfaceHighlight },
              ]}
            >
              <Edit3 size={14} color={colors.primary} />
              <Text style={[styles.editPosText, { color: colors.primary }]}>
                Alterar
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.posBadgesRow}>
            <View
              style={[
                styles.posBadgeBox,
                { backgroundColor: colors.surfaceHighlight },
              ]}
            >
              <Text style={[styles.posBadgeLabel, { color: colors.textMuted }]}>
                Principal
              </Text>
              <Text style={[styles.posBadgeValue, { color: colors.primary }]}>
                {userData.fieldPosition || userData.courtPosition || userData.position}
              </Text>
            </View>

            <View
              style={[
                styles.posBadgeBox,
                {
                  backgroundColor: colors.surfaceHighlight,
                  borderColor: colors.secondary,
                  borderWidth: 1,
                },
              ]}
            >
              <Text style={[styles.posBadgeLabel, { color: colors.textMuted }]}>
                Secundária (Coringa)
              </Text>
              <Text style={[styles.posBadgeValue, { color: colors.secondary }]}>
                {secondaryPos}
              </Text>
            </View>
          </View>
        </View>

        {/* RESUMO GERAL DE ESTATÍSTICAS */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Resumo Geral (Todos os Babas)
        </Text>

        <View style={styles.statsGrid}>
          <View
            style={[
              styles.statBox,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Trophy size={18} color={colors.primary} />
            <Text style={[styles.statNumber, { color: colors.text }]}>
              {overallWinRate}%
            </Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              Aproveitamento
            </Text>
          </View>

          <View
            style={[
              styles.statBox,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Calendar size={18} color={colors.secondary} />
            <Text style={[styles.statNumber, { color: colors.text }]}>
              {totalMatches}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              Jogos
            </Text>
          </View>

          <View
            style={[
              styles.statBox,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Target size={18} color={colors.primary} />
            <Text style={[styles.statNumber, { color: colors.text }]}>
              {totalGoals}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              Gols
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.wdlRow,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.wdlText, { color: colors.primary }]}>
            {totalWins} Vitórias
          </Text>
          <Text style={{ color: colors.textMuted }}>•</Text>
          <Text style={[styles.wdlText, { color: colors.secondary }]}>
            {totalDraws} Empates
          </Text>
          <Text style={{ color: colors.textMuted }}>•</Text>
          <Text style={[styles.wdlText, { color: colors.danger }]}>
            {totalLosses} Derrotas
          </Text>
        </View>

        {/* HISTÓRICO SEPARADO POR BABA */}
        <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 22 }]}>
          Desempenho por Baba
        </Text>

        {historyByGroup.length === 0 ? (
          <View
            style={[
              styles.emptyBox,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              Você ainda não participou de nenhum baba. Entre em um grupo com o
              código de convite para começar a registrar seu histórico!
            </Text>
          </View>
        ) : (
          historyByGroup.map((item) => (
            <View
              key={item.group.id}
              style={[
                styles.groupHistoryCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.groupHistoryHeader}>
                <Text style={[styles.groupName, { color: colors.text }]}>
                  {item.group.name}
                </Text>
                <Text style={[styles.groupWinRate, { color: colors.primary }]}>
                  {item.winRate}% vitórias
                </Text>
              </View>
              <Text style={[styles.groupMeta, { color: colors.textMuted }]}>
                {item.group.modality === 'FIELD' ? 'Campo' : 'Quadra'} •{' '}
                {item.matches}J | {item.wins}V {item.draws}E {item.losses}D •{' '}
                {item.goals} gols
              </Text>
            </View>
          ))
        )}
      </ScrollView>

      {/* MODAL PARA ESCOLHER POSIÇÃO SECUNDÁRIA */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Escolher Posição Secundária
            </Text>
            <Text style={[styles.modalDesc, { color: colors.textMuted }]}>
              Escolha uma posição alternativa para ajudar o time quando faltar
              alguém na hora do sorteio:
            </Text>

            <Text style={[styles.modalLabel, { color: colors.text }]}>
              Campo / Society:
            </Text>
            <View style={styles.chipWrap}>
              {fieldPositions.map((pos) => (
                <TouchableOpacity
                  key={`field_${pos}`}
                  onPress={() => handleSelectSecondary(pos)}
                  style={[
                    styles.miniChip,
                    {
                      backgroundColor:
                        secondaryPos === pos
                          ? colors.secondary
                          : colors.surfaceHighlight,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontWeight: '800',
                      color: secondaryPos === pos ? '#090D16' : colors.text,
                    }}
                  >
                    {pos}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.modalLabel, { color: colors.text, marginTop: 14 }]}>
              Quadra (Futsal):
            </Text>
            <View style={styles.chipWrap}>
              {courtPositions.map((pos) => (
                <TouchableOpacity
                  key={`court_${pos}`}
                  onPress={() => handleSelectSecondary(pos)}
                  style={[
                    styles.miniChip,
                    {
                      backgroundColor:
                        secondaryPos === pos
                          ? colors.secondary
                          : colors.surfaceHighlight,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontWeight: '800',
                      color: secondaryPos === pos ? '#090D16' : colors.text,
                    }}
                  >
                    {pos}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={[
                styles.closeModalBtn,
                { backgroundColor: colors.surfaceHighlight },
              ]}
            >
              <Text style={{ color: colors.text, fontWeight: '700' }}>
                Fechar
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
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '900' },
  headerSub: { fontSize: 12, marginTop: 2 },
  content: { padding: 18, paddingBottom: 40 },
  positionCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 22,
  },
  positionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: { fontSize: 15, fontWeight: '800' },
  editPosBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  editPosText: { fontSize: 12, fontWeight: '800' },
  posBadgesRow: { flexDirection: 'row', gap: 10 },
  posBadgeBox: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  posBadgeLabel: { fontSize: 11.5, marginBottom: 4 },
  posBadgeValue: { fontSize: 20, fontWeight: '900' },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 12 },
  statsGrid: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  statBox: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  statNumber: { fontSize: 20, fontWeight: '900' },
  statLabel: { fontSize: 11.5 },
  wdlRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  wdlText: { fontSize: 13, fontWeight: '800' },
  emptyBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
  },
  emptyText: { fontSize: 13, textAlign: 'center', lineHeight: 19 },
  groupHistoryCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  groupHistoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  groupName: { fontSize: 15, fontWeight: '800' },
  groupWinRate: { fontSize: 12.5, fontWeight: '800' },
  groupMeta: { fontSize: 12.5 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: { borderRadius: 18, borderWidth: 1, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 8 },
  modalDesc: { fontSize: 13, lineHeight: 18, marginBottom: 14 },
  modalLabel: { fontSize: 13, fontWeight: '700', marginBottom: 8 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  miniChip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 10 },
  closeModalBtn: {
    marginTop: 20,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
});