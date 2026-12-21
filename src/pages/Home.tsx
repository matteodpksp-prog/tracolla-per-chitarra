import { About, Announcement, Colors, Contact, Hero, Idea, Marquee, Models, Process, Technical } from '../components/site/Sections'

export default function Home() {
  return (
    <>
      <Announcement />
      <Hero />
      <Marquee />
      <Idea />
      <Process />
      <Models />
      <Colors />
      <Technical />
      <About />
      <Contact />
    </>
  )
}
