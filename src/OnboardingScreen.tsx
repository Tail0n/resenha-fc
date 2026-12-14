// src/OnboardingScreen.tsx
// Tela de Cadastro do Resenha FC.
// Coleta dados pessoais/segurança, melhor perna, posições (Campo e/ou Quadra)
// e define o perfil da conta (Jogador ou Presidente).

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Image,
} from 'react-native';
import {
  Sun,
  Moon,
  Shield,
  Users,
  ArrowLeft,
  CheckSquare,
  Square,
} from 'lucide-react-native';
import { AppTheme, ThemeMode } from './theme';

// Tipos para perna dominante e posições de Campo / Quadra
export type PreferredFoot = 'LEFT' | 'RIGHT' | 'BOTH';
export type FieldPosition = 'GOL' | 'ZAG' | 'LAT' | 'MEI' | 'ATA';
export type CourtPosition = 'GOL' | 'FIX' | 'ALA' | 'PIV';
export type Position = FieldPosition | CourtPosition;
export type UserRole = 'PRESIDENT' | 'PLAYER';

const FOOT_OPTIONS: { id: PreferredFoot; label: string; sub: string }[] = [
  { id: 'LEFT', label: 'Esquerda', sub: 'Canhoto' },
  { id: 'RIGHT', label: 'Direita', sub: 'Destro' },
  { id: 'BOTH', label: 'Ambas', sub: 'Os dois lados' },
];

const FIELD_POSITIONS: { id: FieldPosition; label: string }[] = [
  { id: 'GOL', label: 'Goleiro' },
  { id: 'ZAG', label: 'Zagueiro' },
  { id: 'LAT', label: 'Lateral' },
  { id: 'MEI', label: 'Meio-Campo' },
  { id: 'ATA', label: 'Atacante' },
];

const COURT_POSITIONS: { id: CourtPosition; label: string }[] = [
  { id: 'GOL', label: 'Goleiro' },
  { id: 'FIX', label: 'Fixo' },
  { id: 'ALA', label: 'Ala' },
  { id: 'PIV', label: 'Pivô' },
];

// Dados completos enviados para o App ao finalizar o cadastro
export interface UserSetupData {
  name: string;
  email: string;
  phone: string;
  preferredFoot: PreferredFoot;
  playsField: boolean;
  fieldPosition?: FieldPosition;
  playsCourt: boolean;
  courtPosition?: CourtPosition;
  position: Position;
  role: UserRole; // Define se terá permissões de Presidente ou Jogador após o login
}

interface OnboardingProps {
  themeMode: ThemeMode;
  onToggleTheme: () => void;
  onBackToLogin: () => void;
  onComplete: (data: UserSetupData) => void;
}

