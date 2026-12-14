import React from "react";

import { Navbar } from "./components/Navbar";
import { TopographicBackground } from "./components/TopographicBackground";

import { Hero } from "./sections/Hero";
import { About } from "./sections/About";
import { Journey } from "./sections/Journey";
import { PortfolioArchive } from "./components/PortfolioArchive";
import { PortfolioGateway } from "./sections/PortfolioGateway";
import { PhotoTunnel } from "./sections/PhotoTunnel";
import { Contact } from "./sections/Contact";

import "./App.css";

export const App: React.FC = () => {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <div className="portfolio-shell">
        <TopographicBackground />

        <div className="portfolio-shell__content">
          <Navbar />

          <main id="main-content">
            {/* Cinematic Hero */}
            <Hero />

            {/* About Me */}
            <About />

            {/* Education & Experience */}
            <Journey />

            {/* Three Interactive Folders */}
            <PortfolioArchive />

            {/* PORTOFOLIO Text Transition + White Gallery */}
            <PortfolioGateway />

            {/* Hubungi Saya */}
            <Contact />
          </main>
        </div>
      </div>
    </>
  );
};

export default App;
