import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Message } from '../../i18n/Message'
import { useIntl } from 'react-intl'
import { reveal, fadeUp } from '../../animation/variants'
import styles from './Approach.module.css'

const STEPS = ['0', '1', '2'] as const

export function Approach() {
  const intl = useIntl()
  const reduce = useReducedMotion()
  const [active, setActive] = useState(0)
  const [touchStart, setTouchStart] = useState<number | null>(null)
  const [rotationPaused, setRotationPaused] = useState(false)

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const startedAtRef = useRef(0)
  const elapsedRef = useRef(0)
  const lastActiveRef = useRef(active)

  useEffect(() => {
    if (lastActiveRef.current !== active) {
      lastActiveRef.current = active
      elapsedRef.current = 0
      startedAtRef.current = 0
    }

    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }

    if (reduce || rotationPaused) {
      if (startedAtRef.current) {
        elapsedRef.current += Date.now() - startedAtRef.current
        startedAtRef.current = 0
      }
      return
    }

    startedAtRef.current = Date.now()
    timerRef.current = setTimeout(() => {
      elapsedRef.current = 0
      startedAtRef.current = 0
      setActive((a) => (a + 1) % STEPS.length)
    }, Math.max(0, 5000 - elapsedRef.current))

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }
  }, [active, rotationPaused, reduce])

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.target instanceof HTMLElement && e.target.closest(`.${styles.rotationControl}`)) return
    setRotationPaused(true)
    setTouchStart(e.touches[0].clientX)
  }
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return
    const diff = e.changedTouches[0].clientX - touchStart
    if (Math.abs(diff) > 50) {
      if (diff < 0) setActive((a) => (a + 1) % STEPS.length)
      else setActive((a) => (a - 1 + STEPS.length) % STEPS.length)
    }
    setTouchStart(null)
  }

  return (
    <section
      className={styles.approach}
      data-test-id="approach"
      role="region"
      aria-roledescription={intl.formatMessage({ id: 'a11y.carousel' })}
      aria-label={intl.formatMessage({ id: 'a11y.approachCarousel' })}
    >
      <div
        className={styles.carousel}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        aria-live={rotationPaused || reduce ? 'polite' : 'off'}
        onFocus={(event) => {
          if (
            event.target instanceof HTMLElement &&
            event.target.matches(':focus-visible') &&
            !event.target.closest(`.${styles.rotationControl}`) &&
            (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget))
          ) {
            setRotationPaused(true)
          }
        }}
      >
        <AnimatePresence mode="wait">
          <motion.article
            key={active}
            className={styles.card}
            data-test-id={`approach-step-${STEPS[active]}`}
            role="group"
            aria-roledescription={intl.formatMessage({ id: 'a11y.carouselSlideRole' })}
            aria-label={intl.formatMessage(
              { id: 'a11y.carouselPosition' },
              { current: active + 1, total: STEPS.length },
            )}
            onMouseEnter={() => setRotationPaused(true)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <span className={styles.num}>
              <Message id={`approach.${STEPS[active]}.num`} />
            </span>
            <h2 className={styles.title}>
              <Message id={`approach.${STEPS[active]}.title`} />
            </h2>
            <p className={styles.body}>
              <Message id={`approach.${STEPS[active]}.body`} />
            </p>
          </motion.article>
        </AnimatePresence>
        <div className={styles.dots}>
          <div className={styles.dotGroup}>
            {STEPS.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`${styles.dot} ${i === active ? styles.dotActive : ''} ${i === active && rotationPaused ? styles.dotPaused : ''}`}
                style={{ width: i === active ? 28 : 8 }}
                onClick={() => {
                  setRotationPaused(true)
                  setActive(i)
                }}
                aria-label={intl.formatMessage({ id: 'a11y.carouselSlide' }, { slide: i + 1 })}
                aria-current={i === active ? 'true' : undefined}
              />
            ))}
          </div>
          {!reduce && (
            <button
              type="button"
              className={styles.rotationControl}
              onClick={() => setRotationPaused((paused) => !paused)}
              aria-label={intl.formatMessage({
                id: rotationPaused ? 'a11y.resumeCarousel' : 'a11y.pauseCarousel',
              })}
            >
              {rotationPaused ? (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M4 2.5v11l9-5.5L4 2.5Z" fill="currentColor" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <rect x="3" y="2" width="3.5" height="12" rx="1" fill="currentColor" />
                  <rect x="9.5" y="2" width="3.5" height="12" rx="1" fill="currentColor" />
                </svg>
              )}
            </button>
          )}
        </div>
      </div>
      <div className={styles.gridDesktop}>
        {STEPS.map((n, i) => (
          <motion.article
            key={n}
            className={styles.card}
            data-test-id={`approach-step-${n}`}
            {...reveal(fadeUp(0.1 + i * 0.1, { duration: 0.85, distance: 40 }))}
          >
            <span className={styles.num}>
              <Message id={`approach.${n}.num`} />
            </span>
            <h2 className={styles.title}>
              <Message id={`approach.${n}.title`} />
            </h2>
            <p className={styles.body}>
              <Message id={`approach.${n}.body`} />
            </p>
          </motion.article>
        ))}
      </div>
    </section>
  )
}
