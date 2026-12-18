// src/GroupsScreen.tsx
// Tela exibida logo após o Login/Cadastro no Resenha FC.
// Diferencia as permissões:
// - PRESIDENTE: Cria novos grupos definindo a modalidade e a quantidade de jogadores por time (com goleiro).
// - JOGADOR: Entra em grupos existentes usando um código de convite.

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
  KeyRound,
  Trophy,
  Users,
  ChevronRight,
  LogOut,
  Shield,
} from 'lucide-react-native';
import { AppTheme, ThemeMode } from './theme';
import { UserSetupData } from './OnboardingScreen';

// Modelo de um Grupo de Baba
export interface BabaGroup {
  id: string;
  name: string;
  code: string;
  modality: 'FIELD' | 'COURT'; // Campo ou Quadra
  playersPerTeam: number; // Quantidade de jogadores por time (contando com o goleiro)
  membersCount: number;
  isPresident: boolean;
}

interface GroupsScreenProps {
  themeMode: ThemeMode;
  onToggleTheme: () => void;
  userData: UserSetupData;
  groups: BabaGroup[];
  onCreateGroup: (
    name: string,
    modality: 'FIELD' | 'COURT',
    playersPerTeam: number
  ) => void;
  onJoinGroup: (code: string) => void;
  onSelectGroup: (group: BabaGroup) => void;
  onLogout: () => void;
}

// Opções rápidas de tamanho de time (contando com goleiro)
const QUICK_TEAM_SIZES = [5, 6, 7, 8, 9, 11];

