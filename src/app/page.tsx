import Nav from '@/components/nav';
import Hero from '@/components/hero';
import About from '@/components/about';
import Projects from '@/components/projects';
import Skills from '@/components/skills';
import Experience from '@/components/experience';
import Testimonials from '@/components/testimonials';
import BlogPreview from '@/components/blog';
import Footer from '@/components/footer';
import Manifesto from '@/components/manifesto';
import HorizontalStrip from '@/components/horizontal-strip';
import Craft from '@/components/craft';
import MarqueeBand from '@/components/marquee-band';
import { getProjects, getSkills, getExperience, getTestimonials, getPosts } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default function Home() {
  const projects = getProjects();
  const skills = getSkills();
  const experience = getExperience();
  const testimonials = getTestimonials();
  const posts = getPosts().slice(0, 3);

  return (
    <>
      <Nav />
      <main id="main">
        <Hero />
        <About />
        <Manifesto />
        <HorizontalStrip />
        <Projects projects={projects} />
        <Skills skills={skills} />
        <MarqueeBand />
        <Craft />
        <Experience items={experience} />
        <Testimonials items={testimonials} />
        <BlogPreview posts={posts} />
      </main>
      <Footer />
    </>
  );
}
