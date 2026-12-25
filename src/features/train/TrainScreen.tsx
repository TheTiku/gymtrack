import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import type { Exercise } from '@/features/exercises/catalog'
import { ExerciseList } from '@/features/exercises/ExerciseList'
import { ExerciseSheet } from '@/features/exercises/ExerciseSheet'
import { RoutineList } from '@/features/routines/RoutineList'
import { HelpLink, Page } from '@/ui/Page'
import { Segmented } from '@/ui/Segmented'

export function TrainScreen() {
  const [params, setParams] = useSearchParams()
  const section = params.get('ver') === 'ejercicios' ? 'ejercicios' : 'rutinas'
  const [shown, setShown] = useState<Exercise | null>(null)
  return (
    <Page title="Entrenar" action={<HelpLink from="entrenar" />}>
      <div className="mb-5">
        <Segmented
          label="Sección"
          hideLabel
          value={section}
          onChange={(ver) => setParams(ver === 'rutinas' ? {} : { ver }, { replace: true })}
          options={[
            { value: 'rutinas', label: 'Rutinas' },
            { value: 'ejercicios', label: 'Ejercicios' },
          ]}
        />
      </div>
      {section === 'rutinas' ? (
        <RoutineList />
      ) : (
        <ExerciseList onPick={setShown} trailing={() => <ChevronRight size={20} className="text-muted" aria-hidden />} />
      )}
      <ExerciseSheet exercise={shown} onClose={() => setShown(null)} />
    </Page>
  )
}
