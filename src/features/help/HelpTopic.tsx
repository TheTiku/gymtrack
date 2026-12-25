import { ChevronDown } from 'lucide-react'
import { TOPICS, type Topic } from './topics'

/** Preguntas que se abren al tocarlas. */
export const Questions = ({ items }: { items: Topic['items'] }) => (
  <ul className="divide-y divide-line">
    {items.map(([question, answer]) => (
      <li key={question}>
        <details className="group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 py-2 font-medium [&::-webkit-details-marker]:hidden">
            <span className="flex-1 text-pretty">{question}</span>
            <ChevronDown size={20} className="shrink-0 text-muted transition group-open:rotate-180" aria-hidden />
          </summary>
          <div className="space-y-2 pb-4 text-pretty text-muted">
            {answer.split('\n').map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </details>
      </li>
    ))}
  </ul>
)

/** Un solo tema, para enseñarlo sin salir de donde se está. */
export default function HelpTopic({ id }: { id: string }) {
  return <Questions items={TOPICS.find((t) => t.id === id)?.items ?? []} />
}