export function GroupsScreen({
  themeMode,
  onToggleTheme,
  userData,
  groups,
  onCreateGroup,
  onJoinGroup,
  onSelectGroup,
  onLogout,
}: GroupsScreenProps) {
  const colors = AppTheme[themeMode];
  const isPresidentAccount = userData.role === 'PRESIDENT';

  // Controle do Modal de "Criar Novo Baba" (exclusivo Presidente)
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupModality, setNewGroupModality] = useState<'FIELD' | 'COURT'>('FIELD');
  const [playersPerTeam, setPlayersPerTeam] = useState<number>(6); // Padrão 6 (5 na linha + 1 goleiro)

  // Controle do Modal de "Entrar com Código"
  const [joinModalVisible, setJoinModalVisible] = useState(false);
  const [inviteCodeInput, setInviteCodeInput] = useState('');

  const handleConfirmCreate = () => {
    if (!newGroupName.trim()) {
      Alert.alert('Nome obrigatório', 'Digite o nome do seu baba (ex: Baba de Quarta).');
      return;
    }
    if (playersPerTeam < 2 || playersPerTeam > 15) {
      Alert.alert('Quantidade inválida', 'Escolha entre 2 e 15 jogadores por time.');
      return;
    }

    onCreateGroup(newGroupName.trim(), newGroupModality, playersPerTeam);
    setNewGroupName('');
    setCreateModalVisible(false);
  };

  const handleConfirmJoin = () => {
    if (!inviteCodeInput.trim()) {
      Alert.alert('Código obrigatório', 'Digite o código de convite enviado pelo presidente.');
      return;
    }
    onJoinGroup(inviteCodeInput.trim().toUpperCase());
    setInviteCodeInput('');
    setJoinModalVisible(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* CABEÇALHO DO USUÁRIO LOGADO */}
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
              <Shield
                size={12}
                color={isPresidentAccount ? colors.secondary : colors.primary}
              />
              <Text
                style={[
                  styles.roleBadgeText,
                  {
                    color: isPresidentAccount ? colors.secondary : colors.primary,
                  },
                ]}
              >
                {isPresidentAccount ? 'Conta Presidente' : 'Conta Jogador'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={onToggleTheme}
            style={[
              styles.iconBtn,
              { backgroundColor: colors.surfaceHighlight, borderColor: colors.border },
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
              { backgroundColor: colors.surfaceHighlight, borderColor: colors.border },
            ]}
          >
            <LogOut size={18} color={colors.danger} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* AÇÕES DE GRUPO */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Acesso aos Babas
        </Text>

        <View style={styles.actionsGrid}>
          {isPresidentAccount && (
            <TouchableOpacity
              onPress={() => setCreateModalVisible(true)}
              style={[styles.actionCard, { backgroundColor: colors.primary }]}
            >
              <PlusCircle size={26} color={colors.primaryForeground} />
              <Text
                style={[
                  styles.actionCardTitle,
                  { color: colors.primaryForeground },
                ]}
              >
                Criar Novo Baba
              </Text>
              <Text
                style={[
                  styles.actionCardSub,
                  { color: colors.primaryForeground },
                ]}
              >
                Gerar código e administrar
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={() => setJoinModalVisible(true)}
            style={[
              styles.actionCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.primary,
                borderWidth: 1.5,
              },
            ]}
          >
            <KeyRound size={26} color={colors.primary} />
            <Text style={[styles.actionCardTitle, { color: colors.text }]}>
              Entrar com Código
            </Text>
            <Text style={[styles.actionCardSub, { color: colors.textMuted }]}>
              Usar convite de um grupo
            </Text>
          </TouchableOpacity>
        </View>

        {/* LISTA DE BABAS DO JOGADOR */}
        <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 24 }]}>
          Meus Grupos ({groups.length})
        </Text>

        {groups.length === 0 ? (
          <View
            style={[
              styles.emptyBox,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Trophy size={36} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              Você ainda não está em nenhum baba
            </Text>
            <Text style={[styles.emptyDesc, { color: colors.textMuted }]}>
              {isPresidentAccount
                ? 'Crie o seu primeiro baba acima ou entre em um grupo usando o código de convite.'
                : 'Peça o código de convite ao presidente do seu baba e clique em "Entrar com Código".'}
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
                      {group.playersPerTeam || 6}x{group.playersPerTeam || 6})
                    </Text>
                    <Text style={{ color: colors.textMuted }}>•</Text>
                    <Users size={13} color={colors.textMuted} />
                    <Text style={[styles.metaText, { color: colors.textMuted }]}>
                      {group.membersCount} boleiros
                    </Text>
                  </View>
                  <Text style={[styles.codeLabel, { color: colors.textMuted }]}>
                    Código: <Text style={{ fontWeight: '800' }}>{group.code}</Text>
                    {group.isPresident ? ' • Presidente' : ''}
                  </Text>
                </View>
              </View>

              <ChevronRight size={22} color={colors.textMuted} />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* MODAL 1: CRIAR NOVO BABA (Presidente) */}
      <Modal visible={createModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Criar Novo Baba
            </Text>
            <Text style={[styles.modalDesc, { color: colors.textMuted }]}>
              Configure o nome, o piso e quantos jogadores jogam por time (já
              contando com o goleiro).
            </Text>

            <TextInput
              placeholder="Nome do baba (ex: Baba dos Amigos)"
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

            <Text style={[styles.modalLabel, { color: colors.text }]}>
              Modalidade Principal:
            </Text>
            <View style={styles.modalityPickerRow}>
              <TouchableOpacity
                onPress={() => {
                  setNewGroupModality('FIELD');
                  setPlayersPerTeam(6);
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

            {/* NOVO CAMPO: QUANTIDADE DE JOGADORES POR TIME (COM GOLEIRO) */}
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
                        borderColor: isSelected ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontWeight: '900',
                        fontSize: 15,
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
                      {size - 1} + GOL
                    </Text>
                  </TouchableOpacity>
                );
              })}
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
                  style={{ color: colors.primaryForeground, fontWeight: '800' }}
                >
                  Criar Grupo
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL 2: ENTRAR COM CÓDIGO */}
      <Modal visible={joinModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Entrar em um Baba
            </Text>
            <Text style={[styles.modalDesc, { color: colors.textMuted }]}>
              Digite o código de convite compartilhado pelo presidente do grupo
              (dica de teste: use BABA26).
            </Text>

            <TextInput
              placeholder="Ex: BABA26"
              placeholderTextColor={colors.textMuted}
              value={inviteCodeInput}
              onChangeText={setInviteCodeInput}
              autoCapitalize="characters"
              style={[
                styles.modalInput,
                {
                  backgroundColor: colors.surfaceHighlight,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={() => setJoinModalVisible(false)}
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
                onPress={handleConfirmJoin}
                style={[styles.modalBtn, { backgroundColor: colors.primary }]}
              >
                <Text
                  style={{ color: colors.primaryForeground, fontWeight: '800' }}
                >
                  Entrar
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
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 12 },
  actionsGrid: { flexDirection: 'row', gap: 12 },
  actionCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    gap: 6,
  },
  actionCardTitle: { fontSize: 15, fontWeight: '800', marginTop: 4 },
  actionCardSub: { fontSize: 12, opacity: 0.9 },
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
  codeLabel: { fontSize: 12, marginTop: 4 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: { borderRadius: 18, borderWidth: 1, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 8 },
  modalDesc: { fontSize: 13, lineHeight: 18, marginBottom: 14 },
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
    marginBottom: 20,
  },
  sizeChip: {
    width: '31%',
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  modalActions: { flexDirection: 'row', gap: 10 },
  modalBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
});