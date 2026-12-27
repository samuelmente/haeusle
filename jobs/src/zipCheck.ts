import { spawn } from 'node:child_process'

export type ZipCheck = 'ok' | 'failed'

const UNZIP_TEST = ['unzip', '-tqq'] as const
// Ends before the next quarter hour starts its scan
const TIMEOUT_MS = 10 * 60_000

type Options = { command?: readonly [string, ...string[]]; timeoutMs?: number }

export async function checkZip(
  file: string,
  { command: [command, ...args] = UNZIP_TEST, timeoutMs = TIMEOUT_MS }: Options = {},
): Promise<ZipCheck> {
  const code = await new Promise<number | null>((resolve, reject) => {
    const child = spawn(command, [...args, file], {
      stdio: 'ignore',
      timeout: timeoutMs,
      killSignal: 'SIGKILL',
    })
    child.once('error', reject)
    child.once('exit', resolve)
  })
  return code === 0 ? 'ok' : 'failed'
}
