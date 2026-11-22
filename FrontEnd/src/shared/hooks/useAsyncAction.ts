import { useCallback, useRef, useState } from "react"

type AsyncAction<TArgs extends unknown[]> = (
  ...args: TArgs
) => void | Promise<void>

export function useAsyncAction<TArgs extends unknown[]>(
  action: AsyncAction<TArgs>,
) {
  const [busy, setBusy] = useState(false)
  const running = useRef(false)
  const actionRef = useRef(action)
  actionRef.current = action

  const run = useCallback(async (...args: TArgs) => {
    if (running.current) return false
    running.current = true
    setBusy(true)
    try {
      await actionRef.current(...args)
      return true
    } finally {
      running.current = false
      setBusy(false)
    }
  }, [])

  return { busy, run }
}
