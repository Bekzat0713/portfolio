import { ArrowUp, ArrowUpRight, Download } from 'lucide-react'
import { Trace } from '../layout/Trace'
import { Brand } from '../layout/Nav'
import { fullName, profile } from '@/content/profile'
import { contact } from '@/content/socials'
import { asset } from '@/lib/assets'
import { CopyEmail } from './CopyEmail'
import { Connect } from './Connect'

const socials = [
  ['LinkedIn', contact.linkedin],
  ['GitHub', contact.github],
  ['Instagram', contact.instagram],
].filter(([, url]) => url)
function Socials() {
  return socials.map(([title, url]) => (
    <a href={url} key={title}>
      {title}
      <ArrowUpRight size={17} />
    </a>
  ))
}
export function Footer() {
  const href = contact.email ? 'mailto:' + contact.email : socials[0]?.[1]
  return (
    <>
      <section className="contact" id="contact">
        <Trace />
        <div className="shell section">
          <div className="between">
            <h2 className="display">
              Let’s build
              <br />
              something<b>.</b>
            </h2>
            {href ? (
              <a href={href} aria-label="Get in touch" className="contact-arrow">
                <ArrowUpRight />
              </a>
            ) : null}
          </div>
          <p className="lead">
            Met me at an event? Turn our conversation into a poster you can take home.
          </p>
          <Connect print />
          <div className="actions">
            {contact.email && (
              <>
                <a href={href}>{contact.email}</a>
                <CopyEmail email={contact.email} />
              </>
            )}
            <Socials />
            {asset(contact.cv) && (
              <a href={contact.cv} download>
                Download CV <Download size={18} />
              </a>
            )}
          </div>
        </div>
      </section>
      <footer>
        <div className="shell between">
          <Brand />
          <span>
            © {new Date().getFullYear()} {fullName}
          </span>
          <span>{profile.location}</span>
          <Socials />
          <a href="#top">
            Back to top <ArrowUp size={17} />
          </a>
        </div>
      </footer>
    </>
  )
}
