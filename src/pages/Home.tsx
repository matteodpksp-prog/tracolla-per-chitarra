import { About, Announcement, Colors, Contact, Hero, Idea, Marquee, Process, Technical } from '../components/site/Sections'

export default function Home() {
  return (
    <>
      <Announcement />
      <Hero />
      <Marquee />
      <Idea />
      <Process />
      <Colors />
      <Technical />
      <About />
      <Contact />
    </>
  )
}
