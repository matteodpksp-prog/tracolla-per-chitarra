import { About, Announcement, Colors, Contact, Hero, Idea, Models, Process, Technical } from '../components/site/Sections'

export default function Home() {
  return (
    <>
      <Announcement />
      <Hero />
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
