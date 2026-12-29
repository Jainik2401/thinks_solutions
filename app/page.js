import Image from 'next/image';
import logo from '@/public/logo.png';
import Nav from '@/components/Nav';
import BulbStory from '@/components/BulbStory';
import Chip from '@/components/Chip';
import Devices from '@/components/Devices';
import Art from '@/components/Art';
import Effects from '@/components/Effects';
import ContactForm from '@/components/ContactForm';
import { company, statement, services, steps } from '@/lib/content';

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <BulbStory />

        <section className="statement" id="about">
          <p aria-label={statement}>
            {statement.split(' ').map((w, i) => <span key={i} aria-hidden="true">{w} </span>)}
          </p>
        </section>

        <Chip />
        <Devices />

        <section className="bento" id="services">
          <h2 className="reveal">Everything you need.<br /><span>One thoughtful team.</span></h2>
          <div className="grid">
            {services.map((s) => (
              <article key={s.title} className={`tile reveal ${s.size || ''} ${s.tone || ''}`}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                {/* Animated in the browser by <Art />. */}
                <canvas data-art={s.art} width="560" height="560" aria-hidden="true" />
              </article>
            ))}
          </div>
        </section>

        <section className="steps" aria-labelledby="steps-title">
          <h2 className="reveal" id="steps-title">How we work.</h2>
          <ol>
            {steps.map((s, i) => (
              <li key={s.title} className={`reveal ${s.tone}`}>
                <b aria-hidden="true">{i + 1}</b>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="contact" id="contact">
          <Image className="reveal big-logo" src={logo} alt="Thinks Solutions" sizes="360px" />
          <h2 className="reveal">Let&apos;s think together.</h2>
          <ContactForm />
        </section>
      </main>

      <footer>
        <span>Copyright © {new Date().getFullYear()} {company.name}</span>
        <a href={`mailto:${company.email}`}>{company.email}</a>
      </footer>
      <Art />
      <Effects />
    </>
  );
}
