import { useState } from 'react'
import { unreachableText } from '@/components/shared/unreachableText'
import { isUnreachable } from '@/data/connection'
import { exportHouse } from '@/data/houseExport'
import { toCalendarDay } from '@/lib/calendarDay'

type Exported = { fileName: string } | { problem: string }

function download(fileName: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  // Revoked at once, a browser may drop the download before it starts
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

async function tryExport(): Promise<Exported> {
  const now = new Date()
  try {
    const house = await exportHouse(now)
    const fileName = `haeusle-${toCalendarDay(now)}.json`
    download(fileName, JSON.stringify(house, null, 2))
    return { fileName }
  } catch (error) {
    return {
      problem: isUnreachable(error)
        ? unreachableText
        : 'Export fehlgeschlagen. Bitte noch einmal versuchen.',
    }
  }
}

export function useHouseExport() {
  const [exported, setExported] = useState<Exported | 'running' | null>(null)

  async function start() {
    if (exported === 'running') return
    setExported('running')
    setExported(await tryExport())
  }

  const done = exported === 'running' ? null : exported
  return {
    fileName: done !== null && 'fileName' in done ? done.fileName : null,
    problem: done !== null && 'problem' in done ? done.problem : null,
    start,
  }
}
