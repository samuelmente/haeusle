import { useEffect, useState } from 'react'
import { unreachableText } from '@/components/shared/unreachableText'
import { isUnreachable } from '@/data/connection'

async function problemOf(failed: string, step: () => Promise<unknown>): Promise<string | null> {
  try {
    await step()
    return null
  } catch (error) {
    return isUnreachable(error) ? unreachableText : failed
  }
}

export function useReadAgain<Data>(read: () => Promise<Data>, readFailed: string) {
  const [data, setData] = useState<Data | null>(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  useEffect(() => {
    void problemOf(readFailed, async () => setData(await read())).then((found) => {
      if (found !== null) setProblem(found)
    })
  }, [read, readFailed])

  async function run(failed: string, change: () => Promise<unknown>) {
    setBusy(true)
    setProblem(null)
    const found =
      (await problemOf(failed, change)) ??
      (await problemOf(readFailed, async () => setData(await read())))
    setBusy(false)
    setProblem(found)
  }

  return { data, busy, problem, run }
}
