// Color de cada sesión, en orden fijo (paleta categórica validada para daltonismo en pares adyacentes).
// ink = color del texto sobre el color de la sesión; lane = fondo suave al soltar un ejercicio.
export interface SessionColor {
  fill: string;
  ink: string;
  lane: string;
}

export const SESSION_COLORS: SessionColor[] = [
  { fill: '#257de0', ink: '#0b0b0b', lane: '#E6EEF9' },
  { fill: '#f47230', ink: '#0b0b0b', lane: '#FBEDE5' },
  { fill: '#00b894', ink: '#0b0b0b', lane: '#E2F4EF' },
  { fill: '#f2a600', ink: '#0b0b0b', lane: '#FBF1DC' },
  { fill: '#ee7fac', ink: '#0b0b0b', lane: '#FBEBF2' },
  { fill: '#008a17', ink: '#ffffff', lane: '#E3F0E5' },
  { fill: '#6a4ce2', ink: '#ffffff', lane: '#ECE8FB' },
];

export const sessionColor = (index: number) => SESSION_COLORS[index % SESSION_COLORS.length];
