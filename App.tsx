// App.tsx
// Controlador principal do Resenha FC.
// Gerencia o fluxo completo:
// 1. Apresentação em carrossel (1º acesso)
// 2. Login / Cadastro
// 3. Tela de Grupos (pós-login, diferenciando Presidente vs Jogador)
// 4. Painel do Baba selecionado

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { AppTheme, ThemeMode } from './src/theme';
import { WelcomeScreen } from './src/WelcomeScreen';
import { LoginScreen } from './src/LoginScreen';
import { OnboardingScreen, UserSetupData } from './src/OnboardingScreen';
import { GroupsScreen, BabaGroup } from './src/GroupsScreen';

// Chaves de armazenamento permanente no celular
const STORAGE_KEYS = {
  HAS_SEEN_WELCOME: '@resenha_fc_has_seen_welcome',
  USER_SESSION: '@resenha_fc_user_session',
  THEME_MODE: '@resenha_fc_theme_mode',
  USER_GROUPS: '@resenha_fc_user_groups',
};

type AppStep = 'WELCOME' | 'LOGIN' | 'REGISTER' | 'GROUPS' | 'GROUP_DETAIL';

export default function App() {
  const [isLoadingStorage, setIsLoadingStorage] = useState(true);
  const [themeMode, setThemeMode] = useState<ThemeMode>('dark');
  const [currentStep, setCurrentStep] = useState<AppStep>('WELCOME');

  // Dados do usuário logado
  const [userData, setUserData] = useState<UserSetupData | null>(null);

  // Lista de grupos do usuário e qual grupo ele abriu no momento
  const [groups, setGroups] = useState<BabaGroup[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<BabaGroup | null>(null);

  // 1. Restaura tema, sessão e grupos salvos ao abrir o app
  useEffect(() => {
    const restoreAppState = async () => {
      try {
        const [savedTheme, seenWelcome, savedUser, savedGroups] =
          await Promise.all([
            AsyncStorage.getItem(STORAGE_KEYS.THEME_MODE),
            AsyncStorage.getItem(STORAGE_KEYS.HAS_SEEN_WELCOME),
            AsyncStorage.getItem(STORAGE_KEYS.USER_SESSION),
            AsyncStorage.getItem(STORAGE_KEYS.USER_GROUPS),
          ]);

        if (savedTheme === 'light' || savedTheme === 'dark') {
          setThemeMode(savedTheme);
        }

        if (savedGroups) {
          setGroups(JSON.parse(savedGroups));
        }

        if (savedUser) {
          setUserData(JSON.parse(savedUser));
          setCurrentStep('GROUPS');
        } else if (seenWelcome === 'true') {
          setCurrentStep('LOGIN');
        } else {
          setCurrentStep('WELCOME');
        }
      } catch (error) {
        console.log('Erro ao restaurar estado:', error);
      } finally {
        setIsLoadingStorage(false);
      }
    };

    restoreAppState();
  }, []);

  // Salva lista de grupos sempre que mudar
  const saveGroups = async (updatedGroups: BabaGroup[]) => {
    setGroups(updatedGroups);
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.USER_GROUPS,
        JSON.stringify(updatedGroups)
      );
    } catch (error) {
      console.log('Erro ao salvar grupos:', error);
    }
  };

  const handleToggleTheme = async () => {
    const nextTheme: ThemeMode = themeMode === 'dark' ? 'light' : 'dark';
    setThemeMode(nextTheme);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.THEME_MODE, nextTheme);
    } catch (error) {
      console.log('Erro ao salvar tema:', error);
    }
  };

  const handleFinishWelcome = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.HAS_SEEN_WELCOME, 'true');
    } catch (error) {
      console.log('Erro ao salvar boas-vindas:', error);
    }
    setCurrentStep('LOGIN');
  };

  const handleLoginSuccess = async (email: string, isGoogle?: boolean) => {
    const sessionData: UserSetupData = {
      name: isGoogle ? 'Boleiro Google' : email.split('@')[0],
      email,
      phone: '(71) 99999-9999',
      preferredFoot: 'RIGHT',
      playsField: true,
      fieldPosition: 'MEI',
      playsCourt: false,
      position: 'MEI',
      role: 'PRESIDENT',
    };

    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.USER_SESSION,
        JSON.stringify(sessionData)
      );
    } catch (error) {
      console.log('Erro ao salvar sessão:', error);
    }

    setUserData(sessionData);
    setCurrentStep('GROUPS');
  };

  const handleRegisterComplete = async (data: UserSetupData) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_SESSION, JSON.stringify(data));
      await AsyncStorage.setItem(STORAGE_KEYS.HAS_SEEN_WELCOME, 'true');
    } catch (error) {
      console.log('Erro ao salvar cadastro:', error);
    }

    setUserData(data);
    setCurrentStep('GROUPS');
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.USER_SESSION);
    } catch (error) {
      console.log('Erro ao sair:', error);
    }

    setUserData(null);
    setSelectedGroup(null);
    setCurrentStep('LOGIN');
  };

  // PRESIDENTE: Cria um novo baba e gera um código de convite único
  const handleCreateGroup = (name: string, modality: 'FIELD' | 'COURT') => {
    const randomNum = Math.floor(100 + Math.random() * 900);
    const generatedCode = `RFC-${randomNum}`;

    const newGroup: BabaGroup = {
      id: String(Date.now()),
      name,
      code: generatedCode,
      modality,
      membersCount: 1, // Começa com o próprio presidente
      isPresident: true,
    };

    const updated = [newGroup, ...groups];
    saveGroups(updated);
    Alert.alert(
      'Baba Criado!',
      `Grupo "${name}" criado com sucesso!\nCódigo de convite: ${generatedCode}`
    );
  };

  // JOGADOR / PRESIDENTE: Entra em um grupo usando código de convite
  const handleJoinGroup = (code: string) => {
    // Evita entrar duas vezes no mesmo grupo
    const alreadyIn = groups.find((g) => g.code === code);
    if (alreadyIn) {
      Alert.alert('Já participa!', `Você já faz parte do grupo "${alreadyIn.name}".`);
      return;
    }

    const joinedGroup: BabaGroup = {
      id: String(Date.now()),
      name: code === 'BABA26' ? 'Baba Oficial de Quarta' : `Baba (${code})`,
      code,
      modality: 'FIELD',
      membersCount: 12,
      isPresident: false,
    };

    const updated = [joinedGroup, ...groups];
    saveGroups(updated);
    Alert.alert('Bem-vindo ao Baba!', `Você entrou em "${joinedGroup.name}".`);
  };

  const colors = AppTheme[themeMode];

  if (isLoadingStorage) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: colors.background },
        ]}
      >
        <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} />
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} />

      {/* 1. CARROSSEL DE APRESENTAÇÃO */}
      {currentStep === 'WELCOME' && (
        <WelcomeScreen
          themeMode={themeMode}
          onToggleTheme={handleToggleTheme}
          onStart={handleFinishWelcome}
        />
      )}

      {/* 2. TELA DE LOGIN */}
      {currentStep === 'LOGIN' && (
        <LoginScreen
          themeMode={themeMode}
          onToggleTheme={handleToggleTheme}
          onLoginSuccess={handleLoginSuccess}
          onGoToRegister={() => setCurrentStep('REGISTER')}
        />
      )}

      {/* 3. TELA DE CADASTRO */}
      {currentStep === 'REGISTER' && (
        <OnboardingScreen
          themeMode={themeMode}
          onToggleTheme={handleToggleTheme}
          onBackToLogin={() => setCurrentStep('LOGIN')}
          onComplete={handleRegisterComplete}
        />
      )}

      {/* 4. TELA DE GRUPOS PÓS-LOGIN */}
      {currentStep === 'GROUPS' && userData && (
        <GroupsScreen
          themeMode={themeMode}
          onToggleTheme={handleToggleTheme}
          userData={userData}
          groups={groups}
          onCreateGroup={handleCreateGroup}
          onJoinGroup={handleJoinGroup}
          onSelectGroup={(group) => {
            setSelectedGroup(group);
            setCurrentStep('GROUP_DETAIL');
          }}
          onLogout={handleLogout}
        />
      )}

      {/* 5. PAINEL INTERNO DO BABA SELECIONADO (Próximo passo!) */}
      {currentStep === 'GROUP_DETAIL' && selectedGroup && (
        <View style={[styles.detailBox, { backgroundColor: colors.background }]}>
          <Text style={[styles.detailTitle, { color: colors.primary }]}>
            {selectedGroup.name}
          </Text>
          <Text style={[styles.detailSub, { color: colors.text }]}>
            Código: {selectedGroup.code} •{' '}
            {selectedGroup.modality === 'FIELD' ? 'Campo / Society' : 'Quadra'}
          </Text>
          <Text style={[styles.detailInfo, { color: colors.textMuted }]}>
            Permissão neste grupo:{' '}
            {selectedGroup.isPresident ? 'Presidente (Admin)' : 'Jogador'}
          </Text>

          <TouchableOpacity
            onPress={() => {
              setSelectedGroup(null);
              setCurrentStep('GROUPS');
            }}
            style={[styles.backBtn, { backgroundColor: colors.surfaceHighlight }]}
          >
            <Text style={{ color: colors.text, fontWeight: '700' }}>
              ← Voltar para Meus Grupos
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  detailTitle: {
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 8,
    textAlign: 'center',
  },
  detailSub: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
  },
  detailInfo: {
    fontSize: 13.5,
    marginBottom: 24,
  },
  backBtn: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
  },
});