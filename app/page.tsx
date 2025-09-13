import Home from './components/Home';
import About from './components/About';
import Work from './components/Work';
import Contact from './components/Contact';
import LandingPage from './components/LandingPage';

export default function Page() {
  return (
    <div>
      <LandingPage />
      <About />
      <Work />
      <Contact />
    </div>
  );
}