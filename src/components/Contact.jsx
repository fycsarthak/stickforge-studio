import { useState } from 'react'
import {
  ArrowUpRight,
  Instagram,
  Mail,
  Phone,
  Youtube,
} from 'lucide-react'
import { site } from '../config/site'
import { services } from '../data/services'
import SectionTag from './SectionTag'

const SECTION =
  'border-t border-line bg-panel scroll-mt-20'

const WRAP =
  'mx-auto max-w-[1400px] px-5 md:px-10 ' +
  'py-24 md:py-36'

const GRID = 'grid md:grid-cols-12 gap-12 md:gap-16'

const HEAD = 'display text-4xl md:text-5xl leading-[0.95]'

const LIST = 'mt-10 border-t border-line'

const ROW =
  'group flex items-center justify-between py-4 ' +
  'text-fog hover:text-paper transition-colors'

const ROWLABEL =
  'flex items-center gap-3 font-mono text-[11px] ' +
  'tracking-[0.2em] uppercase'

const ROWVAL = 'flex items-center gap-2 text-sm'

const FORMCLS = 'md:col-span-6 md:col-start-7'

const FIELDS = 'grid sm:grid-cols-2 gap-x-8 gap-y-7'

const LABEL =
  'block font-mono text-[10px] tracking-[0.25em] ' +
  'text-fog mb-1'

const ERR = 'mt-1 font-mono text-[10px] text-signal'

const STATUS =
  'mt-5 font-mono text-[10px] tracking-[0.12em] ' +
  'leading-relaxed text-fog'

const MODELINE =
  'mt-3 font-mono text-[9px] tracking-[0.2em] ' +
  'text-fog/60'

const ARROWCLS =
  'opacity-0 group-hover:opacity-100 ' +
  'transition-opacity'

/* Contact info block — matches services copy size */
const INFOBLOCK = 'mt-10 border-t border-line pt-8'
const INFOTITLE =
  'font-mono text-[10px] tracking-[0.25em] text-fog mb-4'
const INFOLIST = 'space-y-3'
const INFOROW =
  'flex items-baseline justify-between gap-4 text-sm'
const INFONAME = 'text-paper'
const INFOVAL = 'font-mono text-[11px] text-fog text-right'

const initial = {
  name: '',
  email: '',
  type: services[0].name,
  message: '',
}

