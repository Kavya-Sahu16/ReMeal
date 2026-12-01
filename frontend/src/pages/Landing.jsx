import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './Landing.css'

const headline = 'Don’t let good food go to waste. Let it reach a hungry hand.'
// Fades and slides its content in when you scroll to it
function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null)
  const [show, setShow] = useState(false)

  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true)
          io.disconnect()
        }
      },
      { threshold: 0.15 }
    )
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`reveal ${show ? 'in' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

const icon = { width: 44, height: 44, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, 'aria-hidden': true }

const cards = [
  {
    color: 'green',
    title: 'Donate surplus food',
    text: 'Leftovers from an event or your kitchen? Share them before they spoil.',
    cta: 'Start donating',
    icon: (
      <svg {...icon}>
        <path d="M3 11h18a9 9 0 0 1-18 0z" />
        <path d="M8 7c0-1.5 1-1.5 1-3M12 7c0-1.5 1-1.5 1-3M16 7c0-1.5 1-1.5 1-3" />
      </svg>
    ),
  },
  {
    color: 'red',
    title: 'Join as volunteer',
    text: 'Be the hands that carry food from a donor’s door to someone in need.',
    cta: 'Become a volunteer',
    icon: (
      <svg {...icon}>
        <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
      </svg>
    ),
  },
  {
    color: 'yellow',
    title: 'Request food',
    text: 'Does your family, shelter or organisation need food? Send a request and we’ll find a meal.',
    cta: 'Find food',
    icon: (
      <svg {...icon}>
        <path d="M4 9h16l-1.5 10h-13z" />
        <path d="M8 9l3-5M16 9l-3-5" />
      </svg>
    ),
  },
]
const steps = [
  {
    title: 'Donors list their food',
    text: 'What it is, how much there is, when it expires and where to pick it up. That’s all we ask.',
  },
  {
    title: 'Recipients send a request',
    text: 'Browse the food available in your city and request it in one tap.',
  },
  {
    title: 'Volunteers deliver it',
    text: 'A volunteer picks it up and delivers it, and the recipient confirms.',
  },
]
export default function Landing() {
  const heroRef = useRef(null)
  const [scrolled, setScrolled] = useState(false)

  // Moves the hero photo slowly while scrolling (parallax)
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      if (heroRef.current) heroRef.current.style.setProperty('--shift', `${y * 0.25}px`)
      setScrolled(y > 40)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="landing">
      <header className={`nav ${scrolled ? 'nav-solid' : ''}`}>
        <a href="#top" className="logo">ReMeal</a>
        <nav className="nav-links">
          <a href="#how">How it works</a>
          <a href="#join">Join us</a>
          <a href="#why">Why it matters</a>
        </nav>
        <div className="nav-actions">
          <Link to="/login" className="btn btn-ghost">Login</Link>
          <Link to="/register" className="btn btn-yellow">Register</Link>
        </div>
      </header>

      <section className="hero" id="top" ref={heroRef}>
        <div className="hero-bg" />
        <div className="hero-fade" />
        <div className="hero-inner">
          <h1>
            {headline.split(' ').map((word, i) => (
              <span className="word" key={i} style={{ animationDelay: `${0.15 + i * 0.09}s` }}>
                {word}&nbsp;
              </span>
            ))}
          </h1>
          <p className="hero-quote">“Only someone who has known hunger knows what one roti is worth.”</p>
          <p className="hero-sub">
            Tonight, a child will sleep hungry somewhere, while a full plate is thrown away
            somewhere else. ReMeal connects the two.
          </p>
          <div className="hero-buttons">
            <Link to="/register" className="btn btn-green">Donate food</Link>
            <Link to="/register" className="btn btn-outline">Join as volunteer</Link>
          </div>
        </div>
      </section>

            <section className="section" id="join">
        <Reveal>
          <h2 className="center">How you can help</h2>
          <p className="lead center">Three ways, one purpose: getting food to someone who needs it.</p>
        </Reveal>
        <div className="cards">
          {cards.map((c, i) => (
            <Reveal key={c.title} delay={i * 150}>
              <Link to="/register" className={`arch arch-${c.color}`}>
                <span className="arch-icon">{c.icon}</span>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
                <span className="arch-cta">{c.cta}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

            <section className="section about" id="why">
        <Reveal className="about-photo">
          <img src="/images/volunteers.jpg" alt="Volunteers handing a bag of food to a woman" />
        </Reveal>
        <Reveal delay={150}>
          <h2>Food isn’t wasted by accident. We let it happen.</h2>
          <p className="about-p">
            Roughly one-third of all food produced in the world is lost or wasted (FAO). That
            food could have reached someone’s plate.
          </p>
          <p className="about-p">
            ReMeal is a bridge: people with extra food on one side, people with none on the
            other, and volunteers who connect them.
          </p>
        </Reveal>
      </section>

      <section className="quote-band">
        <div className="quote-bg" />
        <Reveal className="quote-inner">
          <p className="quote-text">
            “The leftovers on your plate could be someone’s only meal today.”
          </p>
          <Link to="/register" className="btn btn-yellow">Share a meal today</Link>
        </Reveal>
      </section>

            <section className="section" id="how">
        <Reveal>
          <h2 className="center">How it works</h2>
        </Reveal>
        <div className="steps">
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 150}>
              <div className="step">
                <span className="step-no">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="final">
        <Reveal>
          <h2>Your leftover food can be someone’s dinner.</h2>
          <Link to="/register" className="btn btn-green btn-big">Join ReMeal</Link>
        </Reveal>
      </section>

      <footer className="footer">
        <span className="logo">ReMeal</span>
        <span>Rescue surplus food. Feed someone tonight.</span>
      </footer>
    </div>
  )
}