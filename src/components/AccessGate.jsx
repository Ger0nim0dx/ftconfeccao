import { useEffect, useState } from 'react'

const ACCESS_STORAGE_KEY = 'ftconfeccao_access'
const ATTEMPTS_STORAGE_KEY = 'ftconfeccao_access_attempts'
const LOCK_STORAGE_KEY = 'ftconfeccao_access_lock'

const SESSION_DURATION = 30 * 24 * 60 * 60 * 1000
const LOCK_DURATION = 5 * 60 * 1000
const MAX_ATTEMPTS = 5

function getRemainingLockTime() {
  const lockedUntil = Number(localStorage.getItem(LOCK_STORAGE_KEY) || 0)
  return Math.max(0, lockedUntil - Date.now())
}

function formatRemainingTime(milliseconds) {
  const totalSeconds = Math.ceil(milliseconds / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export default function AccessGate({ children }) {
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [isChecking, setIsChecking] = useState(true)
  const [accessCode, setAccessCode] = useState('')
  const [error, setError] = useState('')
  const [remainingLockTime, setRemainingLockTime] = useState(
    getRemainingLockTime()
  )

  const configuredAccessCode = import.meta.env.VITE_ACCESS_CODE

  useEffect(() => {
    const savedAccess = localStorage.getItem(ACCESS_STORAGE_KEY)

    if (savedAccess) {
      try {
        const accessData = JSON.parse(savedAccess)

        if (
          accessData?.authorized === true &&
          Number(accessData?.expiresAt) > Date.now()
        ) {
          setIsAuthorized(true)
        } else {
          localStorage.removeItem(ACCESS_STORAGE_KEY)
        }
      } catch {
        localStorage.removeItem(ACCESS_STORAGE_KEY)
      }
    }

    setIsChecking(false)
  }, [])

  useEffect(() => {
    if (remainingLockTime <= 0) {
      return undefined
    }

    const timer = window.setInterval(() => {
      const updatedRemainingTime = getRemainingLockTime()

      setRemainingLockTime(updatedRemainingTime)

      if (updatedRemainingTime <= 0) {
        localStorage.removeItem(LOCK_STORAGE_KEY)
        localStorage.removeItem(ATTEMPTS_STORAGE_KEY)
        setError('')
      }
    }, 1000)

    return () => window.clearInterval(timer)
  }, [remainingLockTime])

  function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const currentLockTime = getRemainingLockTime()

    if (currentLockTime > 0) {
      setRemainingLockTime(currentLockTime)
      return
    }

    if (!configuredAccessCode) {
      setError(
        'O código de acesso ainda não está configurado. Contacte o responsável pela aplicação.'
      )
      return
    }

    if (accessCode.trim() === configuredAccessCode.trim()) {
      const expiresAt = Date.now() + SESSION_DURATION

      localStorage.setItem(
        ACCESS_STORAGE_KEY,
        JSON.stringify({
          authorized: true,
          expiresAt,
        })
      )

      localStorage.removeItem(ATTEMPTS_STORAGE_KEY)
      localStorage.removeItem(LOCK_STORAGE_KEY)

      setIsAuthorized(true)
      setAccessCode('')
      return
    }

    const currentAttempts =
      Number(localStorage.getItem(ATTEMPTS_STORAGE_KEY) || 0) + 1

    if (currentAttempts >= MAX_ATTEMPTS) {
      const lockedUntil = Date.now() + LOCK_DURATION

      localStorage.setItem(LOCK_STORAGE_KEY, String(lockedUntil))
      localStorage.removeItem(ATTEMPTS_STORAGE_KEY)

      setRemainingLockTime(LOCK_DURATION)
      setAccessCode('')
      setError('')
      return
    }

    localStorage.setItem(ATTEMPTS_STORAGE_KEY, String(currentAttempts))

    const remainingAttempts = MAX_ATTEMPTS - currentAttempts

    setError(
      `Código incorreto. Restam ${remainingAttempts} ${
        remainingAttempts === 1 ? 'tentativa' : 'tentativas'
      }.`
    )

    setAccessCode('')
  }

  if (isChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-emerald-600" />
          <p className="text-sm text-slate-600">A iniciar o FTConfeção…</p>
        </div>
      </div>
    )
  }

  if (isAuthorized) {
    return children
  }

  const isLocked = remainingLockTime > 0

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-xl">
        <div className="bg-emerald-700 px-8 py-10 text-center text-white">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-3xl">
            🍽️
          </div>

          <h1 className="text-3xl font-bold tracking-tight">FTConfeção</h1>

          <p className="mt-2 text-sm text-emerald-100">
            Gestão de fichas técnicas de confeção
          </p>
        </div>

        <div className="px-8 py-8">
          <div className="mb-6 text-center">
            <h2 className="text-xl font-semibold text-slate-800">
              Acesso à aplicação
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Introduza o código fornecido pela instituição.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <label
              htmlFor="access-code"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Código de acesso
            </label>

            <input
              id="access-code"
              type="password"
              value={accessCode}
              onChange={(event) => setAccessCode(event.target.value)}
              disabled={isLocked}
              autoComplete="current-password"
              autoFocus
              placeholder="Introduza o código"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-100"
            />

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {isLocked && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
              >
                Foram efetuadas várias tentativas incorretas. Tente novamente
                dentro de{' '}
                <strong>{formatRemainingTime(remainingLockTime)}</strong>.
              </div>
            )}

            <button
              type="submit"
              disabled={isLocked || !accessCode.trim()}
              className="mt-6 w-full rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white transition hover:bg-emerald-800 focus:outline-none focus:ring-4 focus:ring-emerald-200 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isLocked ? 'Acesso temporariamente bloqueado' : 'Entrar'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs leading-relaxed text-slate-400">
            Depois de entrar, o acesso ficará guardado neste dispositivo durante
            30 dias.
          </p>
        </div>
      </div>
    </div>
  )
}