export default function Contact() {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')

  const wired = Boolean(site.formService && site.formKey)

  const set = (k) => (e) =>
    setValues((v) => ({ ...v, [k]: e.target.value }))

  const validate = () => {
    const e = {}
    if (!values.name.trim()) e.name = 'Required'
    const ok =
      /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email)
    if (!ok) e.email = 'A valid email is required'
    if (values.message.trim().length < 10) {
      e.message = 'Min. 10 characters — give us a hook'
    }
    return e
  }

  const sendToService = async (payload) => {
    if (site.formService === 'formspree') {
      const res = await fetch(
        'https://formspree.io/f/' + site.formKey,
        {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: JSON.stringify(payload),
        },
      )
      return res.ok
    }
    if (site.formService === 'web3forms') {
      const res = await fetch(
        'https://api.web3forms.com/submit',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: site.formKey,
            subject: payload._subject,
            from_name: payload.name,
            name: payload.name,
            email: payload.email,
            projectType: payload.projectType,
            message: payload.message,
          }),
        },
      )
      return res.ok
    }
    return false
  }

  const onSubmit = async (ev) => {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return

    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      projectType: values.type,
      message: values.message.trim(),
      _subject: 'New project — ' + values.type,
    }

    if (wired) {
      setStatus('sending')
      try {
        const ok = await sendToService(payload)
        setStatus(ok ? 'sent' : 'error')
        if (ok) setValues(initial)
      } catch {
        setStatus('error')
      }
      return
    }

    const subject = encodeURIComponent(payload._subject)
    const body = encodeURIComponent(
      'Name: ' + payload.name + '\n' +
      'Email: ' + payload.email + '\n' +
      'Project type: ' + payload.projectType + '\n\n' +
      payload.message + '\n',
    )
    window.location.href =
      'mailto:' + site.email +
      '?subject=' + subject + '&body=' + body
    setStatus('mailto')
  }

  const socials = [
    {
      label: 'Email',
      value: 'admin@stickforge-studio.com',
      href: 'mailto:admin@stickforge-studio.com',
      Icon: Mail,
    },
    {
      label: 'Instagram',
      value: 'PriyanshxVisuals',
      href: 'https://www.instagram.com/priyansh_xvisuals/',
      Icon: Instagram,
    },
    site.youtube && {
      label: 'YouTube',
      value: 'TBD — confirm channel',
      href: site.youtube,
      Icon: Youtube,
    },
  ].filter(Boolean)

  return (
    <section id="contact" className={SECTION}>
      <div className={WRAP}>
        <SectionTag
          index="06"
          title="CONTACT"
          meta="NEW PROJECTS WELCOME"
        />

        <div className={GRID}>
          <div className="md:col-span-5" data-reveal>
            <h2 className={HEAD}>
              Let's make something
              <br />
              <span className="text-outline">
                worth watching.
              </span>
            </h2>

            <ul className={LIST}>
              {socials.map((s) => (
                <li
                  key={s.label}
                  className="border-b border-line"
                >
                  <a
                    href={s.href}
                    target={
                      s.href.startsWith('http')
                        ? '_blank'
                        : undefined
                    }
                    rel="noreferrer"
                    className={ROW}
                  >
                    <span className={ROWLABEL}>
                      <s.Icon
                        size={14}
                        className="text-signal"
                      />
                      {s.label}
                    </span>
                    <span className={ROWVAL}>
                      {s.value}
                      <ArrowUpRight
                        size={13}
                        className={ARROWCLS}
                      />
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            {/* Team contact info */}
            <div className={INFOBLOCK}>
              <p className={INFOTITLE}>
                REACH THE TEAM DIRECTLY
              </p>
              <div className={INFOLIST}>
                <div className={INFOROW}>
                  <span className={INFONAME}>Ichigo</span>
                  <a
                    href="tel:+91700396719"
                    className={INFOVAL}
                  >
                    +91 700396719
                  </a>
                </div>
                <div className={INFOROW}>
                  <span className={INFONAME}>Priyansh</span>
                  <a
                    href="tel:+919327080549"
                    className={INFOVAL}
                  >
                    +91 9327080549
                  </a>
                </div>
                <div className={INFOROW}>
                  <span className={INFONAME}>Studio Email</span>
                  <a
                    href="mailto:admin@stickforge-studio.com"
                    className={INFOVAL}
                  >
                    admin@stickforge-studio.com
                  </a>
                </div>
              </div>
            </div>
          </div>

          <form
            className={FORMCLS}
            onSubmit={onSubmit}
            noValidate
            data-reveal
          >
            <div className={FIELDS}>
              <div>
                <label htmlFor="cf-name" className={LABEL}>
                  NAME *
                </label>
                <input
                  id="cf-name"
                  className="field"
                  value={values.name}
                  onChange={set('name')}
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && (
                  <p className={ERR}>{errors.name}</p>
                )}
              </div>
              <div>
                <label htmlFor="cf-email" className={LABEL}>
                  EMAIL *
                </label>
                <input
                  id="cf-email"
                  type="email"
                  className="field"
                  value={values.email}
                  onChange={set('email')}
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && (
                  <p className={ERR}>{errors.email}</p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="cf-type" className={LABEL}>
                  PROJECT TYPE
                </label>
                <select
                  id="cf-type"
                  className="field bg-panel"
                  value={values.type}
                  onChange={set('type')}
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                  <option value="Other / Multiple">
                    Other / Multiple
                  </option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="cf-msg" className={LABEL}>
                  MESSAGE *
                </label>
                <textarea
                  id="cf-msg"
                  rows={4}
                  className="field resize-none"
                  value={values.message}
                  onChange={set('message')}
                  aria-invalid={Boolean(errors.message)}
                  placeholder={
                    'Links, deadlines, references — ' +
                    'whatever you have.'
                  }
                />
                {errors.message && (
                  <p className={ERR}>{errors.message}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={status === 'sending'}
              className="btn-primary mt-8 disabled:opacity-50"
            >
              {status === 'sending'
                ? 'Sending…'
                : 'Send inquiry'}
            </button>

            <div
              role="status"
              aria-live="polite"
              className={STATUS}
            >
              {status === 'sent' && (
                <p className="text-signal">
                  RECEIVED. WE'LL GET BACK TO YOU SHORTLY.
                </p>
              )}
              {status === 'error' && (
                <p>
                  TRANSMISSION FAILED — EMAIL US DIRECTLY:{' '}
                  admin@stickforge-studio.com
                </p>
              )}
              {status === 'mailto' && (
                <p>
                  YOUR EMAIL APP OPENED WITH THE BRIEF
                  PRE-FILLED — PRESS SEND THERE.
                </p>
              )}
            </div>
            <p className={MODELINE}>
              DELIVERY MODE:{' '}
              {wired
                ? site.formService.toUpperCase()
                : 'MAILTO (ADD FORMSPREE / WEB3FORMS KEY IN ' +
                  'SRC/CONFIG/SITE.JS FOR IN-PAGE SEND)'}
            </p>
          </form>
        </div>
      </div>
    </section>
  )
}
