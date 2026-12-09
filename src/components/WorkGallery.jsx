import React, { useState, useRef } from 'react';
import Lightbox from './Lightbox';

export default function WorkGallery({ service }) {
  const [lightboxProject, setLightboxProject] = useState(null);

  if (!service || !service.projects) return null;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {service.projects.map((project, idx) => {
          if (service.id === 'web') {
            return <WebCard key={idx} project={project} accent={service.accent} />;
          }
          if (service.id === 'video') {
            return <VideoCard key={idx} project={project} accent={service.accent} />;
          }
          if (service.id === 'graphic') {
            return (
              <GraphicCard
                key={idx}
                project={project}
                accent={service.accent}
                onOpenLightbox={() => setLightboxProject(project)}
              />
            );
          }
          if (service.id === 'app') {
            return <AppCard key={idx} project={project} accent={service.accent} />;
          }
          return null;
        })}
      </div>

      <Lightbox
        project={lightboxProject}
        onClose={() => setLightboxProject(null)}
      />
    </>
  );
}

/* 1. Web Development Card: Browser frame with live site link */
function WebCard({ project, accent }) {
  return (
    <div className="card flex flex-col group" style={{ '--accent-hex': accent }}>
      <div className="browser">
        <div className="browser-bar">
          <i />
          <i />
          <i />
          <span className="text-[10px] text-fg/40 ml-2 font-mono truncate">
            {project.domain || `${project.title.toLowerCase().replace(/\s+/g, '')}.com`}
          </span>
        </div>
        <div className="aspect-[16/10] overflow-hidden bg-surface relative">
          <img
            src={project.thumb}
            alt={project.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <h4 className="text-lg font-bold text-fg tracking-tight">{project.title}</h4>
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold px-2.5 py-1 rounded-full bg-fg/5 hover:bg-fg/10 text-fg transition-colors flex items-center gap-1"
              aria-label={`${project.ctaLabel || 'Visit'} ${project.title}`}
            >
              <span>{project.ctaLabel || 'Visit'}</span>
              <span>↗</span>
            </a>
          </div>
          <p className="text-xs text-fg/60 font-medium mb-3">{project.client}</p>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-auto pt-2 border-t border-line">
          {project.tools?.map((tool, i) => (
            <span key={i} className="tool">
              {tool}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 2. Video Editing Card: Video player with play on hover + click-to-toggle with sound */
function VideoCard({ project, accent }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isClickedPlay, setIsClickedPlay] = useState(false);

  const handleMouseEnter = () => {
    if (videoRef.current && !isClickedPlay) {
      videoRef.current.muted = true;
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const handleMouseLeave = () => {
    if (videoRef.current && !isClickedPlay) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  };

  const handleClick = () => {
    const v = videoRef.current;
    if (!v) return;
    if (isClickedPlay && !v.paused) {
      v.pause();
      setIsPlaying(false);
      setIsClickedPlay(false);
    } else {
      v.muted = false;
      v.play().catch(() => {});
      setIsPlaying(true);
      setIsClickedPlay(true);
    }
  };

  return (
    <div
      className="card flex flex-col group cursor-pointer"
      style={{ '--accent-hex': accent }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
    >
      <div className="aspect-video relative overflow-hidden bg-black">
        <video
          ref={videoRef}
          src={`${project.video}#t=0.1`}
          poster={project.poster}
          muted={!isClickedPlay}
          controls={isClickedPlay}
          playsInline
          loop
          preload="metadata"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Play icon overlay indicator */}
        <div
          className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 pointer-events-none ${
            isPlaying ? 'opacity-0' : 'opacity-100 bg-black/25'
          }`}
        >
          <span className="w-12 h-12 rounded-full bg-white/90 text-neutral-900 flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
            <svg className="w-5 h-5 ml-0.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h4 className="text-lg font-bold text-fg tracking-tight">{project.title}</h4>
          <p className="text-xs text-fg/60 font-medium mb-3">{project.client}</p>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-auto pt-2 border-t border-line">
          {project.tools?.map((tool, i) => (
            <span key={i} className="tool">
              {tool}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 3. Graphic Design Card: Lightbox image preview */
function GraphicCard({ project, accent, onOpenLightbox }) {
  return (
    <div
      className="card flex flex-col group cursor-pointer"
      style={{ '--accent-hex': accent }}
      onClick={onOpenLightbox}
    >
      <div className="aspect-[4/3] overflow-hidden bg-surface relative">
        <img
          src={project.thumb}
          alt={project.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-fg/0 group-hover:bg-fg/10 transition-colors flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 transition-opacity px-3 py-1.5 rounded-full bg-white text-neutral-900 text-xs font-semibold shadow-md">
            View full size
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h4 className="text-lg font-bold text-fg tracking-tight">{project.title}</h4>
          <p className="text-xs text-fg/60 font-medium mb-3">{project.client}</p>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-auto pt-2 border-t border-line">
          {project.tools?.map((tool, i) => (
            <span key={i} className="tool">
              {tool}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 4. App Development Card: Sleek CSS phone frame with screen cycling on hover */
function AppCard({ project, accent }) {
  const [activeScreen, setActiveScreen] = useState(0);
  const screens = project.screens || [project.thumb];

  return (
    <div
      className="card p-6 flex flex-col items-center group"
      style={{ '--accent-hex': accent }}
      onMouseEnter={() => {
        if (screens.length > 1) {
          setActiveScreen((prev) => (prev + 1) % screens.length);
        }
      }}
    >
      <div className="w-52 max-w-full my-3">
        <div className="phone">
          <div className="phone-notch" />
          <div className="phone-screen relative">
            <img
              src={screens[activeScreen]}
              alt={`${project.title} screen ${activeScreen + 1}`}
              className="w-full h-full object-cover transition-all duration-300"
              loading="lazy"
            />
          </div>
        </div>
      </div>

      {screens.length > 1 && (
        <div className="flex gap-1.5 my-2">
          {screens.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActiveScreen(i)}
              className={`w-2 h-2 rounded-full transition-all ${
                activeScreen === i ? 'w-5 bg-fg' : 'bg-fg/20'
              }`}
              aria-label={`Show screen ${i + 1}`}
            />
          ))}
        </div>
      )}

      <div className="w-full text-center mt-3 pt-3 border-t border-line">
        <h4 className="text-lg font-bold text-fg tracking-tight">{project.title}</h4>
        <p className="text-xs text-fg/60 font-medium mb-2">{project.client}</p>
        <div className="flex flex-wrap justify-center gap-1.5">
          {project.tools?.map((tool, i) => (
            <span key={i} className="tool">
              {tool}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
