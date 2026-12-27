import { Hero } from '@/components/hero/Hero'
import { Work } from '@/components/sections/Work'
import { Journey } from '@/components/sections/Journey'
import { About, Education, Toolkit, Notes } from '@/components/sections/Story'
import { Lab } from '@/components/lab/Lab'
import { Reveal } from '@/components/sections/Reveal'
import { AskBekzat } from '@/components/contact/AskBekzat'
import { previews } from '@/lib/previews'

export default function Page() {
  return (
    <>
      <Hero items={previews.filter((p) => p.featured)} />
      <About />
      <Work items={previews} />
      <Journey />
      <Education />
      <Lab />
      <Toolkit />
      <Notes />
      <AskBekzat />
      <Reveal />
    </>
  )
}
