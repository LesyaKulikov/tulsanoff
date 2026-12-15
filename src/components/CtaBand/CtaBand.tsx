import { motion } from 'framer-motion'
import { useIntl } from 'react-intl'
import { useLocation } from 'react-router-dom'
import { Message } from '../../i18n/Message'
import { resolveMessage } from '../../i18n/messages'
import { BRANCHES, mapsUrl } from '../../contacts'
import { ROUTES } from '../../routes'
import { reveal, fadeIn } from '../../animation/variants'
import styles from './CtaBand.module.css'

/** The embed shows the first studio branch; the link below opens the same one. */
const MAP_BRANCH = BRANCHES[0]

export function CtaBand() {
  const intl = useIntl()
  const location = useLocation()
  const isContacts = location.pathname === ROUTES.contacts
  // Use the active locale so the iframe has a descriptive accessible name in
  // both LTR and RTL views.
  const mapTitle = resolveMessage('cta.mapTitle', intl.locale) ?? 'TULSANOFF on Google Maps'
  const mapLang = intl.locale === 'he-IL' ? 'he' : intl.locale === 'en-US' ? 'en' : 'ru'

  // Opacity only: this section wraps a full-viewport map iframe, and
  // animating transform on it is a scroll-jank hotspot.
  return (
    <motion.section
      className={`${styles.cta} ${isContacts ? styles.ctaContacts : ''}`}
      data-test-id="cta-band"
      {...reveal(fadeIn(0, 0.6))}
    >
      {/* Escape hatch before the iframe: maps captures arrow-key scrolling, so
          keyboard users need a way out that does not go through it. */}
      <a
        className={styles.mapSkip}
        href={mapsUrl(MAP_BRANCH)}
        target="_blank"
        rel="noopener noreferrer"
        data-test-id="cta-band-map-skip"
      >
        <Message id="contacts.mapCta" />
      </a>

      <iframe
        className={styles.map}
        title={mapTitle}
        src={`https://www.google.com/maps?q=${MAP_BRANCH.mapQuery}&output=embed&hl=${mapLang}`}
        loading="lazy"
        referrerPolicy="no-referrer"
        data-test-id="cta-band-map"
      />
    </motion.section>
  )
}
