import { Link } from 'react-router'
import { formatDate } from '@/shared/lib'
import { ProgressBar } from '@/shared/ui'
import type { Project } from '../model/types'

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link to={`/projects/${project.id}`} className="card project-card">
      <span className="project-card__accent" style={{ background: project.color }} />
      <h2 className="project-card__name">{project.name}</h2>
      <p className="project-card__description">{project.description}</p>
      <ProgressBar value={project.progress} label={`${project.name} progress`} />
      <div className="project-card__meta">
        <span>
          {project.completedCount}/{project.taskCount} tasks · {project.progress}%
        </span>
        <span>Due {formatDate(project.dueDate)}</span>
      </div>
    </Link>
  )
}
