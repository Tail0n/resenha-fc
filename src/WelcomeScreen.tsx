// src/WelcomeScreen.tsx
// Tela de Apresentação em formato CARROSSEL (exibida no 1º acesso ao Resenha FC).
// Usa FlatList horizontal paginada nativa do React Native (sem bibliotecas externas).

import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  FlatList,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import {
  Sun,
  Moon,
  Shuffle,
  Trophy,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react-native';
import { AppTheme, ThemeMode } from './theme';

// Pega a largura exata da tela do celular para cada slide ocupar 100% da largura
const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface SlideItem {
  id: string;
  isLogoSlide?: boolean;
  icon?: 'shuffle' | 'trophy' | 'field';
  title: string;
  highlight: string;
  description: string;
}

// Os 4 slides do carrossel de apresentação
const SLIDES: SlideItem[] = [
  {
    id: '1',
    isLogoSlide: true,
    title: 'Resenha FC',
    highlight: 'O fim da panelinha no seu baba',
    description:
      'Organize a lista de presença, equilibre os times automaticamente e transforme a resenha da semana em um campeonato de verdade.',
  },
  {
    id: '2',
    icon: 'shuffle',
    title: 'Sorteio por Vitórias',
    highlight: 'Equilíbrio real baseado em histórico',
    description:
      'Esqueça times desiguais. Nosso algoritmo cruza posição em campo, perna dominante e percentual de vitórias para montar jogos disputados.',
  },
  {
    id: '3',
    icon: 'trophy',
    title: 'Tabela Brasileirão',
    highlight: 'Disputa ponto a ponto com G4 e Z4',
    description:
      'Cada vitória soma pontos individuais na classificação geral do grupo, sem beneficiar fominha — aqui o que vale é ajudar o time a vencer.',
  },
  {
    id: '4',
    icon: 'field',
    title: 'Campo e Quadra',
    highlight: 'Seu perfil adaptado a cada piso',
    description:
      'Joga de lateral no society e de ala no futsal? Cadastre suas posições separadas para cada modalidade e entre pronto para o jogo.',
  },
];

interface WelcomeScreenProps {
  themeMode: ThemeMode;
  onToggleTheme: () => void;
  onStart: () => void;
}

export function WelcomeScreen({
  themeMode,
  onToggleTheme,
  onStart,
}: WelcomeScreenProps) {
  const colors = AppTheme[themeMode];

  // Referência da lista para podermos avançar o slide ao clicar no botão "Próximo"
  const flatListRef = useRef<FlatList<SlideItem>>(null);

  // Guarda qual slide (0, 1, 2 ou 3) está visível na tela agora
  const [currentIndex, setCurrentIndex] = useState(0);

  // Atualiza a bolinha ativa quando o usuário arrasta o dedo na tela
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);
    setCurrentIndex(index);
  };

  // Avança para o próximo slide ou finaliza se já estiver no último
  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
    } else {
      onStart();
    }
  };

  // Renderiza o ícone ou a logo de cada slide
  const renderVisual = (item: SlideItem) => {
    if (item.isLogoSlide) {
      return (
        <Image
          source={require('../assets/logo.png')}
          style={styles.logo}
        />
      );
    }

    return (
      <View
        style={[
          styles.bigIconCircle,
          {
            backgroundColor: colors.surface,
            borderColor:
              item.icon === 'trophy' ? colors.secondary : colors.primary,
          },
        ]}
      >
        {item.icon === 'shuffle' && (
          <Shuffle size={54} color={colors.primary} />
        )}
        {item.icon === 'trophy' && (
          <Trophy size={54} color={colors.secondary} />
        )}
        {item.icon === 'field' && (
          <ShieldCheck size={54} color={colors.primary} />
        )}
      </View>
    );
  };

  const isLastSlide = currentIndex === SLIDES.length - 1;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* BARRA SUPERIOR: Botão Tema (esquerda) e Botão Pular (direita) */}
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

        {!isLastSlide && (
          <TouchableOpacity onPress={onStart} style={styles.skipBtn}>
            <Text style={[styles.skipText, { color: colors.textMuted }]}>
              Pular
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* CARROSSEL HORIZONTAL */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width: SCREEN_WIDTH }]}>
            {renderVisual(item)}

            <Text style={[styles.title, { color: colors.text }]}>
              {item.title}
            </Text>

            <Text style={[styles.highlight, { color: colors.primary }]}>
              {item.highlight}
            </Text>

            <Text style={[styles.description, { color: colors.textMuted }]}>
              {item.description}
            </Text>
          </View>
        )}
      />

      {/* RODAPÉ: Bolinhas indicadoras + Botão Próximo / Começar */}
      <View style={styles.footer}>
        {/* Indicadores de página (Dots) */}
        <View style={styles.dotsRow}>
          {SLIDES.map((_, index) => {
            const isActive = index === currentIndex;
            return (
              <View
                key={index}
                style={[
                  styles.dot,
                  {
                    width: isActive ? 26 : 8,
                    backgroundColor: isActive
                      ? colors.primary
                      : colors.surfaceHighlight,
                  },
                ]}
              />
            );
          })}
        </View>

        {/* Botão de ação */}
        <TouchableOpacity
          onPress={handleNext}
          style={[styles.actionBtn, { backgroundColor: colors.primary }]}
        >
          <Text
            style={[styles.actionBtnText, { color: colors.primaryForeground }]}
          >
            {isLastSlide ? 'Começar Agora' : 'Próximo'}
          </Text>
          {!isLastSlide && (
            <ArrowRight size={20} color={colors.primaryForeground} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 54,
  },
  themeBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  skipText: {
    fontSize: 15,
    fontWeight: '700',
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  logo: {
    width: 132,
    height: 132,
    borderRadius: 30,
    marginBottom: 28,
  },
  bigIconCircle: {
    width: 124,
    height: 124,
    borderRadius: 62,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
  },
  highlight: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 8,
  },
  description: {
    fontSize: 14.5,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: 14,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 44,
    gap: 22,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    paddingVertical: 16,
  },
  actionBtnText: {
    fontSize: 16,
    fontWeight: '800',
  },
});