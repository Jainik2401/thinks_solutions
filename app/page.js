import Image from 'next/image';
import logo from '@/public/logo.png';
import Engine from '@/components/Engine';
import Effects from '@/components/Effects';
import Nav from '@/components/Nav';
import IdeaEngine from '@/components/IdeaEngine';
import ContactForm from '@/components/ContactForm';
import SparkButton from '@/components/SparkButton';
import { company, stages, services } from '@/lib/content';

export default function Home() {
  return (
    <>
      <Engine />
      <Effects />
      <Nav />

      <main>
        <section id="home" data-shape="bulb" data-x="0.73">
          <div className="col">
            <p className="eyebrow rise">AI studio · Software · Automation</p>
            <h1 className="rise">Every smart product starts with a <em>spark.</em></h1>
            <p className="lead rise">We turn your idea into AI that senses, thinks and acts for your business.</p>
            <div className="actions rise">
              <a className="btn primary magnetic" href="#lab">Try the Idea Engine</a>
              <SparkButton />
            </div>
            <p className="hint rise">Click the bulb to fire it. Drag to turn it.</p>
          </div>
        </section>

        <div id="think">
          {stages.map((s, i) => (
            <section key={s.label} className="stage-block" data-shape={s.shape} data-x={i % 2 ? '0.27' : '0.73'}>
              <div className={i % 2 ? 'col end' : 'col'}>
                <p className="number reveal" aria-hidden="true">0{i + 1}</p>
                <p className="eyebrow reveal">How AI thinks · {s.label}</p>
                <h2 className="reveal">{s.title}</h2>
                <p className="lead reveal">{s.text}</p>
              </div>
            </section>
          ))}
        </div>

        <section id="lab" data-shape="network" data-x="0.75">
          <div className="col wide">
            <p className="eyebrow reveal">Idea engine</p>
            <h2 className="reveal">What could AI do for <em>you?</em></h2>
            <IdeaEngine />
          </div>
        </section>

        <section id="services" data-shape="brain" data-x="0.5" data-alpha="0.1">
          <div className="full">
            <p className="eyebrow reveal">Services</p>
            <h2 className="reveal">Ideas we <em>build</em></h2>
            <div className="cards">
              {services.map((s) => (
                <article key={s.title} className="panel card reveal">
                  <span>{s.tag}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" data-shape="bulb" data-x="0.73">
          <div className="col">
            <p className="eyebrow reveal">Contact</p>
            <h2 className="reveal">Got a spark? <em>Tell us.</em></h2>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer>
        <Image src={logo} alt="Thinks Solutions" sizes="180px" />
        <a href={`mailto:${company.email}`}>{company.email}</a>
        <span>© {new Date().getFullYear()} {company.name}</span>
      </footer>
    </>
  );
}
