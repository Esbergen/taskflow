import { timeAgo } from '@/shared/lib'
import { AsyncView, PageHeader } from '@/shared/ui'
import { ProjectProgressChart, TasksByStatusChart } from '../components/Charts'
import { StatCards } from '../components/StatCards'
import { useDashboardStats } from '../hooks/useDashboardStats'

/** Container: loads analytics and composes presentational widgets. */
export function DashboardPage() {
  const { stats, status, error, reload } = useDashboardStats()

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={stats ? `Analytics overview · updated ${timeAgo(stats.generatedAt)}` : 'Analytics overview'}
        actions={
          <button type="button" className="btn" onClick={() => void reload()} disabled={status === 'loading'}>
            {status === 'loading' ? 'Refreshing…' : 'Refresh'}
          </button>
        }
      />
      <AsyncView
        status={status}
        error={error}
        onRetry={() => void reload()}
        hasData={stats !== null}
        loadingLabel="Loading analytics…"
      >
        {stats && (
          <>
            <StatCards totals={stats.totals} />
            <div className="grid grid--2">
              <section className="card">
                <h2 className="card__title">Tasks by status</h2>
                <TasksByStatusChart data={stats.tasksByStatus} />
              </section>
              <section className="card">
                <h2 className="card__title">Project progress</h2>
                <ProjectProgressChart data={stats.projectProgress} />
              </section>
            </div>
          </>
        )}
      </AsyncView>
    </>
  )
}
