import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const size = { width: 64, height: 64 };

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#6366f1,#22d3ee)', color: 'white', fontSize: 38, fontWeight: 800, fontFamily: 'sans-serif', borderRadius: 14 }}>
        A
      </div>
    ),
    size,
  );
}
