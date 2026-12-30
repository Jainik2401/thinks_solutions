import Image from 'next/image';
import logo from '@/public/logo.png';
import Engine from '@/components/Engine';
import Effects from '@/components/Effects';
import Nav from '@/components/Nav';
import IdeaEngine from '@/components/IdeaEngine';
import ContactForm from '@/components/ContactForm';
import SparkButton from '@/components/SparkButton';
import {
  company, stages, services, about, itServices, process, technologies, sectors, engagement, faqs, roles,
} from '@/lib/content';

function Cards({ items }) {
  return (
    <div className="cards">
      {items.map((item) => (
        <article key={item.title} className="panel card reveal">
          <span>{item.tag}</span>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
        </article>
      ))}
    </div>
  );
}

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

        <section id="about" data-shape="sense" data-x="0.77">
          <div className="col wide">
            <p className="eyebrow reveal">About us</p>
            <h2 className="reveal">Technology with <em>thought</em> behind it</h2>
            <p className="lead reveal">{about.text}</p>
            <div className="stack">
              {about.points.map(([title, text]) => (
                <div key={title} className="panel point reveal"><h3>{title}</h3><p>{text}</p></div>
              ))}
            </div>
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
            <h3 className="group reveal">AI solutions</h3>
            <Cards items={services} />
            <h3 className="group reveal">IT services</h3>
            <Cards items={itServices} />
          </div>
        </section>

        <section id="process" data-shape="agents" data-x="0.25">
          <div className="col end">
            <p className="eyebrow reveal">Our process</p>
            <h2 className="reveal">From first call to <em>launch</em></h2>
            <ol className="timeline">
              {process.map(([title, text]) => (
                <li key={title} className="panel reveal"><h3>{title}</h3><p>{text}</p></li>
              ))}
            </ol>
          </div>
        </section>

        <section id="technologies" data-shape="network" data-x="0.5" data-alpha="0.12">
          <div className="full">
            <p className="eyebrow reveal">Technologies</p>
            <h2 className="reveal">Tools we <em>use</em></h2>
            <div className="cards">
              {Object.entries(technologies).map(([group, items]) => (
                <article key={group} className="panel card reveal">
                  <h3>{group}</h3>
                  <ul className="tags">{items.map((t) => <li key={t}>{t}</li>)}</ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="industries" data-shape="sense" data-x="0.77">
          <div className="col wide">
            <p className="eyebrow reveal">Industries</p>
            <h2 className="reveal">Built for <em>your</em> field</h2>
            <div className="pairs">
              {sectors.map(([title, text]) => (
                <div key={title} className="panel point reveal"><h3>{title}</h3><p>{text}</p></div>
              ))}
            </div>
          </div>
        </section>

        <section id="engagement" data-shape="brain" data-x="0.5" data-alpha="0.1">
          <div className="full">
            <p className="eyebrow reveal">Working together</p>
            <h2 className="reveal">Choose how we <em>work</em></h2>
            <Cards items={engagement} />
            <div className="panel careers reveal">
              <div>
                <h3>Careers at {company.name}</h3>
                <p>Like solving problems? Send us your work. We are glad to hear from:</p>
                <ul className="tags">{roles.map((r) => <li key={r}>{r}</li>)}</ul>
              </div>
              <a className="btn" href={`mailto:${company.email}?subject=Career%20enquiry`}>Send your CV</a>
            </div>
          </div>
        </section>

        <section id="faq" data-shape="network" data-x="0.77">
          <div className="col wide">
            <p className="eyebrow reveal">FAQ</p>
            <h2 className="reveal">Questions, <em>answered</em></h2>
            <div className="stack">
              {faqs.map(([q, answer]) => (
                <details key={q} className="panel reveal"><summary>{q}</summary><p>{answer}</p></details>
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
        <div className="columns">
          <div>
            <Image src={logo} alt="Thinks Solutions" sizes="180px" />
            <p>Software, cloud and AI, built around your idea.</p>
          </div>
          <nav aria-label="Company">
            <h3>Company</h3>
            <a href="#about">About</a>
            <a href="#process">Process</a>
            <a href="#engagement">Careers</a>
            <a href="#faq">FAQ</a>
          </nav>
          <nav aria-label="Services">
            <h3>Services</h3>
            {itServices.slice(0, 5).map((item) => <a key={item.title} href="#services">{item.title}</a>)}
          </nav>
          <div>
            <h3>Contact</h3>
            <a href={`mailto:${company.email}`}>{company.email}</a>
          </div>
        </div>
        <p className="copyright">© {new Date().getFullYear()} {company.name}</p>
      </footer>
    </>
  );
}
