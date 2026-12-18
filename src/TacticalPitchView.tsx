// src/TacticalPitchView.tsx
// Componente visual que desenha um campo (ou quadra) e posiciona os jogadores
// do time sorteado com formação tática FLEXÍVEL (calculada automaticamente
// de acordo com as posições dos jogadores presentes no time).

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Player } from './teamBalancer';
import { AppTheme, ThemeMode } from './theme';

interface TacticalPitchViewProps {
  themeMode: ThemeMode;
  teamName: string;
  players: Player[];
  modality: 'FIELD' | 'COURT';
  accentColor?: string; // Cor do colete / destaque do time
}

// Classifica cada posição em uma linha tática do campo/quadra
function getTacticalLine(position: string): 'GK' | 'DEF' | 'MID' | 'ATT' {
  switch (position) {
    case 'GOL':
      return 'GK';
    case 'ZAG':
    case 'LAT':
    case 'FIX':
      return 'DEF';
    case 'MEI':
    case 'ALA':
      return 'MID';
    case 'ATA':
    case 'PIV':
    default:
      return 'ATT';
  }
}

// Pega o primeiro nome ou apelido curto para caber bonito no campo
function getShortName(fullName: string): string {
  const clean = fullName.replace(' (Você)', '');
  const first = clean.split(' ')[0];
  return first.length > 9 ? `${first.slice(0, 8)}.` : first;
}

export function TacticalPitchView({
  themeMode,
  teamName,
  players,
  modality,
  accentColor,
}: TacticalPitchViewProps) {
  const colors = AppTheme[themeMode];
  const badgeColor = accentColor || colors.primary;

  // 1. Separa os jogadores do time em linhas táticas
  const goalkeepers = players.filter((p) => getTacticalLine(p.position) === 'GK');
  const defenders = players.filter((p) => getTacticalLine(p.position) === 'DEF');
  const midfielders = players.filter((p) => getTacticalLine(p.position) === 'MID');
  const attackers = players.filter((p) => getTacticalLine(p.position) === 'ATT');

  // 2. Calcula a formação flexível automaticamente (ex: "2-2-2", "1-2-1", "3-1-1")
  const formationNumbers = [
    defenders.length,
    midfielders.length,
    attackers.length,
  ].filter((count) => count > 0);
  const dynamicFormation =
    formationNumbers.length > 0 ? formationNumbers.join('-') : 'Livre';

  // Cores do piso conforme a modalidade (Campo verde ou Quadra azulada)
  const pitchBg =
    modality === 'COURT'
      ? themeMode === 'dark'
        ? '#1E3A5F'
        : '#2563EB'
      : themeMode === 'dark'
      ? '#14532D'
      : '#16A34A';

  const lineColor = 'rgba(255, 255, 255, 0.35)';

  // Renderiza uma fileira horizontal de jogadores no campo
  const renderLine = (linePlayers: Player[], isGk = false) => {
    if (linePlayers.length === 0) return null;

    return (
      <View style={styles.tacticalRow}>
        {linePlayers.map((player) => (
          <View key={player.id} style={styles.playerNode}>
            <View
              style={[
                styles.playerCircle,
                {
                  backgroundColor: isGk ? '#F59E0B' : badgeColor,
                  borderColor: '#FFFFFF',
                },
              ]}
            >
              <Text style={styles.playerPosText}>{player.position}</Text>
            </View>
            <View style={styles.playerNameTag}>
              <Text style={styles.playerNameText} numberOfLines={1}>
                {getShortName(player.name)}
              </Text>
            </View>
          </View>
        ))}
      </View>
    );
  };

  return (
    <View
      style={[
        styles.wrapper,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      {/* Cabeçalho com Nome do Time e Formação Dinâmica */}
      <View style={styles.header}>
        <Text style={[styles.teamTitle, { color: badgeColor }]}>{teamName}</Text>
        <View
          style={[
            styles.formationBadge,
            { backgroundColor: colors.surfaceHighlight, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.formationText, { color: colors.text }]}>
            Esquema: {dynamicFormation}
          </Text>
        </View>
      </View>

      {/* Desenho do Campo / Quadra */}
      <View style={[styles.pitch, { backgroundColor: pitchBg, borderColor: lineColor }]}>
        {/* Linha do meio de campo */}
        <View style={[styles.centerLine, { backgroundColor: lineColor }]} />
        {/* Círculo central */}
        <View style={[styles.centerCircle, { borderColor: lineColor }]} />
        {/* Área do goleiro superior (ataque) */}
        <View style={[styles.penaltyBoxTop, { borderColor: lineColor }]} />
        {/* Área do goleiro inferior (defesa) */}
        <View style={[styles.penaltyBoxBottom, { borderColor: lineColor }]} />

        {/* Camadas táticas (do Ataque em cima até o Goleiro embaixo) */}
        <View style={styles.playersLayer}>
          {renderLine(attackers)}
          {renderLine(midfielders)}
          {renderLine(defenders)}
          {renderLine(goalkeepers, true)}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  teamTitle: {
    fontSize: 15,
    fontWeight: '900',
  },
  formationBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  formationText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  pitch: {
    height: 290,
    borderRadius: 12,
    borderWidth: 2,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  centerLine: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    height: 1.5,
  },
  centerCircle: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 62,
    height: 62,
    marginLeft: -31,
    marginTop: -31,
    borderRadius: 31,
    borderWidth: 1.5,
  },
  penaltyBoxTop: {
    position: 'absolute',
    top: 0,
    left: '28%',
    right: '28%',
    height: 44,
    borderBottomWidth: 1.5,
    borderLeftWidth: 1.5,
    borderRightWidth: 1.5,
  },
  penaltyBoxBottom: {
    position: 'absolute',
    bottom: 0,
    left: '28%',
    right: '28%',
    height: 44,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderRightWidth: 1.5,
  },
  playersLayer: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  tacticalRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
  playerNode: {
    alignItems: 'center',
    minWidth: 56,
  },
  playerCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  playerPosText: {
    color: '#090D16',
    fontSize: 9.5,
    fontWeight: '900',
  },
  playerNameTag: {
    marginTop: 3,
    backgroundColor: 'rgba(9, 13, 22, 0.78)',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
  },
  playerNameText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
});