// src/LoginScreen.tsx
// Tela de Login do Resenha FC.
// Inclui: E-mail/Senha com botão de olho (mostrar/ocultar senha),
// Checkbox "Lembrar minha senha", Botão "Entrar com o Google" (SVG oficial),
// Recuperação de conta e link para Criar Nova Conta.

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  Alert,
  Modal,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, { Path } from 'react-native-svg';
import {
  Sun,
  Moon,
  Mail,
  Lock,
  KeyRound,
  UserPlus,
  CheckSquare,
  Square,
  Eye,
  EyeOff,
} from 'lucide-react-native';
import { AppTheme, ThemeMode } from './theme';

const SAVED_CREDENTIALS_KEY = '@resenha_fc_saved_credentials';

// Componente com a logo vetorial oficial do Google (4 cores)
function GoogleLogo({ size = 20 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <Path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <Path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <Path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </Svg>
  );
}

interface LoginScreenProps {
  themeMode: ThemeMode;
  onToggleTheme: () => void;
  onLoginSuccess: (email: string, isGoogle?: boolean) => void;
  onGoToRegister: () => void;
}

export function LoginScreen({
  themeMode,
  onToggleTheme,
  onLoginSuccess,
  onGoToRegister,
}: LoginScreenProps) {
  const colors = AppTheme[themeMode];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); // Controla o olho de visualizar senha
  const [rememberPassword, setRememberPassword] = useState(true);

  const [recoverModalVisible, setRecoverModalVisible] = useState(false);
  const [recoveryContact, setRecoveryContact] = useState('');

  useEffect(() => {
    const loadSavedCredentials = async () => {
      try {
        const saved = await AsyncStorage.getItem(SAVED_CREDENTIALS_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          setEmail(parsed.email || '');
          setPassword(parsed.password || '');
          setRememberPassword(true);
        }
      } catch (error) {
        console.log('Erro ao carregar credenciais salvas:', error);
      }
    };
    loadSavedCredentials();
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Campos obrigatórios', 'Preencha seu e-mail e sua senha para entrar.');
      return;
    }

    try {
      if (rememberPassword) {
        await AsyncStorage.setItem(
          SAVED_CREDENTIALS_KEY,
          JSON.stringify({ email: email.trim(), password })
        );
      } else {
        await AsyncStorage.removeItem(SAVED_CREDENTIALS_KEY);
      }
    } catch (error) {
      console.log('Erro ao salvar credenciais:', error);
    }

    onLoginSuccess(email.trim(), false);
  };

  const handleGoogleLogin = () => {
    Alert.alert(
      'Login com Google',
      'Conectando com sua conta Google...',
      [
        {
          text: 'Continuar',
          onPress: () => onLoginSuccess('boleiro.google@gmail.com', true),
        },
      ]
    );
  };

  const handleSendRecovery = () => {
    if (!recoveryContact.trim()) {
      Alert.alert('Atenção', 'Digite o e-mail ou celular cadastrado na sua conta.');
      return;
    }
    setRecoverModalVisible(false);
    setRecoveryContact('');
    Alert.alert(
      'Código Enviado!',
      'Enviamos as instruções de recuperação para o contato informado.'
    );
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* Topo com botão de Tema */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={onToggleTheme}
          style={[
            styles.themeBtn,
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

      {/* Logo e Boas-vindas */}
      <View style={styles.brandSection}>
        <Image source={require('../assets/logo.png')} style={styles.logo} />
        <Text style={[styles.title, { color: colors.text }]}>Resenha FC</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Entre na sua conta para confirmar presença
        </Text>
      </View>

      {/* Card de Formulário de Login */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.label, { color: colors.text }]}>E-mail</Text>
        <View
          style={[
            styles.inputWrapper,
            { backgroundColor: colors.surfaceHighlight, borderColor: colors.border },
          ]}
        >
          <Mail size={18} color={colors.textMuted} />
          <TextInput
            placeholder="seuemail@exemplo.com"
            placeholderTextColor={colors.textMuted}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={[styles.input, { color: colors.text }]}
          />
        </View>

        <Text style={[styles.label, { color: colors.text, marginTop: 14 }]}>
          Senha
        </Text>
        <View
          style={[
            styles.inputWrapper,
            { backgroundColor: colors.surfaceHighlight, borderColor: colors.border },
          ]}
        >
          <Lock size={18} color={colors.textMuted} />
          <TextInput
            placeholder="Digite sua senha"
            placeholderTextColor={colors.textMuted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            style={[styles.input, { color: colors.text }]}
          />
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeBtn}
          >
            {showPassword ? (
              <EyeOff size={20} color={colors.primary} />
            ) : (
              <Eye size={20} color={colors.textMuted} />
            )}
          </TouchableOpacity>
        </View>

        {/* Linha: Checkbox "Lembrar senha" + Link "Recuperar conta" */}
        <View style={styles.optionsRow}>
          <TouchableOpacity
            onPress={() => setRememberPassword(!rememberPassword)}
            style={styles.rememberBtn}
          >
            {rememberPassword ? (
              <CheckSquare size={18} color={colors.primary} />
            ) : (
              <Square size={18} color={colors.textMuted} />
            )}
            <Text style={[styles.rememberText, { color: colors.textMuted }]}>
              Lembrar senha
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setRecoverModalVisible(true)}
            style={styles.forgotBtn}
          >
            <KeyRound size={14} color={colors.primary} />
            <Text style={[styles.forgotText, { color: colors.primary }]}>
              Recuperar conta
            </Text>
          </TouchableOpacity>
        </View>

        {/* Botão Entrar */}
        <TouchableOpacity
          onPress={handleLogin}
          style={[styles.loginBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.loginBtnText, { color: colors.primaryForeground }]}>
            Entrar no App
          </Text>
        </TouchableOpacity>

        {/* Divisor "OU" */}
        <View style={styles.dividerRow}>
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
          <Text style={[styles.dividerText, { color: colors.textMuted }]}>OU</Text>
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
        </View>

        {/* Botão Entrar com Google (Estilo Oficial Branco com SVG 4 cores) */}
        <TouchableOpacity
          onPress={handleGoogleLogin}
          style={[
            styles.googleBtn,
            {
              backgroundColor: '#FFFFFF',
              borderColor: colors.border,
            },
          ]}
        >
          <GoogleLogo size={20} />
          <Text style={styles.googleBtnText}>Entrar com o Google</Text>
        </TouchableOpacity>
      </View>

      {/* Área de Cadastro para Novos Jogadores */}
      <View style={styles.registerSection}>
        <Text style={[styles.registerPrompt, { color: colors.textMuted }]}>
          Ainda não tem cadastro no Resenha FC?
        </Text>
        <TouchableOpacity
          onPress={onGoToRegister}
          style={[
            styles.registerBtn,
            { backgroundColor: colors.surface, borderColor: colors.primary },
          ]}
        >
          <UserPlus size={18} color={colors.primary} />
          <Text style={[styles.registerBtnText, { color: colors.primary }]}>
            Criar Nova Conta
          </Text>
        </TouchableOpacity>
      </View>

      {/* MODAL DE RECUPERAÇÃO DE CONTA */}
      <Modal visible={recoverModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Recuperar Conta
            </Text>
            <Text style={[styles.modalDesc, { color: colors.textMuted }]}>
              Informe o e-mail ou o número de telefone cadastrado para enviarmos o
              código de recuperação.
            </Text>

            <TextInput
              placeholder="E-mail ou (71) 99999-9999"
              placeholderTextColor={colors.textMuted}
              value={recoveryContact}
              onChangeText={setRecoveryContact}
              autoCapitalize="none"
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
                onPress={() => setRecoverModalVisible(false)}
                style={[styles.modalBtn, { backgroundColor: colors.surfaceHighlight }]}
              >
                <Text style={{ color: colors.text, fontWeight: '700' }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSendRecovery}
                style={[styles.modalBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={{ color: colors.primaryForeground, fontWeight: '800' }}>
                  Enviar Código
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 24, paddingTop: 52, paddingBottom: 40 },
  topBar: { alignItems: 'flex-end', marginBottom: 8 },
  themeBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandSection: { alignItems: 'center', marginBottom: 22 },
  logo: { width: 82, height: 82, borderRadius: 20, marginBottom: 12 },
  title: { fontSize: 24, fontWeight: '900' },
  subtitle: { fontSize: 14, marginTop: 4, textAlign: 'center' },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    marginBottom: 22,
  },
  label: { fontSize: 14, fontWeight: '700', marginBottom: 8 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    gap: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
  },
  eyeBtn: {
    padding: 6,
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 18,
  },
  rememberBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rememberText: { fontSize: 13, fontWeight: '600' },
  forgotBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  forgotText: { fontSize: 13, fontWeight: '700' },
  loginBtn: {
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
  },
  loginBtnText: { fontSize: 16, fontWeight: '800' },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 16,
  },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { fontSize: 12, fontWeight: '700' },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
  },
  googleBtnText: {
    color: '#1F2937',
    fontSize: 15,
    fontWeight: '700',
  },
  registerSection: { alignItems: 'center', gap: 10 },
  registerPrompt: { fontSize: 14 },
  registerBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  registerBtnText: { fontSize: 15, fontWeight: '800' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: { borderRadius: 18, borderWidth: 1, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 8 },
  modalDesc: { fontSize: 13.5, lineHeight: 19, marginBottom: 16 },
  modalInput: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    marginBottom: 18,
  },
  modalActions: { flexDirection: 'row', gap: 10 },
  modalBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
});