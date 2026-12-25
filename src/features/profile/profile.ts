import { useLiveQuery } from 'dexie-react-hooks'
import { getRecord, PROFILE_ID, updateRecord } from '@/db/local'
import type { DietBody } from '@/features/diet/calculator'
import type { DietPreferences } from '@/features/diet/dishes'
import type { EatenItem } from '@/features/diet/log'
import type { Reminder } from '@/features/reminders/reminders'
import { isHexColor } from '@/lib/color'
import type { ThemePreference } from '@/lib/theme'
import { isPhoto } from './photo'

export type Units = 'kg' | 'lb'
export type Goal = 'fuerza' | 'hipertrofia' | 'perdida_grasa'

export interface Profile {
  name: string
  /** Modelo o imagen pequeña (ver photo.ts). Sin ella, se muestra la inicial del nombre. */
  photo?: string
  units: Units
  goal: Goal
  accent: string
  theme: ThemePreference
  /** Datos de la calculadora de calorías; el peso se lee de los registros corporales. */
  dietBody?: DietBody
  dietPreferences?: DietPreferences
  /** Plan de comidas que se sigue; sin él, el más reciente. */
  dietPlan?: string
  /** Comidas marcadas con la estrella, para apuntarlas con un toque. */
  favoriteFoods?: EatenItem[]
  /** Peso en kg de la barra, por ejercicio, si no es la habitual. */
  bars?: Record<string, number>
  /** Enseña al entrenar el esfuerzo (RPE) y los discos, y más medidas en las gráficas. Sin él, lo básico. */
  expert?: boolean
  /** Ya no quiere ver la tarjeta de primeros pasos de Inicio. */
  firstStepsHidden?: boolean
  /** Lo lee también supabase/reminders.sql: no cambies su forma sin cambiarlo allí. */
  reminder?: Reminder
}

export const DEFAULT_PROFILE: Profile = {
  name: '',
  units: 'kg',
  goal: 'hipertrofia',
  accent: '#C6F135',
  theme: 'dark',
}

/** Completa y sanea lo guardado: puede venir de otra versión de la app. */
export function normalizeProfile(stored?: Partial<Profile>): Profile {
  const profile = { ...DEFAULT_PROFILE, ...stored }
  if (!isHexColor(profile.accent)) profile.accent = DEFAULT_PROFILE.accent
  if (!isPhoto(profile.photo)) delete profile.photo
  return profile
}

/** Perfil del usuario actual; undefined mientras se lee de la base local. */
export function useProfile(owner: string): Profile | undefined {
  return useLiveQuery(async () => normalizeProfile(await getRecord<Partial<Profile>>('profiles', owner, PROFILE_ID)), [owner])
}

export const saveProfile = (owner: string, patch: Partial<Profile>) =>
  updateRecord<Profile>('profiles', owner, PROFILE_ID, (current) => ({ ...normalizeProfile(current), ...patch }))
