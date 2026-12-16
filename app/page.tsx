import Image from 'next/image';
import Link from 'next/link';
import { VscLinkExternal } from 'react-icons/vsc';

import Walkthrough from '@/components/Walkthrough';
import WelcomeStart from '@/components/WelcomeStart';
import { profile, projects, socials } from '@/portfolio.config';

import styles from '@/styles/HomePage.module.css';

const LINKS = ['github', 'linkedin', 'twitter', 'devto'];

// Styled after VS Code's Welcome page: Start actions and recent work on the
// left, a walkthrough on the right
export default function HomePage() {
  const links = socials.filter(social => LINKS.includes(social.id));
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle: profile.role,
    url: profile.siteUrl,
    address: profile.location,
    sameAs: socials
      .filter(social => social.href.startsWith('https://'))
      .map(social => social.href),
  };

  return (
    <div className={styles.welcome}>
      <script
        type="application/ld+json"
        // Escape < so profile text can't close the script tag
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <header className={styles.hero}>
        <p className={styles.eyebrow}>
          <span className={styles.status} aria-hidden />
          {profile.currentPosition}
        </p>
        <h1 className={styles.name}>{profile.name}</h1>
        <p className={styles.tagline}>
          {profile.role}
          <span className={styles.taglineMuted}> · {profile.location}</span>
        </p>
        <p className={styles.intro}>{profile.intro}</p>
      </header>

      <div className={styles.columns}>
        <div className={styles.column}>
          <section className={styles.section}>
            <h2 className={styles.heading}>Start</h2>
            <WelcomeStart />
          </section>

          <section className={styles.section}>
            <h2 className={styles.heading}>Recent</h2>
            <ul className={styles.list}>
              {projects.map(project => (
                <li key={project.slug}>
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.recentItem}
                  >
                    <Image src={project.logo} alt="" width={16} height={16} />
                    <span className={styles.recentName}>{project.title}</span>
                    <span className={styles.recentPath}>
                      {project.link.replace('https://', '')}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <Link href="/projects" className={styles.more}>
              More...
            </Link>
          </section>
        </div>

        <div className={styles.column}>
          <section className={styles.section}>
            <h2 className={styles.heading}>Walkthroughs</h2>
            <Walkthrough />
          </section>

          <section className={styles.section}>
            <h2 className={styles.heading}>Elsewhere</h2>
            <ul className={styles.links}>
              {links.map(link => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.link}
                  >
                    <span>{link.id === 'devto' ? 'DEV' : link.id}</span>
                    <VscLinkExternal size={12} aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
