'use client';
import React, { useEffect, useState } from 'react';

export default function StarBurst({ activeBursts }) {
  return (
    <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden">
      {activeBursts.map((burst) => (
        <BurstParticles key={burst.id} x={burst.x} y={burst.y} />
      ))}
    </div>
  );
}

function BurstParticles({ x, y }) {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    const tempParticles = [];
    const count = 12;
    for (let i = 0; i < count; i++) {
      const angle = (i * 2 * Math.PI) / count + (Math.random() - 0.5) * 0.5;
      const speed = 60 + Math.random() * 80;
      const size = 15 + Math.random() * 20;
      const duration = 0.6 + Math.random() * 0.4;
      const delay = Math.random() * 0.1;
      
      tempParticles.push({
        id: i,
        angle,
        speed,
        size,
        duration,
        delay,
        color: ['#fbbf24', '#f472b6', '#60a5fa', '#34d399', '#a78bfa'][Math.floor(Math.random() * 5)]
      });
    }
    setParticles(tempParticles);
  }, [x, y]);

  return (
    <div className="absolute" style={{ left: x, top: y }}>
      {particles.map((p) => {
        const dx = Math.cos(p.angle) * p.speed;
        const dy = Math.sin(p.angle) * p.speed;
        
        return (
          <div
            key={p.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 animate-ping"
            style={{
              fontSize: `${p.size}px`,
              color: p.color,
              transition: `all ${p.duration}s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${p.delay}s`,
              transform: `translate(${dx}px, ${dy}px) scale(0)`,
              opacity: 0,
              animation: 'none', // Override standard animations
              // Custom inline keyframe equivalents
            }}
            ref={(el) => {
              if (el) {
                // Trigger transitions in next frame
                requestAnimationFrame(() => {
                  el.style.transform = `translate(${dx}px, ${dy}px) scale(0)`;
                  el.style.opacity = '1';
                  
                  setTimeout(() => {
                    el.style.transform = `translate(${dx * 1.5}px, ${dy * 1.5}px) scale(0.1)`;
                    el.style.opacity = '0';
                  }, 50);
                });
              }
            }}
          >
            ★
          </div>
        );
      })}
    </div>
  );
}
