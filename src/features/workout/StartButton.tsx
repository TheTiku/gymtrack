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
      className="min-h-14! text-lg"
      onClick={() => {
        startWorkout()
        navigate('/entreno')
      }}
    >
      <Play size={20} fill="currentColor" aria-hidden />
      {draft ? 'Continuar entreno' : secondary ? 'Entreno libre' : 'Empezar entreno'}
    </Button>
  )
}
