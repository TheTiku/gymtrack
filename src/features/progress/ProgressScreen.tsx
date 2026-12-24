import { useSearchParams } from 'react-router-dom'
import { BodySection } from '@/features/body/BodySection'
import { Page } from '@/ui/Page'
import { Segmented } from '@/ui/Segmented'
import { GoalsSection } from './GoalsSection'
import { TrainingSection } from './TrainingSection'

const SECTIONS = { entrenos: TrainingSection, cuerpo: BodySection, metas: GoalsSection }
type Section = keyof typeof SECTIONS

export function ProgressScreen() {
  const [params, setParams] = useSearchParams()
  const asked = params.get('ver')
  const section: Section = asked === 'cuerpo' || asked === 'metas' ? asked : 'entrenos'
  const Content = SECTIONS[section]
  return (
    <Page title="Progreso">
      <div className="mb-5">
        <Segmented
          label="Sección"
          hideLabel
          value={section}
          onChange={(ver) => setParams(ver === 'entrenos' ? {} : { ver }, { replace: true })}
          options={[
            { value: 'entrenos', label: 'Entrenos' },
            { value: 'cuerpo', label: 'Cuerpo' },
            { value: 'metas', label: 'Metas' },
          ]}
        />
      </div>
      <Content />
    </Page>
  )
}
