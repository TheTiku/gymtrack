import { Play } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/ui/Button'
import { startWorkout, useDraft } from './session'

export function StartButton({ secondary }: { secondary?: boolean }) {
  const draft = useDraft()
  const navigate = useNavigate()
  return (
    <Button
      variant={secondary && !draft ? 'secondary' : 'primary'}
      className={draft ? 'min-h-16! text-xl' : 'min-h-14!'}
      onClick={() => {
        startWorkout()
        navigate('/entreno')
      }}
    >
      <Play size={20} fill="currentColor" aria-hidden />
      {draft ? 'Continuar entreno' : secondary ? 'Entrenar sin rutina' : 'Empezar entreno'}
    </Button>
  )
}
