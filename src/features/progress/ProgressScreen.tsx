import { useSearchParams } from 'react-router-dom'
import { BodySection } from '@/features/body/BodySection'
import { HistorySection } from '@/features/history/HistorySection'
import { HelpLink, Page } from '@/ui/Page'
import { Segmented } from '@/ui/Segmented'
import { GoalsSection } from './GoalsSection'
import { TrainingSection } from './TrainingSection'

const SECTIONS = { historial: HistorySection, records: TrainingSection, cuerpo: BodySection, metas: GoalsSection }
type Section = keyof typeof SECTIONS

export function ProgressScreen() {
  const [params, setParams] = useSearchParams()
  const asked = params.get('ver')
  const section: Section = asked && asked in SECTIONS ? (asked as Section) : 'historial'
  const Content = SECTIONS[section]
  return (
    <Page title="Progreso" action={<HelpLink from="progreso" />}>
      <div className="mb-5">
        <Segmented
          label="Sección"
          hideLabel
          value={section}
          onChange={(ver) => setParams(ver === 'historial' ? {} : { ver }, { replace: true })}
          options={[
            { value: 'historial', label: 'Historial' },
            { value: 'records', label: 'Récords' },
            { value: 'cuerpo', label: 'Cuerpo' },
            { value: 'metas', label: 'Metas' },
          ]}
        />
      </div>
      <Content />
    </Page>
  )
}
