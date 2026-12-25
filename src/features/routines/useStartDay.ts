import { useNavigate } from 'react-router-dom'
import { workoutFromDay } from '@/features/workout/edits'
import { startWorkout } from '@/features/workout/session'
import type { RoutineDay } from './model'
import { dayInWeek, type ProgramWeek } from './program'

export function useStartDay() {
  const navigate = useNavigate()
  return (routineId: string, day: RoutineDay, week?: ProgramWeek) => {
    startWorkout(workoutFromDay(routineId, dayInWeek(day, week), Date.now(), week?.light))
    navigate('/entreno')
  }
}
