import { ImageResponse } from 'next/og';

import { fileRoutes, profile } from '@/portfolio.config';

export const alt = `${profile.name}: ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// GitHub Dark, the default theme
const colors = {
  bg: '#24292e',
  chrome: '#1f2428',
  border: '#1b1f23',
  text: '#e1e4e8',
  muted: '#959da5',
  faint: '#6a737d',
  accent: '#f9826c',
  keyword: '#f97583',
  string: '#9ecbff',
  property: '#79b8ff',
};

export default function OpengraphImage() {
  const [first, ...rest] = fileRoutes;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: colors.bg,
          color: colors.text,
        }}
      >
        {/* Title bar */}
        <div
          style={{
            height: 44,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: colors.chrome,
            borderBottom: `1px solid ${colors.border}`,
            color: colors.muted,
            fontSize: 18,
          }}
        >
          {profile.name.toLowerCase().replace(/\s+/g, '-')} — Visual Studio Code
        </div>

        <div style={{ display: 'flex', flex: 1 }}>
          {/* Activity bar */}
          <div
            style={{
              width: 64,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              paddingTop: 24,
              gap: 28,
              background: colors.chrome,
            }}
          >
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 6,
                  border: `3px solid ${i === 0 ? colors.text : colors.faint}`,
                }}
              />
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            {/* Tabs */}
            <div style={{ display: 'flex', background: colors.chrome, height: 52 }}>
              {[first, ...rest.slice(0, 3)].map((route, i) => (
                <div
                  key={route.path}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 28px',
                    fontSize: 20,
                    color: i === 0 ? colors.text : colors.faint,
                    background: i === 0 ? colors.bg : 'transparent',
                    borderTop: `3px solid ${i === 0 ? colors.accent : 'transparent'}`,
                  }}
                >
                  {route.file.name}
                </div>
              ))}
            </div>

            {/* Editor */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                flex: 1,
                padding: '0 96px',
              }}
            >
              <div style={{ display: 'flex', fontSize: 24, color: colors.faint }}>
                {`// ${profile.currentPosition}`}
              </div>
              <div
                style={{
                  display: 'flex',
                  fontSize: 84,
                  fontWeight: 700,
                  letterSpacing: -2,
                  marginTop: 12,
                }}
              >
                {profile.name}
              </div>
              <div style={{ display: 'flex', fontSize: 40, marginTop: 8 }}>
                <span style={{ color: colors.accent }}>{profile.role}</span>
                <span style={{ color: colors.muted, marginLeft: 16 }}>
                  · {profile.location}
                </span>
              </div>
              <div style={{ display: 'flex', fontSize: 26, marginTop: 40 }}>
                <span style={{ color: colors.keyword }}>const</span>
                <span style={{ color: colors.property, marginLeft: 12 }}>
                  portfolio
                </span>
                <span style={{ color: colors.muted, margin: '0 12px' }}>=</span>
                <span style={{ color: colors.string }}>
                  {`'${new URL(profile.siteUrl).host}'`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Status bar */}
        <div
          style={{
            height: 32,
            display: 'flex',
            alignItems: 'center',
            padding: '0 20px',
            background: colors.chrome,
            borderTop: `1px solid ${colors.border}`,
            color: colors.muted,
            fontSize: 16,
          }}
        >
          main
        </div>
      </div>
    ),
    size,
  );
}
