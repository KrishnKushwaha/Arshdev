import React from 'react';
import { ABOUT, TEAM } from '../data/works';

export default function About() {
  return (
    <section id="about" className="py-24 sm:py-36 relative z-10" aria-labelledby="about-title">
      <div className="shell">
        <div className="max-w-4xl mb-16">
          <span className="eyebrow mb-3">About the studio</span>
          <h2 id="about-title" className="text-3xl sm:text-5xl font-bold tracking-tight text-fg mb-8">
            High standards, zero fluff. One dedicated team.
          </h2>

          <div className="flex flex-col gap-4 text-lg sm:text-xl text-fg/80 leading-relaxed max-w-3xl">
            {ABOUT.lines.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 pb-16 border-b border-line mb-16">
          {ABOUT.stats.map((stat, i) => (
            <div key={i} className="card p-6 sm:p-8 flex flex-col justify-between">
              <span className="text-4xl sm:text-6xl font-bold tracking-tight text-fg mb-2">
                {stat.value}
              </span>
              <span className="text-xs uppercase tracking-wider font-semibold text-fg/60">
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        {/* Team Cards */}
        {TEAM && TEAM.length > 0 && (
          <div>
            <h3 className="text-xs uppercase font-semibold tracking-wider text-fg/50 mb-6 mono">
              Core Team
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {TEAM.map((member, i) => (
                <div
                  key={i}
                  className="card p-7 sm:p-9 flex items-center gap-5 sm:gap-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-fg text-bg flex items-center justify-center font-bold text-xl sm:text-2xl shrink-0 shadow-md overflow-hidden ring-2 ring-fg/10">
                    {member.avatar ? (
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="w-full h-full object-cover"
                        style={{ objectPosition: member.avatarPosition || 'center 20%' }}
                        loading="lazy"
                      />
                    ) : (
                      <span>{member.initials}</span>
                    )}
                  </div>
                  <div>
                    <h4 className="text-xl sm:text-2xl font-bold text-fg tracking-tight">
                      {member.name}
                    </h4>
                    <p className="text-sm sm:text-base text-fg/70 font-medium mt-1">
                      {member.role}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
