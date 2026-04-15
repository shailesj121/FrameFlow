import { VideoProcessor } from '@/components/video-processor';
// app/page.tsx
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Free Video to Image Sequence Converter | Extract Frames Online',
  description: 'Convert MP4, MOV, or WebM videos into high-quality PNG/JPG image sequences instantly. 100% free, private, and runs in your browser.',
  keywords: ['video to image sequence', 'extract frames from video', 'MP4 to PNG sequence', 'online video splitter'],
  alternates: {
    canonical: 'https://yourdomain.com',
  },
  openGraph: {
    title: 'Video to Image Sequence Converter',
    description: 'Extract every frame from your video as a high-quality image.',
    images: ['/og-image.png'], // Create a nice preview image for social media
  },
};

export default function Home() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    'name': 'Video Image Sequencer',
    'operatingSystem': 'All',
    'applicationCategory': 'MultimediaApplication',
    'offers': {
      '@type': 'Offer',
      'price': '0',
      'priceCurrency': 'USD',
    },
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="min-h-screen bg-background">
        <VideoProcessor />
      </main>
    </>
  );
}
