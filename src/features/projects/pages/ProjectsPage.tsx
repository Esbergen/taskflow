import { useMemo, useState } from 'react'
import { useDebounce } from '@/shared/hooks'
import { AsyncView, PageHeader } from '@/shared/ui'
import { ProjectCard } from '../components/ProjectCard'
import { useProjects } from '../hooks/useProjects'

/** Container: owns data loading and filtering, delegates rendering to ProjectCard. */
export function ProjectsPage() {
  const { projects, status, error, reload } = useProjects()
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 300)

  const visible = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase()
    if (!q) return projects
    return projects.filter(
      (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q),
    )
  }, [projects, debouncedQuery])

  return (
    <>
      <PageHeader
        title="Projects"
        subtitle="All active projects and their progress"
        actions={
          <input
            className="input"
            type="search"
            placeholder="Search projects…"
            aria-label="Search projects"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        }
      />
      <AsyncView
        status={status}
        error={error}
        onRetry={() => void reload()}
        hasData={projects.length > 0}
        isEmpty={visible.length === 0}
        emptyMessage="No projects match your search"
        loadingLabel="Loading projects…"
      >
        <div className="grid grid--cards">
          {visible.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </AsyncView>
    </>
  )
}
