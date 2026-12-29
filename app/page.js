import Scene from '@/components/Scene';
import Effects from '@/components/Effects';
import Nav from '@/components/Nav';
import Services from '@/components/Services';
import ContactForm from '@/components/ContactForm';
import { company, steps, solutions, stack } from '@/lib/content';

export default function Home() {
  return (
    <>
      <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
      <Scene />
      <Effects />
      <Nav />

      <main>
        <section id="home" className="hero" data-shape="sphere" data-x="1">
          <div className="col">
            <p className="pill rise"><span /> Software studio · Web · Mobile · Cloud · AI</p>
            <h1>
              <span className="line"><span>We turn thinking</span></span>
              <span className="line"><span>into <em>living</em></span></span>
              <span className="line"><span><em>software.</em></span></span>
            </h1>
            <p className="lead rise">From the first sketch to the live product, we design and build digital experiences people enjoy using.</p>
            <div className="actions rise">
              <a className="btn primary magnetic" href="#contact">Start a project →</a>
              <a className="btn magnetic" href="#services">Explore services</a>
            </div>
          </div>
          <a className="scroll-cue" href="#services" aria-label="Scroll to services"><span /></a>
        </section>

        <div className="marquee" aria-label={`Technologies: ${stack.join(', ')}`}>
          <div aria-hidden="true">
            {[...stack, ...stack].map((s, i) => <span key={i}>{s}<b>✦</b></span>)}
          </div>
        </div>

        <section id="services" data-shape="cube" data-x="1.45">
          <div className="col wide">
            <p className="eyebrow reveal">What we do</p>
            <h2 className="reveal">Services that <em>move</em> you forward</h2>
            <Services />
          </div>
        </section>

        <section id="process" data-shape="helix" data-x="-1">
          <div className="col end">
            <p className="eyebrow reveal">How we work</p>
            <h2 className="reveal">From thought to <em>launch</em></h2>
            <ol className="timeline">
              {steps.map((s, i) => (
                <li key={s.title} className="reveal">
                  <span>{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="solutions" data-shape="wave" data-x="1">
          <div className="col">
            <p className="eyebrow reveal">Solutions</p>
            <h2 className="reveal">Built for <em>real</em> work</h2>
            <ul className="rows">
              {solutions.map((s) => (
                <li key={s.title} className="reveal">
                  <div><h3>{s.title}</h3><p>{s.text}</p></div>
                  <b aria-hidden="true">↗</b>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="about" data-shape="knot" data-x="-1">
          <div className="col end">
            <p className="eyebrow reveal">About us</p>
            <h2 className="reveal">We love <em>hard</em> problems</h2>
            <p className="lead reveal">{company.name} is built on a simple habit: understand the problem fully before writing code.</p>
            <div className="values">
              <div className="glass reveal"><h3>Plain language</h3><p>No jargon in plans or updates.</p></div>
              <div className="glass reveal"><h3>Visible progress</h3><p>You can try the work as it is built.</p></div>
              <div className="glass reveal"><h3>Yours to keep</h3><p>Clean code and documentation handed over.</p></div>
            </div>
          </div>
        </section>

        <section id="contact" data-shape="torus" data-x="1">
          <div className="col">
            <p className="eyebrow reveal">Contact</p>
            <h2 className="reveal">Let&apos;s build <em>something</em></h2>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer>
        <strong>{company.name}</strong>
        <a href={`mailto:${company.email}`}>{company.email}</a>
        <span>© {new Date().getFullYear()}</span>
      </footer>
    </>
  );
}
