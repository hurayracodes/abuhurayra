import Hero from "../Sections/Hero";
import Quote from "../Sections/Quote";
import Intro from "../Sections/Intro";
// import Experience from "../Sections/Experience";
import Projects from "../Sections/Projects";
import Knowledge from "../Sections/Knowledge";
import Testimonials from "../Sections/Testimonials";
import Contact from "../Sections/Contact";
import ScrollSheet from "../Sections/ScrollSheet";
import CursorSmoke from "../ui/CursorSmoke";

function Home() {
  return (
    // bg colour = the gap you see between the black sections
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
{/* 
      <ScrollSheet>
        <Experience />
      </ScrollSheet> */}

      {/* Projects section */}
      <ScrollSheet>
        <Projects />
      </ScrollSheet>

      <ScrollSheet>
        <Knowledge />
      </ScrollSheet>

      {/* Testimonials section */}
      <ScrollSheet>
        <Testimonials />
      </ScrollSheet>

      {/* Contact section */}
      <ScrollSheet last>
        <Contact />
      </ScrollSheet>
    </div>
  );
}

export default Home;