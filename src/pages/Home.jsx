import Hero from "../Sections/Hero";
import Quote from "../Sections/Quote";
import Intro from "../Sections/Intro";
import Projects from "../Sections/Projects";
import ScrollSheet from "../Sections/ScrollSheet";
import Skill from "../Sections/Skill";
import CursorSmoke from "../ui/CursorSmoke";

function Home() {
  return (
    <div className="dark min-h-screen space-y-[10vh] overflow-x-clip bg-[#f6c9a8] font-sans transition-colors duration-300">
      <CursorSmoke />
      <ScrollSheet enter={false}>
        <Hero />
      </ScrollSheet>
      <ScrollSheet>
        <Quote />
      </ScrollSheet>
      {/* Photo section */}
      <ScrollSheet>
        <Intro />
      </ScrollSheet>
      {/* Projects section */}
      <ScrollSheet>
        <Projects />
      </ScrollSheet>
      {/* Skills: no ScrollSheet, so page scroll does not move it. Keep it last (above the footer) */}
      <Skill />
    </div>
  );
}

export default Home;