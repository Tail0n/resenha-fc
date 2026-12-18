// App.tsx
// Controlador principal do Resenha FC.
// Gerencia os fluxos separados de:
// - PRESIDENTE: PresidentGroupsScreen -> PresidentGroupDetailScreen
// - JOGADOR: PlayerGroupsScreen -> PlayerGroupDetailScreen / PlayerHistoryScreen

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { AppTheme, ThemeMode } from './src/theme';
import { WelcomeScreen } from './src/WelcomeScreen';
import { LoginScreen } from './src/LoginScreen';
import {
  OnboardingScreen,
  UserSetupData,
  Position,
} from './src/OnboardingScreen';
import {
  PresidentGroupsScreen,
  BabaGroup,
  DrawRule,
} from './src/PresidentGroupsScreen';
import { PresidentGroupDetailScreen } from './src/PresidentGroupDetailScreen';
import { PlayerGroupsScreen } from './src/PlayerGroupsScreen';
import { PlayerGroupDetailScreen } from './src/PlayerGroupDetailScreen';
import { PlayerHistoryScreen } from './src/PlayerHistoryScreen';

// Chaves de armazenamento permanente no celular
const STORAGE_KEYS = {
  HAS_SEEN_WELCOME: '@resenha_fc_has_seen_welcome',
  USER_SESSION: '@resenha_fc_user_session',
  THEME_MODE: '@resenha_fc_theme_mode',
  USER_GROUPS: '@resenha_fc_user_groups',
};

type AppStep =
  | 'WELCOME'
  | 'LOGIN'
  | 'REGISTER'
  | 'GROUPS'
  | 'GROUP_DETAIL'
  | 'PLAYER_HISTORY';

export default function App() {
  const [isLoadingStorage, setIsLoadingStorage] = useState(true);
  const [themeMode, setThemeMode] = useState<ThemeMode>('dark');
  const [currentStep, setCurrentStep] = useState<AppStep>('WELCOME');

  const [userData, setUserData] = useState<UserSetupData | null>(null);
  const [groups, setGroups] = useState<BabaGroup[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<BabaGroup | null>(null);

  // Restaura tema, sessão e grupos salvos ao abrir o app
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
      await AsyncStorage.removeItem(STORAGE_KEYS.USER_GROUPS);
    } catch (error) {
      console.log('Erro ao salvar cadastro:', error);
    }

    setGroups([]);
    setSelectedGroup(null);
    setUserData(data);
    setCurrentStep('GROUPS');
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.USER_SESSION,
        STORAGE_KEYS.USER_GROUPS,
        '@resenha_fc_saved_credentials',
      ]);
    } catch (error) {
      console.log('Erro ao limpar cache da conta:', error);
    }

    setUserData(null);
    setGroups([]);
    setSelectedGroup(null);
    setCurrentStep('LOGIN');
  };

  // JOGADOR: Atualiza e salva a Posição Secundária no AsyncStorage
  const handleUpdateSecondaryPosition = async (secondaryPosition: Position) => {
    if (!userData) return;

    const updatedUser = {
      ...userData,
      secondaryPosition,
    } as UserSetupData;

    setUserData(updatedUser);
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.USER_SESSION,
        JSON.stringify(updatedUser)
      );
    } catch (error) {
      console.log('Erro ao salvar posição secundária:', error);
    }
  };

  // PRESIDENTE: Cria um novo baba com regras configuráveis
  const handleCreateGroup = (
    name: string,
    modality: 'FIELD' | 'COURT',
    playersPerTeam: number,
    drawRule: DrawRule
  ) => {
    const randomNum = Math.floor(100 + Math.random() * 900);
    const generatedCode = `RFC-${randomNum}`;

    const newGroup: BabaGroup = {
      id: String(Date.now()),
      name,
      code: generatedCode,
      modality,
      playersPerTeam,
      drawRule,
      membersCount: 18,
      isPresident: true,
    };

    const updated = [newGroup, ...groups];
    saveGroups(updated);
    Alert.alert(
      'Baba Criado!',
      `Grupo "${name}" (${playersPerTeam}x${playersPerTeam}) criado!\nCódigo de convite: ${generatedCode}`
    );
  };

  // JOGADOR: Entra em um baba existente usando código de convite
  const handleJoinGroup = (code: string) => {
    const alreadyIn = groups.find((g) => g.code === code);
    if (alreadyIn) {
      Alert.alert(
        'Já participa!',
        `Você já faz parte do grupo "${alreadyIn.name}".`
      );
      return;
    }

    const joinedGroup: BabaGroup = {
      id: String(Date.now()),
      name: code === 'BABA26' ? 'Baba Oficial de Sábado' : `Baba (${code})`,
      code,
      modality: 'FIELD',
      playersPerTeam: 7,
      drawRule: 'BOTH_OUT_OR_COIN',
      membersCount: 11,
      isPresident: false,
    };

    const updated = [joinedGroup, ...groups];
    saveGroups(updated);
    Alert.alert('Bem-vindo ao Baba!', `Você entrou em "${joinedGroup.name}".`);
  };

  const colors = AppTheme[themeMode];
  const isPresident = userData?.role === 'PRESIDENT';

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

      {/* 4. TELA DE GRUPOS (Separada por Perfil) */}
      {currentStep === 'GROUPS' && userData && isPresident && (
        <PresidentGroupsScreen
          themeMode={themeMode}
          onToggleTheme={handleToggleTheme}
          userData={userData}
          groups={groups}
          onCreateGroup={handleCreateGroup}
          onSelectGroup={(group) => {
            setSelectedGroup(group);
            setCurrentStep('GROUP_DETAIL');
          }}
          onLogout={handleLogout}
        />
      )}

      {currentStep === 'GROUPS' && userData && !isPresident && (
        <PlayerGroupsScreen
          themeMode={themeMode}
          onToggleTheme={handleToggleTheme}
          userData={userData}
          groups={groups}
          onJoinGroup={handleJoinGroup}
          onSelectGroup={(group) => {
            setSelectedGroup(group);
            setCurrentStep('GROUP_DETAIL');
          }}
          onOpenHistory={() => setCurrentStep('PLAYER_HISTORY')}
          onLogout={handleLogout}
        />
      )}

      {/* 5. HISTÓRICO E POSIÇÃO SECUNDÁRIA (JOGADOR) */}
      {currentStep === 'PLAYER_HISTORY' && userData && !isPresident && (
        <PlayerHistoryScreen
          themeMode={themeMode}
          userData={userData}
          groups={groups}
          onUpdateSecondaryPosition={handleUpdateSecondaryPosition}
          onBack={() => setCurrentStep('GROUPS')}
        />
      )}

      {/* 6. PAINEL INTERNO DO BABA (Separado por Perfil) */}
      {currentStep === 'GROUP_DETAIL' &&
        selectedGroup &&
        userData &&
        isPresident && (
          <PresidentGroupDetailScreen
            themeMode={themeMode}
            group={selectedGroup}
            userData={userData}
            onBack={() => {
              setSelectedGroup(null);
              setCurrentStep('GROUPS');
            }}
          />
        )}

      {currentStep === 'GROUP_DETAIL' &&
        selectedGroup &&
        userData &&
        !isPresident && (
          <PlayerGroupDetailScreen
            themeMode={themeMode}
            group={selectedGroup}
            userData={userData}
            onBack={() => {
              setSelectedGroup(null);
              setCurrentStep('GROUPS');
            }}
          />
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
});