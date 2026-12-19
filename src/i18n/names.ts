import { EXERCISE_BY_ID, type Exercise } from '../data/exercises';
import { GROUP_EN, MUSCLE_BY_ID, MUSCLE_EN, type MuscleGroup, type MuscleId } from '../data/muscles';
import type { Lang } from './strings';

/** Español: el nombre traducido. Inglés: el nombre exacto de Lyfta. */
export const exerciseName = (ex: Exercise, lang: Lang) => (lang === 'es' ? ex.es : ex.name);
export const exerciseNameById = (id: string, lang: Lang) => {
  const ex = EXERCISE_BY_ID[id];
  return ex ? exerciseName(ex, lang) : id;
};
export const muscleName = (id: MuscleId, lang: Lang) => (lang === 'es' ? MUSCLE_BY_ID[id].name : MUSCLE_EN[id].name);
export const muscleShort = (id: MuscleId, lang: Lang) => (lang === 'es' ? MUSCLE_BY_ID[id].short : MUSCLE_EN[id].short);
export const groupName = (g: MuscleGroup, lang: Lang) => (lang === 'es' ? g : GROUP_EN[g]);
