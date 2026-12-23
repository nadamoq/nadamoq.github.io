import Header from './components/Header';
import ProjectsGallery from './components/ProjectsGallery';
import Contact from './components/Contact';
import Footer from './components/Footer';
import FloatingActions from './components/FloatingActions';

/** The separate page with every project, served at /projects/ (see projects/index.html) */
export default function ProjectsPage() {
  return (
    <>
      <Header page="projects" />
      <main>
        <ProjectsGallery />
      </main>
      <Contact projectsHref="#all-projects" blendTop />
      <FloatingActions />
      <Footer />
    </>
  );
}
