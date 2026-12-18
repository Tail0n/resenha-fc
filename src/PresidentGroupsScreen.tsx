// src/PresidentGroupsScreen.tsx
// Tela de Grupos EXCLUSIVA do Presidente do Baba.
// Permite criar novos babas configurando:
// - Modalidade (Campo/Society ou Quadra/Futsal)
// - Quantidade de jogadores por time (contando com o goleiro)
// - Regra de empate (Saem os 2 se houver fila / Moeda se não houver, ou Sempre moeda)

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Alert,
  Image,
} from 'react-native';
import {
  Sun,
  Moon,
  PlusCircle,
  Trophy,
  Users,
  ChevronRight,
  LogOut,
  Shield,
  Coins,
  Repeat,
} from 'lucide-react-native';
import { AppTheme, ThemeMode } from './theme';
import { UserSetupData } from './OnboardingScreen';

// Regras configuráveis para desempate durante a rotação dos jogos
export type DrawRule = 'BOTH_OUT_OR_COIN' | 'ALWAYS_COIN';

// Modelo de um Grupo de Baba com as regras de negócio reais
export interface BabaGroup {
  id: string;
  name: string;
  code: string;
  modality: 'FIELD' | 'COURT';
  playersPerTeam: number; // Contando com o goleiro (ex: 7 -> 6 linha + 1 GOL)
  drawRule: DrawRule; // Regra de empate configurável por grupo
  membersCount: number;
  isPresident: boolean;
}

interface PresidentGroupsScreenProps {
  themeMode: ThemeMode;
  onToggleTheme: () => void;
  userData: UserSetupData;
  groups: BabaGroup[];
  onCreateGroup: (
    name: string,
    modality: 'FIELD' | 'COURT',
    playersPerTeam: number,
    drawRule: DrawRule
  ) => void;
  onSelectGroup: (group: BabaGroup) => void;
  onLogout: () => void;
}

const QUICK_TEAM_SIZES = [5, 6, 7, 8, 9, 11];

