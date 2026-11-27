import ParticleField from '@/components/ParticleField'
import Nav from '@/components/Nav'
import Hero from '@/components/sections/Hero'
import About from '@/components/sections/About'
import PersonalProjects from '@/components/sections/PersonalProjects'
import ClientWork from '@/components/sections/ClientWork'
import Experience from '@/components/sections/Experience'
import Sites from '@/components/sections/Sites'
import Contact from '@/components/sections/Contact'

export default function Home() {
  return (
    <>
      <ParticleField />
      <Nav />
      <main className="relative z-[2] px-[clamp(20px,5vw,64px)]">
        <Hero />
        <About />
        <PersonalProjects />
        <ClientWork />
        <Experience />
        <Sites />
        <Contact />
      </main>
    </>
  )
}
