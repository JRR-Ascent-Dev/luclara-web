// The front door (Milestone 4b): one long page, no extra clicks. Built from
// the Dec 11 to 12 design canvas ("Look again: the Post-it visual") and the
// frozen beta message: the Great Dating Treasure Hunt, LuClara as the
// flashlight, "Search smarter, not harder. I'll help you spot the good ones."
//
// Two hero versions for an A/B test: "c" leads with the feeling (the home
// page), "d" leads with the stakes (/half-blind).

import Link from "next/link";
import { Demo } from "@/components/Demo";
import { MANTRA } from "@/lib/luclara/voice";
import styles from "@/app/landing.module.css";

export function Landing({ variant = "c" }: { variant?: "c" | "d" }) {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroText}>
            <div className={styles.topBar}>
              <span className={styles.wordmark}>LuClara</span>
              <Link href="/login" className={styles.signIn}>Sign in</Link>
            </div>
            <div className={styles.badge}>Daters over 50</div>
            {variant === "c" ? (
              <h1 className={styles.h1}>
                <span className={styles.h1Big}>Frustrated?</span>
                Starting to think there are no good men left?
              </h1>
            ) : (
              <h1 className={styles.h1}>
                The most important search of your life.
                <span className={styles.h1Big}>Stop doing it half-blind.</span>
                <span className={styles.h1Sub}>The way you&rsquo;ve been doing it isn&rsquo;t working.</span>
              </h1>
            )}
            <p className={styles.heroLead}>
              {variant === "c"
                ? "Some of them are just writing bad profiles. LuClara takes a second look at the ones you'd scroll past, and points out what's worth a hello."
                : "The good ones are hiding in plain sight. LuClara is the flashlight."}
            </p>
            <p className={styles.mantra}>
              <strong>{MANTRA.lead}</strong> {MANTRA.rest}
            </p>
            <a href="#demo" className={styles.cta}>
              <span className={styles.ctaSmall}>Click here to</span>
              <span>Show Big Sis a profile</span>
            </a>
          </div>
          <PhoneArt />
        </div>
      </section>

      <section className={styles.band}>
        <div className={styles.narrow}>
          <h2 className={styles.h2}>The good ones are out there. A lot of them just aren&rsquo;t writers.</h2>
          <p>
            Most people freeze at a blank &ldquo;About me&rdquo; box. So a kind, funny, steady man ends
            up with three flat lines, and we scroll right past him. Again and again.
          </p>
          <p>
            Same scrolling, same skimming, same empty inbox. <strong>If nothing changes, nothing
            changes.</strong> So let&rsquo;s change one small thing: how you look.
          </p>
        </div>
      </section>

      <section className={`${styles.band} ${styles.tint}`}>
        <div className={`${styles.narrow} ${styles.center}`}>
          <h2 className={styles.h2}>What Big Sis is here to do</h2>
          <p className={styles.big}>
            Help you get to coffee sooner, with more of the people worth a conversation, and with
            more confidence.
          </p>
          <p className={styles.quote}>&ldquo;I&rsquo;ll get you to hello. The rest is all you.&rdquo;</p>
        </div>
      </section>

      <section className={styles.band}>
        <div className={styles.wide}>
          <h2 className={`${styles.h2} ${styles.center}`}>How it works: about 20 seconds</h2>
          <ol className={styles.steps}>
            <li><span className={styles.num}>1</span>Find a profile you&rsquo;re curious about in your dating app.</li>
            <li><span className={styles.num}>2</span>Copy what they wrote, or take a screenshot.</li>
            <li>
              <span className={styles.num}>3</span>
              <span>Paste it and slide it across the table. <em className={styles.cheer}>Easy peasy, lemon squeezy!</em></span>
            </li>
          </ol>
          <p className={styles.center}>Then she tells you what she sees: honest, respectful, never harsh or judgmental.</p>
          <div className={styles.boxes}>
            <div className={`${styles.box} ${styles.green}`}><strong>Bright Spots</strong><span>What&rsquo;s good about this one</span></div>
            <div className={`${styles.box} ${styles.amber}`}><strong>Pause Points</strong><span>Worth asking about, not a verdict</span></div>
            <div className={`${styles.box} ${styles.red}`}><strong>Go-Slow Signals</strong><span>Take your time, eyes open</span></div>
            <div className={styles.box}><strong>Conversation Starters</strong><span>Easy ways to say hello</span></div>
          </div>
        </div>
      </section>

      <section className={`${styles.band} ${styles.tint}`}>
        <div className={styles.narrow}>
          <h2 className={styles.h2}>What you get</h2>
          <ul className={styles.list}>
            <li>A warm, honest read in about 20 seconds, out loud if you like</li>
            <li>Tell her what matters to you, and she shows how each profile lines up</li>
            <li>She thinks twice before she speaks: every read is checked against her rules before you see it</li>
            <li>Works with any dating app or site</li>
            <li>She&rsquo;s an AI, and she&rsquo;ll always say so</li>
            <li>What you paste is read once and thrown away</li>
          </ul>
        </div>
      </section>

      <section id="demo" className={styles.band}>
        <div className={styles.narrow}>
          <h2 className={`${styles.h2} ${styles.center}`}>Hear her for yourself</h2>
          <p className={styles.center}>Here&rsquo;s a profile most people would scroll right past. Slide it across and listen.</p>
          <Demo />
        </div>
      </section>

      <section className={`${styles.band} ${styles.dark}`}>
        <div className={`${styles.narrow} ${styles.center}`}>
          <p className={styles.closeLine}>
            <strong>{MANTRA.lead}</strong> {MANTRA.rest}
          </p>
          <p className={styles.big}>Your first three are on the house. No credit card.</p>
          <Link href="/signup" className={styles.cta}>
            <span className={styles.ctaSmall}>Click here to</span>
            <span>Get my three free</span>
          </Link>
        </div>
      </section>

      <section className={styles.band}>
        <div className={styles.narrow}>
          <h2 className={styles.h2}>Questions</h2>
          <Faq q="Is LuClara a real person?">
            No. She&rsquo;s an AI, and she&rsquo;ll always tell you so. Think of her as a Big Sis for
            dating profiles.
          </Faq>
          <Faq q="Will she be fair to the people I show her?">
            Yes. She never judges anyone for who they are: age, faith, heritage, health or life
            history. Every read is checked against those rules before it reaches you. Think of it as a
            respectful conscience.
          </Faq>
          <Faq q="What happens to the profile I paste?">
            She reads it once and throws it away. It&rsquo;s never stored.
          </Faq>
          <Faq q="Which dating apps does she work with?">
            Any of them. If you can copy it or take a screenshot, she can look at it.
          </Faq>
          <Faq q="Does she decide for me?">
            Never. She tells you what she sees and asks what your gut says. You decide.
          </Faq>
          <Faq q="What does it cost?">
            Your first three are free, with no credit card. Plans and prices come with the full launch.
          </Faq>
        </div>
      </section>

      <footer className={styles.footer}>
        <span>&copy; 2026 LuClara Technology LLC. All Rights Reserved.</span>
        <span className={styles.footerLinks}>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/login">Sign in</Link>
        </span>
      </footer>
    </main>
  );
}

function Faq({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <div className={styles.faq}>
      <h3 className={styles.faqQ}>{q}</h3>
      <p>{children}</p>
    </div>
  );
}

// The phone with Dave's profile mid-scroll, and Big Sis's Post-it (drawn in
// HTML and CSS, so it stays sharp and costs no image download)
function PhoneArt() {
  return (
    <div className={styles.art} aria-hidden="true">
      <div className={styles.phone}>
        <div className={styles.screen}>
          <div className={styles.blur} />
          <div className={styles.card}>
            <div className={styles.cardHead}>
              <span className={styles.avatar}>D</span>
              <span>
                <strong>Dave, 61</strong>
                <span className={styles.sampleWhere}>8 miles away</span>
              </span>
            </div>
            <p>I like travel, good food and laughing. Not great at these things. Ask me anything.</p>
            <p>Sundays I bake bread and drop a loaf at my neighbors&rsquo;.</p>
          </div>
          <div className={styles.blur} />
        </div>
      </div>
      <div className={styles.postit}>
        <span className={styles.postitBig}>Look again.</span>
        <span>He bakes bread for his neighbors.</span>
        <span className={styles.postitSig}>&mdash; Big Sis</span>
      </div>
    </div>
  );
}
