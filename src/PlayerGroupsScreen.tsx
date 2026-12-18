// src/PlayerGroupsScreen.tsx
// Tela de Grupos EXCLUSIVA do Jogador no Resenha FC.
// Interface enxuta:
// - NÃO permite criar novos babas nem administrar regras.
// - Permite ENTRAR em um grupo usando o código de convite fornecido pelo Presidente.
// - Permite acessar o Histórico Geral e configurar a Posição Secundária.
// - Exibe a lista de babas em que o jogador já participa.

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
  KeyRound,
  Trophy,
  Users,
  ChevronRight,
  LogOut,
  UserCheck,
} from 'lucide-react-native';
import { AppTheme, ThemeMode } from './theme';
import { UserSetupData } from './OnboardingScreen';
import { BabaGroup } from './PresidentGroupsScreen';

interface PlayerGroupsScreenProps {
  themeMode: ThemeMode;
  onToggleTheme: () => void;
  userData: UserSetupData;
  groups: BabaGroup[];
  onJoinGroup: (code: string) => void;
  onSelectGroup: (group: BabaGroup) => void;
  onOpenHistory: () => void;
  onLogout: () => void;
}

export function PlayerGroupsScreen({
  themeMode,
  onToggleTheme,
  userData,
  groups,
  onJoinGroup,
  onSelectGroup,
  onOpenHistory,
  onLogout,
}: PlayerGroupsScreenProps) {
  const colors = AppTheme[themeMode];

  const [joinModalVisible, setJoinModalVisible] = useState(false);
  const [inviteCodeInput, setInviteCodeInput] = useState('');

  const handleConfirmJoin = () => {
    if (!inviteCodeInput.trim()) {
      Alert.alert(
        'Código obrigatório',
        'Digite o código de convite enviado pelo presidente do baba.'
      );
      return;
    }
    onJoinGroup(inviteCodeInput.trim().toUpperCase());
    setInviteCodeInput('');
    setJoinModalVisible(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* CABEÇALHO DO JOGADOR */}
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
              <UserCheck size={12} color={colors.primary} />
              <Text style={[styles.roleBadgeText, { color: colors.primary }]}>
                Perfil Jogador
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
        {/* AÇÃO PRINCIPAL DO JOGADOR: ENTRAR COM CÓDIGO */}
        <TouchableOpacity
          onPress={() => setJoinModalVisible(true)}
          style={[
            styles.joinMainBtn,
            {
              backgroundColor: colors.surface,
              borderColor: colors.primary,
            },
          ]}
        >
          <KeyRound size={26} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.joinMainTitle, { color: colors.text }]}>
              Entrar em um Baba com Código
            </Text>
            <Text style={[styles.joinMainSub, { color: colors.textMuted }]}>
              Use o código enviado pelo presidente no WhatsApp
            </Text>
          </View>
        </TouchableOpacity>

        {/* BOTÃO: MEU HISTÓRICO E POSIÇÃO SECUNDÁRIA */}
        <TouchableOpacity
          onPress={onOpenHistory}
          style={[
            styles.joinMainBtn,
            {
              backgroundColor: colors.surface,
              borderColor: colors.secondary,
              marginTop: -12,
            },
          ]}
        >
          <Trophy size={24} color={colors.secondary} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.joinMainTitle, { color: colors.text }]}>
              Meu Histórico e Posições
            </Text>
            <Text style={[styles.joinMainSub, { color: colors.textMuted }]}>
              Ver estatísticas gerais e escolher posição secundária
            </Text>
          </View>
          <ChevronRight size={20} color={colors.textMuted} />
        </TouchableOpacity>

        {/* LISTA DE BABAS DO JOGADOR */}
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
              Você ainda não está em nenhum baba
            </Text>
            <Text style={[styles.emptyDesc, { color: colors.textMuted }]}>
              Peça o código de convite ao presidente do seu grupo e toque em
              "Entrar em um Baba com Código" acima.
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
                  <Text style={[styles.codeLabel, { color: colors.textMuted }]}>
                    Código:{' '}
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

      {/* MODAL: ENTRAR COM CÓDIGO */}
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
              Digite o código de convite compartilhado pelo presidente (dica de
              teste: use BABA26).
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
  joinMainBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1.5,
    marginBottom: 24,
  },
  joinMainTitle: { fontSize: 15.5, fontWeight: '800' },
  joinMainSub: { fontSize: 12.5, marginTop: 2 },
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
  codeLabel: { fontSize: 12, marginTop: 4 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: { borderRadius: 18, borderWidth: 1, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 8 },
  modalDesc: { fontSize: 13, lineHeight: 18, marginBottom: 14 },
  modalInput: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    marginBottom: 16,
  },
  modalActions: { flexDirection: 'row', gap: 10 },
  modalBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
});