export function OnboardingScreen({
  themeMode,
  onToggleTheme,
  onBackToLogin,
  onComplete,
}: OnboardingProps) {
  const colors = AppTheme[themeMode];

  // 1. Dados pessoais e de recuperação
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  // 2. Melhor perna e Modalidades (Campo e/ou Quadra)
  const [preferredFoot, setPreferredFoot] = useState<PreferredFoot>('RIGHT');

  const [playsField, setPlaysField] = useState(true);
  const [fieldPosition, setFieldPosition] = useState<FieldPosition>('MEI');

  const [playsCourt, setPlaysCourt] = useState(false);
  const [courtPosition, setCourtPosition] = useState<CourtPosition>('ALA');

  // 3. Tipo de Conta (Jogador ou Presidente)
  const [role, setRole] = useState<UserRole>('PLAYER');

  const handleContinue = () => {
    if (!name.trim()) {
      Alert.alert('Faltou o nome!', 'Digite seu nome ou apelido no baba.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      Alert.alert('E-mail inválido', 'Informe um e-mail válido para recuperação de conta.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      Alert.alert('Telefone inválido', 'Informe seu DDD + número para recuperação de conta.');
      return;
    }
    if (!password.trim() || password.length < 4) {
      Alert.alert('Senha curta', 'Crie uma senha com pelo menos 4 caracteres.');
      return;
    }
    if (!playsField && !playsCourt) {
      Alert.alert('Escolha a modalidade', 'Selecione pelo menos Campo ou Quadra.');
      return;
    }

    const primaryPosition: Position = playsField ? fieldPosition : courtPosition;

    onComplete({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      preferredFoot,
      playsField,
      fieldPosition: playsField ? fieldPosition : undefined,
      playsCourt,
      courtPosition: playsCourt ? courtPosition : undefined,
      position: primaryPosition,
      role,
    });
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* CABEÇALHO COM VOLTAR, LOGO E TEMA */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={onBackToLogin}
          style={[
            styles.iconBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <ArrowLeft size={20} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.brandRow}>
          <Image
            source={require('../assets/logo.png')}
            style={{ width: 42, height: 42, borderRadius: 10 }}
          />
          <View>
            <Text style={[styles.title, { color: colors.text }]}>Criar Conta</Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>
              Resenha FC
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={onToggleTheme}
          style={[
            styles.iconBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          {themeMode === 'dark' ? (
            <Sun size={20} color={colors.secondary} />
          ) : (
            <Moon size={20} color={colors.text} />
          )}
        </TouchableOpacity>
      </View>

      {/* CARTÃO 1: DADOS DO JOGADOR E RECUPERAÇÃO */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          1. Seus Dados e Segurança
        </Text>

        <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
          Nome ou Apelido no Baba
        </Text>
        <TextInput
          placeholder="Ex: Tailon, Canhota, Paredão..."
          placeholderTextColor={colors.textMuted}
          value={name}
          onChangeText={setName}
          style={[
            styles.input,
            {
              backgroundColor: colors.surfaceHighlight,
              color: colors.text,
              borderColor: colors.border,
            },
          ]}
        />

        <Text style={[styles.fieldLabel, { color: colors.textMuted, marginTop: 12 }]}>
          E-mail (para login e recuperação)
        </Text>
        <TextInput
          placeholder="seuemail@exemplo.com"
          placeholderTextColor={colors.textMuted}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          style={[
            styles.input,
            {
              backgroundColor: colors.surfaceHighlight,
              color: colors.text,
              borderColor: colors.border,
            },
          ]}
        />

        <Text style={[styles.fieldLabel, { color: colors.textMuted, marginTop: 12 }]}>
          Número de Celular (para recuperar conta)
        </Text>
        <TextInput
          placeholder="(71) 99999-9999"
          placeholderTextColor={colors.textMuted}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          style={[
            styles.input,
            {
              backgroundColor: colors.surfaceHighlight,
              color: colors.text,
              borderColor: colors.border,
            },
          ]}
        />

        <Text style={[styles.fieldLabel, { color: colors.textMuted, marginTop: 12 }]}>
          Senha de Acesso
        </Text>
        <TextInput
          placeholder="Crie uma senha"
          placeholderTextColor={colors.textMuted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={[
            styles.input,
            {
              backgroundColor: colors.surfaceHighlight,
              color: colors.text,
              borderColor: colors.border,
            },
          ]}
        />
      </View>

      {/* CARTÃO 2: MELHOR PERNA E POSIÇÕES (CAMPO / QUADRA) */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          2. Qual sua melhor perna?
        </Text>
        <View style={styles.footRow}>
          {FOOT_OPTIONS.map((foot) => {
            const isSelected = preferredFoot === foot.id;
            return (
              <TouchableOpacity
                key={foot.id}
                onPress={() => setPreferredFoot(foot.id)}
                style={[
                  styles.footChip,
                  {
                    backgroundColor: isSelected
                      ? colors.primary
                      : colors.surfaceHighlight,
                    borderColor: isSelected ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.footLabel,
                    {
                      color: isSelected
                        ? colors.primaryForeground
                        : colors.text,
                    },
                  ]}
                >
                  {foot.label}
                </Text>
                <Text
                  style={[
                    styles.footSub,
                    {
                      color: isSelected
                        ? colors.primaryForeground
                        : colors.textMuted,
                    },
                  ]}
                >
                  {foot.sub}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 18 }]}>
          3. Onde você joga? (Pode marcar os dois)
        </Text>

        <View style={styles.modalityRow}>
          <TouchableOpacity
            onPress={() => setPlaysField(!playsField)}
            style={[
              styles.modalityBtn,
              {
                backgroundColor: playsField
                  ? colors.surfaceHighlight
                  : colors.background,
                borderColor: playsField ? colors.primary : colors.border,
              },
            ]}
          >
            {playsField ? (
              <CheckSquare size={20} color={colors.primary} />
            ) : (
              <Square size={20} color={colors.textMuted} />
            )}
            <Text style={[styles.modalityText, { color: colors.text }]}>
              Campo / Society
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setPlaysCourt(!playsCourt)}
            style={[
              styles.modalityBtn,
              {
                backgroundColor: playsCourt
                  ? colors.surfaceHighlight
                  : colors.background,
                borderColor: playsCourt ? colors.secondary : colors.border,
              },
            ]}
          >
            {playsCourt ? (
              <CheckSquare size={20} color={colors.secondary} />
            ) : (
              <Square size={20} color={colors.textMuted} />
            )}
            <Text style={[styles.modalityText, { color: colors.text }]}>
              Quadra (Futsal)
            </Text>
          </TouchableOpacity>
        </View>

        {/* POSIÇÕES DE CAMPO */}
        {playsField && (
          <View style={styles.positionSection}>
            <Text style={[styles.subGroupTitle, { color: colors.primary }]}>
              Sua posição no Campo:
            </Text>
            <View style={styles.positionGrid}>
              {FIELD_POSITIONS.map((pos) => {
                const isSelected = fieldPosition === pos.id;
                return (
                  <TouchableOpacity
                    key={pos.id}
                    onPress={() => setFieldPosition(pos.id)}
                    style={[
                      styles.posChip,
                      {
                        backgroundColor: isSelected
                          ? colors.primary
                          : colors.surfaceHighlight,
                        borderColor: isSelected ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.posCode,
                        {
                          color: isSelected
                            ? colors.primaryForeground
                            : colors.text,
                        },
                      ]}
                    >
                      {pos.id}
                    </Text>
                    <Text
                      style={[
                        styles.posLabel,
                        {
                          color: isSelected
                            ? colors.primaryForeground
                            : colors.textMuted,
                        },
                      ]}
                    >
                      {pos.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* POSIÇÕES DE QUADRA */}
        {playsCourt && (
          <View style={styles.positionSection}>
            <Text style={[styles.subGroupTitle, { color: colors.secondary }]}>
              Sua posição na Quadra:
            </Text>
            <View style={styles.positionGrid}>
              {COURT_POSITIONS.map((pos) => {
                const isSelected = courtPosition === pos.id;
                return (
                  <TouchableOpacity
                    key={pos.id}
                    onPress={() => setCourtPosition(pos.id)}
                    style={[
                      styles.posChip,
                      {
                        width: '48%',
                        backgroundColor: isSelected
                          ? colors.secondary
                          : colors.surfaceHighlight,
                        borderColor: isSelected ? colors.secondary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.posCode,
                        {
                          color: isSelected ? '#090D16' : colors.text,
                        },
                      ]}
                    >
                      {pos.id}
                    </Text>
                    <Text
                      style={[
                        styles.posLabel,
                        {
                          color: isSelected ? '#090D16' : colors.textMuted,
                        },
                      ]}
                    >
                      {pos.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      </View>

      {/* CARTÃO 3: TIPO DE PERFIL (JOGADOR OU PRESIDENTE) */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          4. Qual será o seu perfil?
        </Text>

        <View style={styles.roleRow}>
          <TouchableOpacity
            onPress={() => setRole('PLAYER')}
            style={[
              styles.roleCard,
              {
                backgroundColor:
                  role === 'PLAYER'
                    ? colors.primary
                    : colors.surfaceHighlight,
                borderColor: role === 'PLAYER' ? colors.primary : colors.border,
              },
            ]}
          >
            <Users
              size={22}
              color={
                role === 'PLAYER' ? colors.primaryForeground : colors.textMuted
              }
            />
            <Text
              style={[
                styles.roleTitle,
                {
                  color:
                    role === 'PLAYER' ? colors.primaryForeground : colors.text,
                },
              ]}
            >
              Sou Jogador
            </Text>
            <Text
              style={[
                styles.roleDesc,
                {
                  color:
                    role === 'PLAYER'
                      ? colors.primaryForeground
                      : colors.textMuted,
                },
              ]}
            >
              Entrar em babas com código e confirmar presença
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setRole('PRESIDENT')}
            style={[
              styles.roleCard,
              {
                backgroundColor:
                  role === 'PRESIDENT'
                    ? colors.primary
                    : colors.surfaceHighlight,
                borderColor:
                  role === 'PRESIDENT' ? colors.primary : colors.border,
              },
            ]}
          >
            <Shield
              size={22}
              color={
                role === 'PRESIDENT'
                  ? colors.primaryForeground
                  : colors.textMuted
              }
            />
            <Text
              style={[
                styles.roleTitle,
                {
                  color:
                    role === 'PRESIDENT'
                      ? colors.primaryForeground
                      : colors.text,
                },
              ]}
            >
              Sou Presidente
            </Text>
            <Text
              style={[
                styles.roleDesc,
                {
                  color:
                    role === 'PRESIDENT'
                      ? colors.primaryForeground
                      : colors.textMuted,
                },
              ]}
            >
              Criar grupos, sortear times e registrar placares
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* BOTÃO FINALIZAR CADASTRO */}
      <TouchableOpacity
        onPress={handleContinue}
        style={[styles.submitBtn, { backgroundColor: colors.primary }]}
      >
        <Text style={[styles.submitText, { color: colors.primaryForeground }]}>
          Concluir Cadastro
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingTop: 52, paddingBottom: 40 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontSize: 19, fontWeight: '800' },
  subtitle: { fontSize: 12 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', marginBottom: 12 },
  fieldLabel: { fontSize: 12.5, fontWeight: '600', marginBottom: 6 },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
  },
  footRow: { flexDirection: 'row', gap: 8 },
  footChip: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  footLabel: { fontSize: 14, fontWeight: '800' },
  footSub: { fontSize: 11, marginTop: 2 },
  modalityRow: { flexDirection: 'row', gap: 10 },
  modalityBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  modalityText: { fontSize: 13.5, fontWeight: '700' },
  positionSection: { marginTop: 16 },
  subGroupTitle: { fontSize: 13, fontWeight: '800', marginBottom: 8 },
  positionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  posChip: {
    width: '31%',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  posCode: { fontSize: 15, fontWeight: '800' },
  posLabel: { fontSize: 11, marginTop: 2 },
  roleRow: { flexDirection: 'row', gap: 10 },
  roleCard: {
    flex: 1,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    gap: 6,
  },
  roleTitle: { fontSize: 14, fontWeight: '800', textAlign: 'center' },
  roleDesc: { fontSize: 11.5, textAlign: 'center', lineHeight: 16 },
  submitBtn: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 6,
  },
  submitText: { fontSize: 16, fontWeight: '800' },
});