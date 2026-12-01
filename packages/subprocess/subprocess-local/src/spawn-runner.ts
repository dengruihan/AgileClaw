/** One-shot Linux exec bootstrap for the private native runner. */

import { closeSync } from 'node:fs'
import { loadLinuxExecve } from './linux-execve.ts'
import {
  consumeLinuxLaunchRequest,
  linuxLaunchFilesFromLocator,
  serializeRunnerError,
  writeLinuxStartupError,
} from './runner-protocol.ts'
import type {
  LinuxLaunchRequest,
  SerializedRunnerError,
} from './runner-protocol.ts'
import {
  parseRunnerTargetArgv,
  SUBPROCESS_RUNNER_ENV,
} from './runner-launch.ts'

type RunnerHost = Pick<NodeJS.Process, 'env' | 'exitCode' | 'cwd' | 'chdir' | 'on' | 'off' | 'once' | 'disconnect'>

/** Injectable operations used by the protocol-owner tests. */
export interface SpawnRunnerInternals {
  execve: ReturnType<typeof loadLinuxExecve>
  closeFileDescriptor(fileDescriptor: number): void
}

const defaultInternals: SpawnRunnerInternals = {
  /* v8 ignore next -- source/built/packaged subprocess smoke executes this only in a replaceable child process. */
  execve: (...args) => loadLinuxExecve()(...args),
  closeFileDescriptor: closeSync,
}

function nodeSpawnError(
  syscall: string,
  code: string,
  path?: string,
): SerializedRunnerError {
  const message = `${syscall} ${code}`
  return {
    name: 'Error',
    message,
    code,
    syscall,
    ...path === undefined ? {} : { path },
  }
}

function asSpawnError(
  error: unknown,
  program: string,
): SerializedRunnerError {
  const serialized = serializeRunnerError(error)
  return serialized.code === undefined
    ? serialized
    : nodeSpawnError(`spawn ${program}`, serialized.code, program)
}

function linuxPathNotFoundError(program: string): NodeJS.ErrnoException {
  return Object.assign(new Error(`spawn ${program} ENOENT`), {
    code: 'ENOENT',
    errno: -2,
    syscall: `spawn ${program}`,
    path: program,
    spawnargs: [] as string[],
  })
}

function execLinuxFile(
  file: string,
  argv: string[],
  request: LinuxLaunchRequest,
  internals: SpawnRunnerInternals,
): never {
  try {
    return internals.execve(file, argv, request.env, request.control, request.pipeFds)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOEXEC') throw error
    return internals.execve('/bin/sh', ['/bin/sh', file, ...argv.slice(1)], request.env, request.control, request.pipeFds)
  }
}

function execLinuxTarget(
  request: LinuxLaunchRequest,
  argv: string[],
  internals: SpawnRunnerInternals,
): never {
  const program = argv[0] as string
  if (program.includes('/')) return execLinuxFile(program, argv, request, internals)
  const path = request.env.PATH ?? '/usr/bin:/bin'
  let permissionFailure: Error | undefined
  for (const directory of path.split(':')) {
    const root = directory.startsWith('/')
      ? directory
      : `${request.cwd}${request.cwd.endsWith('/') ? '' : '/'}${directory}`
    const candidate = `${root}${root.endsWith('/') ? '' : '/'}${program}`
    try {
      return execLinuxFile(candidate, argv, request, internals)
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code
      if (code === 'EACCES') {
        permissionFailure ??= error as Error
        continue
      }
      if (code === 'ENOENT' || code === 'ENOTDIR') continue
      throw error
    }
  }
  throw permissionFailure ?? linuxPathNotFoundError(program)
}

function runLinux(
  locator: string,
  argv: string[],
  host: RunnerHost,
  internals: SpawnRunnerInternals,
): void {
  const files = linuxLaunchFilesFromLocator(locator)
  let request: ReturnType<typeof consumeLinuxLaunchRequest>
  try {
    request = consumeLinuxLaunchRequest(files.requestPath)
  } catch (error) {
    writeLinuxStartupError(files, { type: 'error', error: serializeRunnerError(error) })
    host.exitCode = 127
    return
  }
  try {
    host.chdir(request.cwd)
    execLinuxTarget({ ...request, cwd: host.cwd() }, argv, internals)
  } catch (error) {
    writeLinuxStartupError(files, {
      type: 'error',
      error: asSpawnError(error, argv[0] as string),
    })
    host.exitCode = 127
  }
}

/**
 * Execute the Linux bootstrap named by the launch-request locator.
 * @param selection - Linux launch-request locator.
 * @param argv - private runner arguments beginning with the target delimiter.
 * @param host - process transport and lifecycle host.
 * @param internals - native and filesystem operations used by the runner.
 */
// oxlint-disable-next-line typescript/require-await -- Keep the async runner contract; the Linux bootstrap runs synchronously.
export async function runSpawnRunner(
  selection: string,
  argv: readonly string[],
  host: RunnerHost = process,
  internals: SpawnRunnerInternals = defaultInternals,
): Promise<void> {
  Reflect.deleteProperty(host.env, SUBPROCESS_RUNNER_ENV)
  const targetArgv = parseRunnerTargetArgv(argv)
  runLinux(selection, targetArgv, host, internals)
}

/**
 * Best-effort reporting for failures before the Linux runner established its owner.
 * @param selection - Linux launch-request locator, or no selection.
 * @param error - failure raised before normal runner settlement.
 * @param host - process transport and lifecycle host.
 */
// oxlint-disable-next-line typescript/require-await -- Keep the async runner contract; reporting writes synchronously.
export async function reportSpawnRunnerFailure(
  selection: string | undefined,
  error: unknown,
  host: RunnerHost = process,
): Promise<void> {
  if (selection !== undefined) {
    try {
      writeLinuxStartupError(linuxLaunchFilesFromLocator(selection), { type: 'error', error: serializeRunnerError(error) })
    } catch (_startupErrorUnwritable) {
      // The parent will report an unconsumed request or missing runner result.
    }
  }
  host.exitCode = 127
}
