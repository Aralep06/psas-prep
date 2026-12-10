import { Database, GraduationCap, Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Dashboard } from './components/Dashboard'
import { DataTools } from './components/DataTools'
import { SubjectPage } from './components/SubjectPage'
import { getSubject } from './data'
import { useTheme } from './hooks/useTheme'

const readHash = () => {
  const m = window.location.hash.match(/^#\/mapel\/([\w-]+)/)
  return m ? m[1] : null
}

export default function App() {
  const { theme, toggle } = useTheme()
  const [subjectId, setSubjectId] = useState<string | null>(readHash)
  const [tools, setTools] = useState(false)

  useEffect(() => {
    const onHash = () => setSubjectId(readHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const open = (id: string | null) => {
    setSubjectId(id)
    try { history.replaceState(null, '', id ? `#/mapel/${id}` : '#/') } catch { /* sandbox */ }
    window.scrollTo({ top: 0 })
  }

  const subject = subjectId ? getSubject(subjectId) : undefined

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
          <button onClick={() => open(null)} className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white"><GraduationCap className="h-5 w-5" /></span>
            <span className="text-left leading-tight"><b className="block">PSAS Prep</b><span className="text-xs text-slate-500">Kelas 12 SMA/MA</span></span>
          </button>
          <div className="flex-1" />
          <button className="btn-ghost !px-3" onClick={() => setTools(true)} title="Export / Import"><Database className="h-4 w-4" /><span className="hidden sm:inline">Export / Import</span></button>
          <button className="btn-ghost !px-3" onClick={toggle} title="Ganti tema">{theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">
        {subject ? <SubjectPage key={subject.id} subject={subject} onBack={() => open(null)} /> : <Dashboard onOpen={open} />}
      </main>
      <div id="quiz-toast" className="fixed bottom-4 left-1/2 z-50 hidden -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-lg dark:bg-white dark:text-slate-900" />
      {tools && <DataTools onClose={() => setTools(false)} />}
    </div>
  )
}
