import Image from 'next/image';
import logo from '@/public/logo.png';
import Nav from '@/components/Nav';
import BulbStory from '@/components/BulbStory';
import Chip from '@/components/Chip';
import Art from '@/components/Art';
import Effects from '@/components/Effects';
import ContactForm from '@/components/ContactForm';
import { company, statement, services } from '@/lib/content';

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

        <section className="bento" id="services">
          <h2 className="reveal">Everything you need.<br /><span>One thoughtful team.</span></h2>
          <div className="grid">
            {services.map((s) => (
              <article key={s.title} className={`tile reveal ${s.size || ''} ${s.tone || ''}`}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                {/* The image is drawn in the browser by <Art />. */}
                <img data-art={s.art} alt="" width="720" height="720" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" />
              </article>
            ))}
          </div>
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
