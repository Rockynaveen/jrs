'use client'

import { useState, useEffect } from 'react'

/**
 * Defers non-critical below-the-fold work briefly so above-the-fold
 * hero/navigation requests get priority on initial page load.
 */
export function useDeferredActivation(delayMs = 450): boolean {
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    let idleId: number | undefined

    const timerId = window.setTimeout(() => {
      if (!cancelled) setIsReady(true)
    }, delayMs)

    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      idleId = (window as Window & {
        requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number
      }).requestIdleCallback(
        () => {
          if (!cancelled) setIsReady(true)
        },
        { timeout: delayMs }
      )
    }

    return () => {
      cancelled = true
      window.clearTimeout(timerId)
      if (
        idleId !== undefined &&
        typeof window !== 'undefined' &&
        'cancelIdleCallback' in window
      ) {
        ;(window as Window & { cancelIdleCallback: (id: number) => void }).cancelIdleCallback(
          idleId
        )
      }
    }
  }, [delayMs])

  return isReady
}
