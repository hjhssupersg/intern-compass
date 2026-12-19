import { useState } from 'react'
import { CompassLogo } from './components/CompassLogo'
import { SampleBanner } from './components/SampleBanner'
import { TabBar } from './components/TabBar'
import { buttonId, panelId, type TabId } from './components/tabs'
import { BoardPage } from './features/board/BoardPage'
import { JobDetailModal } from './features/board/JobDetailModal'
import { JdInputModal } from './features/jd-input/JdInputModal'
import { SkillsPage } from './features/skills/SkillsPage'
import { GapPage } from './features/gap/GapPage'
import { addSamples, ensureSeed, removeSamples } from './lib/seed'
import { moveJobStatus, removeJob } from './lib/board'
import { computeJobMatch } from './lib/match'
import { getLastLoadError, saveJobs, saveSkills } from './lib/storage'
import type { InterviewStage, Job, SkillState, Status, StorageError } from './types'

function storageNotice(error: StorageError | null | undefined): string | null {
  if (error === 'corrupted') return '检测到本地数据损坏，已备份原数据并重置为空。'
  if (error) return '当前无法保存到浏览器存储，刷新后数据会丢失。'
  return null
}

export default function App() {
  const [tab, setTab] = useState<TabId>('board')
  const [seed] = useState(ensureSeed)
  const [jobs, setJobs] = useState<Job[]>(seed.jobs)
  const [skills, setSkills] = useState<SkillState>(seed.skills)
  const [notice, setNotice] = useState<string | null>(() =>
    storageNotice(seed.saveError ?? getLastLoadError()),
  )
  const [jdOpen, setJdOpen] = useState(false)
  const [detailJobId, setDetailJobId] = useState<string | null>(null)
  const detailJob = jobs.find((job) => job.id === detailJobId) ?? null

  function persist(nextJobs: Job[], nextSkills: SkillState) {
    setJobs(nextJobs)
    setSkills(nextSkills)
    setNotice(storageNotice(saveJobs(nextJobs).error ?? saveSkills(nextSkills).error))
  }

  function handleAddSamples() {
    persist(addSamples(jobs), skills)
  }

  function handleRemoveSamples() {
    persist(removeSamples(jobs), skills)
  }

  function handleStageChange(jobId: string, stage: InterviewStage) {
    persist(
      jobs.map((job) => (job.id === jobId ? { ...job, interviewStage: stage } : job)),
      skills,
    )
  }

  function handleToggleSkill(tag: string) {
    const mastered = skills.mastered.includes(tag)
      ? skills.mastered.filter((item) => item !== tag)
      : [...skills.mastered, tag]
    persist(jobs, { mastered })
  }

  function handleStatusChange(jobId: string, status: Status) {
    persist(moveJobStatus(jobs, jobId, status), skills)
  }

  function handleDeleteJob(jobId: string) {
    persist(removeJob(jobs, jobId), skills)
  }

  function handleAddJob(job: Job) {
    persist([job, ...jobs], skills)
    setJdOpen(false)
    setTab('board')
  }

  function handleOpenJob(jobId: string) {
    setDetailJobId(jobId)
  }

  return (
    <div className="flex min-h-screen flex-col">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-80 bg-gradient-to-b from-indigo-100/80 via-indigo-50/40 to-transparent"
      />

      <header className="sticky top-0 z-10 border-b border-indigo-100/80 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <CompassLogo />
          <div className="min-w-0">
            <h1 className="text-base font-bold tracking-tight text-slate-900">实习罗盘</h1>
            <p className="hidden text-xs text-slate-500 sm:block">粘贴 JD · 跟踪投递 · 看清差距</p>
          </div>
          <button
            type="button"
            onClick={() => setJdOpen(true)}
            className="ml-auto min-h-[40px] shrink-0 rounded-full bg-indigo-600 px-4 text-sm font-semibold text-white shadow-card transition hover:bg-indigo-500 active:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 sm:px-5"
          >
            ＋ 粘贴 JD
          </button>
        </div>
      </header>

      <div className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6">
        <TabBar active={tab} onChange={setTab} />
      </div>

      <main className="mx-auto w-full flex-1 px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-6xl">
          {notice && (
            <div
              role="alert"
              className="mb-4 rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700 ring-1 ring-red-100"
            >
              {notice}
            </div>
          )}
          {tab === 'board' && (
            <SampleBanner onAdd={handleAddSamples} onRemove={handleRemoveSamples} />
          )}
        </div>
        <div
          key={tab}
          role="tabpanel"
          id={panelId(tab)}
          aria-labelledby={buttonId(tab)}
          className={`animate-fade-up ${tab === 'board' ? '' : 'mx-auto max-w-6xl'}`}
        >
          {tab === 'board' && (
            // 岗位数变化时重挂，手机单列视图会回到"待投递"，新卡片不会藏在别的列里看不见
            <BoardPage
              key={`board-${jobs.length}`}
              jobs={jobs}
              mastered={skills.mastered}
              onStageChange={handleStageChange}
              onStatusChange={handleStatusChange}
              onDelete={handleDeleteJob}
              onOpenJob={handleOpenJob}
            />
          )}
          {tab === 'skills' && (
            <SkillsPage
              jobs={jobs}
              skills={skills}
              onToggle={handleToggleSkill}
              onOpenGap={() => setTab('gap')}
              onOpenJob={handleOpenJob}
            />
          )}
          {tab === 'gap' && (
            <GapPage
              jobs={jobs}
              mastered={skills.mastered}
              onOpenSkills={() => setTab('skills')}
              onOpenJob={handleOpenJob}
            />
          )}
        </div>
      </main>

      <footer className="border-t border-indigo-100/60 py-4 text-center text-xs text-slate-400">
        所有数据仅保存在本机浏览器，不会上传
      </footer>

      {jdOpen && <JdInputModal jobs={jobs} onClose={() => setJdOpen(false)} onAdd={handleAddJob} />}
      {detailJob && (
        <JobDetailModal
          job={detailJob}
          match={computeJobMatch(detailJob, skills.mastered) ?? undefined}
          masteredCount={skills.mastered.length}
          onClose={() => setDetailJobId(null)}
        />
      )}
    </div>
  )
}