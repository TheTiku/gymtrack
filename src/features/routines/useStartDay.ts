import { useNavigate } from 'react-router-dom'
import { workoutFromDay } from '@/features/workout/edits'
import { startWorkout } from '@/features/workout/session'
import type { RoutineDay } from './model'

export function useStartDay() {
  const navigate = useNavigate()
  return (routineId: string, day: RoutineDay) => {
    startWorkout(workoutFromDay(routineId, day, Date.now()))
    navigate('/entreno')
  }
}
