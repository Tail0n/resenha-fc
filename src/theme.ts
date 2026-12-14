// src/theme.ts
// Este arquivo guarda todas as cores do Resenha FC.
// Quando quisermos mudar de tema (Escuro <-> Claro), o app apenas escolhe um desses dois objetos.

export type ThemeMode = 'dark' | 'light';

export const AppTheme = {
  // MODO ESCURO: Visual noturno com verde-esmeralda vibrante
  dark: {
    mode: 'dark' as ThemeMode,
    background: '#090D16',        // Fundo principal da tela
    surface: '#111827',           // Fundo dos cartões (cards)
    surfaceHighlight: '#1E293B',  // Fundo de inputs e botões secundários
    border: '#1F2937',            // Cor das bordas finas
    primary: '#10B981',           // Verde principal (botões de ação e Time A)
    primaryForeground: '#052E16', // Cor do texto escrito em cima do botão verde
    secondary: '#F59E0B',         // Amarelo/Âmbar (estrelas e Time B)
    text: '#F8FAFC',              // Texto principal (branco suave)
    textMuted: '#94A3B8',         // Texto secundário / legendas (cinza claro)
    danger: '#EF4444',            // Vermelho para alertas, Z4 e exclusão
  },

  // MODO CLARO (VERDE CAMPO): Visual diurno inspirado no gramado
  light: {
    mode: 'light' as ThemeMode,
    background: '#F3F6F1',        // Fundo claro suave (não cansa a vista no sol)
    surface: '#FFFFFF',           // Cartões brancos bem destacados
    surfaceHighlight: '#E6EFE2',  // Verde bem clarinho para inputs e destaques
    border: '#D5E2D0',            // Borda sutil esverdeada
    primary: '#15803D',           // Verde-gramado forte para botões e Time A
    primaryForeground: '#FFFFFF', // Texto branco em cima do botão verde
    secondary: '#D97706',         // Dourado/Âmbar para estrelas e Time B
    text: '#102A1C',              // Verde-floresta bem escuro (substitui o preto puro)
    textMuted: '#4B6B58',         // Verde-acinzentado para textos secundários
    danger: '#DC2626',            // Vermelho para alertas, Z4 e exclusão
  },
};