export function PresidentGroupsScreen({
  themeMode,
  onToggleTheme,
  userData,
  groups,
  onCreateGroup,
  onSelectGroup,
  onLogout,
}: PresidentGroupsScreenProps) {
  const colors = AppTheme[themeMode];

  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupModality, setNewGroupModality] = useState<'FIELD' | 'COURT'>('FIELD');
  const [playersPerTeam, setPlayersPerTeam] = useState<number>(7); // Padrão 7x7 (14 iniciais)
  const [drawRule, setDrawRule] = useState<DrawRule>('BOTH_OUT_OR_COIN');

  const handleConfirmCreate = () => {
    if (!newGroupName.trim()) {
      Alert.alert(
        'Nome obrigatório',
        'Digite o nome do seu baba (ex: Baba de Sábado).'
      );
      return;
    }

    onCreateGroup(
      newGroupName.trim(),
      newGroupModality,
      playersPerTeam,
      drawRule
    );
    setNewGroupName('');
    setCreateModalVisible(false);
  };

  const getDrawRuleLabel = (rule?: DrawRule) => {
    if (rule === 'ALWAYS_COIN') return 'Empate: Sempre moeda';
    return 'Empate: Saem 2 (ou moeda)';
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* CABEÇALHO DO PRESIDENTE */}
      <View
        style={[
          styles.header,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <View style={styles.userInfoRow}>
          <Image
            source={require('../assets/logo.png')}
            style={{ width: 42, height: 42, borderRadius: 10 }}
          />
          <View>
            <Text style={[styles.greeting, { color: colors.text }]}>
              Fala, {userData.name}!
            </Text>
            <View style={styles.badgeRow}>
              <Shield size={12} color={colors.secondary} />
              <Text style={[styles.roleBadgeText, { color: colors.secondary }]}>
                Painel do Presidente
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={onToggleTheme}
            style={[
              styles.iconBtn,
              {
                backgroundColor: colors.surfaceHighlight,
                borderColor: colors.border,
              },
            ]}
          >
            {themeMode === 'dark' ? (
              <Sun size={18} color={colors.secondary} />
            ) : (
              <Moon size={18} color={colors.text} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onLogout}
            style={[
              styles.iconBtn,
              {
                backgroundColor: colors.surfaceHighlight,
                borderColor: colors.border,
              },
            ]}
          >
            <LogOut size={18} color={colors.danger} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* BOTÃO PRINCIPAL: CRIAR NOVO BABA */}
        <TouchableOpacity
          onPress={() => setCreateModalVisible(true)}
          style={[styles.createMainBtn, { backgroundColor: colors.primary }]}
        >
          <PlusCircle size={26} color={colors.primaryForeground} />
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.createMainTitle,
                { color: colors.primaryForeground },
              ]}
            >
              Criar Novo Baba
            </Text>
            <Text
              style={[
                styles.createMainSub,
                { color: colors.primaryForeground },
              ]}
            >
              Defina tamanho do time, ordem de chegada e regra de empate
            </Text>
          </View>
        </TouchableOpacity>

        {/* LISTA DE BABAS ADMINISTRADOS */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Meus Babas ({groups.length})
        </Text>

        {groups.length === 0 ? (
          <View
            style={[
              styles.emptyBox,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Trophy size={38} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              Nenhum baba criado ainda
            </Text>
            <Text style={[styles.emptyDesc, { color: colors.textMuted }]}>
              Toque em "Criar Novo Baba" acima para configurar as regras do seu
              grupo e gerar o código de convite dos boleiros.
            </Text>
          </View>
        ) : (
          groups.map((group) => (
            <TouchableOpacity
              key={group.id}
              onPress={() => onSelectGroup(group)}
              style={[
                styles.groupCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.groupLeft}>
                <View
                  style={[
                    styles.groupIconBox,
                    { backgroundColor: colors.surfaceHighlight },
                  ]}
                >
                  <Trophy
                    size={22}
                    color={
                      group.modality === 'FIELD'
                        ? colors.primary
                        : colors.secondary
                    }
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={[styles.groupName, { color: colors.text }]}>
                    {group.name}
                  </Text>
                  <View style={styles.groupMetaRow}>
                    <Text
                      style={[
                        styles.modalityTag,
                        {
                          color:
                            group.modality === 'FIELD'
                              ? colors.primary
                              : colors.secondary,
                        },
                      ]}
                    >
                      {group.modality === 'FIELD' ? 'Campo' : 'Quadra'} (
                      {group.playersPerTeam}x{group.playersPerTeam})
                    </Text>
                    <Text style={{ color: colors.textMuted }}>•</Text>
                    <Users size={13} color={colors.textMuted} />
                    <Text style={[styles.metaText, { color: colors.textMuted }]}>
                      {group.membersCount} boleiros
                    </Text>
                  </View>
                  <Text style={[styles.ruleLabel, { color: colors.textMuted }]}>
                    {getDrawRuleLabel(group.drawRule)} • Cód:{' '}
                    <Text style={{ fontWeight: '800', color: colors.text }}>
                      {group.code}
                    </Text>
                  </Text>
                </View>
              </View>

              <ChevronRight size={22} color={colors.textMuted} />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* MODAL: CRIAR NOVO BABA COM REGRAS */}
      <Modal visible={createModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <ScrollView contentContainerStyle={styles.modalScroll}>
            <View
              style={[
                styles.modalCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Configurar Novo Baba
              </Text>

              <TextInput
                placeholder="Nome do baba (ex: Baba de Sábado)"
                placeholderTextColor={colors.textMuted}
                value={newGroupName}
                onChangeText={setNewGroupName}
                style={[
                  styles.modalInput,
                  {
                    backgroundColor: colors.surfaceHighlight,
                    color: colors.text,
                    borderColor: colors.border,
                  },
                ]}
              />

              {/* Modalidade */}
              <Text style={[styles.modalLabel, { color: colors.text }]}>
                Modalidade:
              </Text>
              <View style={styles.modalityPickerRow}>
                <TouchableOpacity
                  onPress={() => {
                    setNewGroupModality('FIELD');
                    setPlayersPerTeam(7);
                  }}
                  style={[
                    styles.modalityOption,
                    {
                      backgroundColor:
                        newGroupModality === 'FIELD'
                          ? colors.primary
                          : colors.surfaceHighlight,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontWeight: '800',
                      color:
                        newGroupModality === 'FIELD'
                          ? colors.primaryForeground
                          : colors.text,
                    }}
                  >
                    Campo / Society
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setNewGroupModality('COURT');
                    setPlayersPerTeam(5);
                  }}
                  style={[
                    styles.modalityOption,
                    {
                      backgroundColor:
                        newGroupModality === 'COURT'
                          ? colors.secondary
                          : colors.surfaceHighlight,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontWeight: '800',
                      color:
                        newGroupModality === 'COURT' ? '#090D16' : colors.text,
                    }}
                  >
                    Quadra (Futsal)
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Quantidade por time */}
              <Text style={[styles.modalLabel, { color: colors.text }]}>
                Jogadores por time (contando com o goleiro):
              </Text>
              <View style={styles.sizeGrid}>
                {QUICK_TEAM_SIZES.map((size) => {
                  const isSelected = playersPerTeam === size;
                  return (
                    <TouchableOpacity
                      key={size}
                      onPress={() => setPlayersPerTeam(size)}
                      style={[
                        styles.sizeChip,
                        {
                          backgroundColor: isSelected
                            ? colors.primary
                            : colors.surfaceHighlight,
                          borderColor: isSelected
                            ? colors.primary
                            : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontWeight: '900',
                          fontSize: 14.5,
                          color: isSelected
                            ? colors.primaryForeground
                            : colors.text,
                        }}
                      >
                        {size}x{size}
                      </Text>
                      <Text
                        style={{
                          fontSize: 10,
                          color: isSelected
                            ? colors.primaryForeground
                            : colors.textMuted,
                        }}
                      >
                        {size * 2} iniciais
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Regra de Empate */}
              <Text style={[styles.modalLabel, { color: colors.text }]}>
                Regra em caso de empate:
              </Text>
              <View style={{ gap: 8, marginBottom: 20 }}>
                <TouchableOpacity
                  onPress={() => setDrawRule('BOTH_OUT_OR_COIN')}
                  style={[
                    styles.ruleOption,
                    {
                      backgroundColor: colors.surfaceHighlight,
                      borderColor:
                        drawRule === 'BOTH_OUT_OR_COIN'
                          ? colors.primary
                          : colors.border,
                    },
                  ]}
                >
                  <Repeat
                    size={18}
                    color={
                      drawRule === 'BOTH_OUT_OR_COIN'
                        ? colors.primary
                        : colors.textMuted
                    }
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.ruleTitle, { color: colors.text }]}>
                      Saem os 2 times (ou moeda)
                    </Text>
                    <Text
                      style={[styles.ruleDesc, { color: colors.textMuted }]}
                    >
                      Se houver 2 times fora, saem os dois. Se não houver, decide
                      na moeda.
                    </Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setDrawRule('ALWAYS_COIN')}
                  style={[
                    styles.ruleOption,
                    {
                      backgroundColor: colors.surfaceHighlight,
                      borderColor:
                        drawRule === 'ALWAYS_COIN'
                          ? colors.secondary
                          : colors.border,
                    },
                  ]}
                >
                  <Coins
                    size={18}
                    color={
                      drawRule === 'ALWAYS_COIN'
                        ? colors.secondary
                        : colors.textMuted
                    }
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.ruleTitle, { color: colors.text }]}>
                      Sempre decidir na moeda
                    </Text>
                    <Text
                      style={[styles.ruleDesc, { color: colors.textMuted }]}
                    >
                      Cara ou coroa define quem permanece em campo.
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  onPress={() => setCreateModalVisible(false)}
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
                  onPress={handleConfirmCreate}
                  style={[styles.modalBtn, { backgroundColor: colors.primary }]}
                >
                  <Text
                    style={{
                      color: colors.primaryForeground,
                      fontWeight: '800',
                    }}
                  >
                    Criar Baba
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 52,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  greeting: { fontSize: 18, fontWeight: '800' },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  roleBadgeText: { fontSize: 12, fontWeight: '700' },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: 20, paddingBottom: 40 },
  createMainBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 18,
    borderRadius: 16,
    marginBottom: 24,
  },
  createMainTitle: { fontSize: 16, fontWeight: '900' },
  createMainSub: { fontSize: 12.5, opacity: 0.9, marginTop: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 12 },
  emptyBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
    gap: 10,
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', textAlign: 'center' },
  emptyDesc: { fontSize: 13.5, textAlign: 'center', lineHeight: 20 },
  groupCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  groupLeft: { flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 },
  groupIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupName: { fontSize: 16, fontWeight: '800' },
  groupMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  modalityTag: { fontSize: 12, fontWeight: '800' },
  metaText: { fontSize: 12 },
  ruleLabel: { fontSize: 11.5, marginTop: 4 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
  },
  modalScroll: {
    padding: 20,
    justifyContent: 'center',
    flexGrow: 1,
  },
  modalCard: { borderRadius: 18, borderWidth: 1, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 14 },
  modalLabel: { fontSize: 13, fontWeight: '700', marginBottom: 8 },
  modalInput: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    marginBottom: 14,
  },
  modalityPickerRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  modalityOption: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
  },
  sizeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  sizeChip: {
    width: '31%',
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  ruleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  ruleTitle: { fontSize: 13.5, fontWeight: '800' },
  ruleDesc: { fontSize: 11.5, marginTop: 2, lineHeight: 16 },
  modalActions: { flexDirection: 'row', gap: 10 },
  modalBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
});