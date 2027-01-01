import Link from 'next/link';
import styles from '../styles/About.module.css';

const calculateAge = (birthYear, birthMonth, birthDay) => {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;
  const currentDay = today.getDate();

  let age = currentYear - birthYear;

  if (
    currentMonth < birthMonth ||
    (currentMonth === birthMonth && currentDay < birthDay)
  ) {
    age--;
  }

  return age;
};

const SpotifyWidget = () => {
  return (
    <a
      href="https://open.spotify.com/user/lauraequisde"
      target="_blank"
      rel="noopener noreferrer"
    >
      <img
        src="https://novatorem-rust-xi.vercel.app/api/orchestrator"
        alt="Spotify"
        style={{ width: '40%', height: 'auto' }}
      />
    </a>
  );
};

const AboutPage = () => {
  const birthYear = 2001;
  const birthMonth = 8;
  const birthDay = 31;
  const age = calculateAge(birthYear, birthMonth, birthDay);

  const profile = {
    name: 'Laura Rodriguez',
    role: 'Systems Engineer — DevOps & SRE',
    location: 'Colombia',
    bio: [
      `Hi! This is laura, I'm ${age} years old. I am currently working as a DevOps/SRE on a major travel-technology company that runs much of the behind-the-scenes booking and operations software for airlines, travel agencies, airports, and hotels. I started as a developer but quickly got interested in this area, however, I am still learning and improving constantly.`,
    ],
    beyondCode:
      'Outside of tech, I enjoy motorsport, building LEGO, playing video games, embroidery, and curating playlists. Feel free to reach out, I am open to create new projects and friends as well :-)',
  };

  const languages = [
    { name: 'Spanish', level: 6, max: 6 },
    { name: 'English', level: 5, max: 6 },
    { name: 'French', level: 2, max: 6 },
  ];

  const relatedItems = [
    '3rd overall in engineering seminar for a 2D educational platformer game (2021).',
    'Highest test score in Huawei Seeds for the Future (2021); featured in Forbes Colombia.',
    '2nd place nationally in Huawei ICT Competition computing track (2023).',
    'LATAM regional finalist in Huawei ICT Competition computing track (2024).',
  ];

  const unrelatedItems = [
    '3rd place at an international science cup in Mexico as a high schooler; Spain trip paused by COVID-19 (2019).',
    'College futsal team (2022); middle school microfootball and track & field.',
    'Invited guest at the Huawei, UNESCO, and EFE ICT Talent Summit (2022).',
    'Disney Cast Member (merchandise) at Hollywood Studios over summer break (2024).',
  ];

  const sectionStyle = {
    marginTop: '24px',
    marginBottom: '24px',
  };

  const headingStyle = {
    marginTop: 0,
    marginBottom: '10px',
    lineHeight: 1.25,
  };

  const paragraphStyle = {
    marginTop: 0,
    marginBottom: '10px',
    lineHeight: 1.55,
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header} style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <h1 className={styles.name} style={{ margin: 0, lineHeight: 1.2 }}>
              {profile.name}
            </h1>
            <p
              className={styles.role}
              style={{ margin: 0, lineHeight: 1.4, fontWeight: 500 }}
            >
              {profile.role}
            </p>
            <p
              className={styles.location}
              style={{ margin: 0, lineHeight: 1.4, opacity: 0.85, fontSize: '0.92rem' }}
            >
              {profile.location}
            </p>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignSelf: 'flex-start',
                gap: '8px',
                margin: '6px 0 0',
                padding: 0,
              }}
            >
              {languages.map((lang) => (
                <div
                  key={lang.name}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '5px 10px',
                    borderRadius: '8px',
                    border: '1px solid rgba(128, 128, 128, 0.35)',
                    fontSize: '0.88rem',
                  }}
                >
                  <span>{lang.name}</span>
                  <span
                    aria-label={`${lang.name} ${lang.level} out of ${lang.max}`}
                    style={{ display: 'inline-flex', gap: '4px' }}
                  >
                    {Array.from({ length: lang.max }, (_, idx) => {
                      const filled = idx < lang.level;
                      return (
                        <span
                          key={idx}
                          style={{
                            width: '9px',
                            height: '9px',
                            borderRadius: '50%',
                            display: 'inline-block',
                            border: '1px solid currentColor',
                            backgroundColor: filled ? 'currentColor' : 'transparent',
                            opacity: filled ? 0.9 : 0.35,
                          }}
                        />
                      );
                    })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </header>

        <section className={styles.section} style={sectionStyle}>
          <h2 className={styles.sectionTitle} style={headingStyle}>
            Who am I?
          </h2>
          {profile.bio.map((paragraph) => (
            <p key={paragraph} className={styles.paragraph} style={paragraphStyle}>
              {paragraph}
            </p>
          ))}
        </section>

        <section className={styles.section} style={sectionStyle}>
          <h2 className={styles.sectionTitle} style={headingStyle}>
            What have I done?
          </h2>
          <div className={styles.containerSkills}>
            <div className={styles.done}>
              <h4 style={{ marginTop: 0, marginBottom: '8px', lineHeight: 1.3 }}>
                <b>Related</b>
              </h4>
              <ul style={{ margin: 0, paddingLeft: '20px' }}>
                {relatedItems.map((item) => (
                  <li key={item} style={{ marginBottom: '6px' }}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.done}>
              <h4 style={{ marginTop: 0, marginBottom: '8px', lineHeight: 1.3 }}>
                <b>Unrelated</b>
              </h4>
              <ul style={{ margin: 0, paddingLeft: '20px' }}>
                {unrelatedItems.map((item) => (
                  <li key={item} style={{ marginBottom: '6px' }}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className={styles.section} style={sectionStyle}>
          <h2 className={styles.sectionTitle} style={headingStyle}>
            What I would DJ in your car:
          </h2>
          <div>
            <SpotifyWidget />
          </div>
        </section>

        <section className={styles.section} style={sectionStyle}>
          <h2 className={styles.sectionTitle} style={headingStyle}>
            Beyond Code
          </h2>
          <p className={styles.paragraph} style={paragraphStyle}>
            {profile.beyondCode}
          </p>
        </section>
      </div>
    </div>
  );
};

export async function getStaticProps() {
  return {
    props: { title: 'About' },
  };
}

export default AboutPage;