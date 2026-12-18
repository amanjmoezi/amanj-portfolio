import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Amanj Moezzi — Backend Engineer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 80, background: '#07080d', color: '#edf0ff', fontFamily: 'sans-serif' }}>
        <div style={{ fontSize: 28, letterSpacing: 8, color: '#818cf8', marginBottom: 24 }}>BACKEND ENGINEER</div>
        <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1 }}>AMANJ MOEZZI</div>
        <div style={{ fontSize: 34, color: '#949bb2', marginTop: 28 }}>Node.js · Express · MongoDB · System Architecture</div>
        <div style={{ marginTop: 48, height: 6, width: 320, borderRadius: 3, background: 'linear-gradient(90deg,#6366f1,#22d3ee)' }} />
      </div>
    ),
    size,
  );
}
