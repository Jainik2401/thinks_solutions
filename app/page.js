import Image from 'next/image';
import logo from '@/public/logo.png';
import Nav from '@/components/Nav';
import HeroMarket from '@/components/HeroMarket';
import LogicLab from '@/components/LogicLab';
import OrderBook from '@/components/OrderBook';
import Machine from '@/components/Machine';
import ContactForm from '@/components/ContactForm';
import { company, services, disclaimer } from '@/lib/content';

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <section className="hero" id="home">
          <HeroMarket />
          <div className="hero-text">
            <p className="kicker">Trading technology by Thinks Solutions</p>
            <h1>Think first.<br /><em>Then trade.</em></h1>
            <p className="lead">We turn trading ideas into clear rules, and clear rules into reliable software.</p>
            <div className="actions">
              <a className="btn" href="#logic">Open the logic lab</a>
              <a className="btn ghost" href="#contact">Talk to us</a>
            </div>
          </div>
          <p className="sim">Simulated market · for illustration</p>
        </section>

        <section className="block" id="logic">
          <p className="kicker">Logic lab</p>
          <h2>A strategy is just a rule. <span>See yours in 3D.</span></h2>
          <LogicLab />
        </section>

        <section className="split" id="book">
          <div>
            <p className="kicker">Order book</p>
            <h2>Where buyers meet sellers.</h2>
            <p className="lead">Every price is a meeting point. Blue blocks are waiting buyers, orange are waiting sellers, and each white spark is a trade.</p>
          </div>
          <div className="split-art"><OrderBook /></div>
        </section>

        <section className="block">
          <p className="kicker">The decision machine</p>
          <h2>No order leaves <span>without passing the checks.</span></h2>
          <Machine />
        </section>

        <section className="block" id="services">
          <p className="kicker">What we build</p>
          <h2>Software for people who trade.</h2>
          <div className="cards">
            {services.map((s, i) => (
              <article key={s.title}>
                <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="contact" id="contact">
          <div className="contact-card">
            <Image src={logo} alt="Thinks Solutions" sizes="260px" />
            <div>
              <h2>Have a trading idea?</h2>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <footer>
        <p>{disclaimer}</p>
        <p>© {new Date().getFullYear()} {company.name} · <a href={`mailto:${company.email}`}>{company.email}</a></p>
      </footer>
    </>
  );
}
