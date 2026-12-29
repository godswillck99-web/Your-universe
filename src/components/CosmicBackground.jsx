import { useEffect, useRef } from "react";
import { useTheme } from "../context/ThemeContext";

function CosmicBackground() {
  const canvasRef = useRef(null);
  const { accentColor } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    let animationFrame;
    let width = window.innerWidth;
    let height = window.innerHeight;

    let fireworks = [];
    let stars = [];
    let nextBurstTime = 0;

    const GOLD = "#D4AF37";

    // Create the background stars
    function createStars() {
      stars = Array.from({ length: 150 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.5 + 0.3,
        alpha: Math.random() * 0.6 + 0.2,
        speed: Math.random() * 0.015 + 0.003,
      }));
    }

    // Keep the canvas correctly sized
    function resizeCanvas() {
      width = window.innerWidth;
      height = window.innerHeight;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      createStars();
    }

    // Create an individual firework
    function createFirework(x, y) {
      const particleCount = Math.floor(Math.random() * 25) + 45;

      // Choose one colour for this entire firework
      const fireworkColor = Math.random() > 0.5 ? accentColor : GOLD;

      const particles = Array.from({ length: particleCount }, () => {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 3.5 + 1;

        return {
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          radius: Math.random() * 2 + 0.5,
          color: fireworkColor,
        };
      });

      fireworks.push(particles);
    }

    // Launch 2 or 3 fireworks in a burst
    function createBurst() {
      const count = Math.floor(Math.random() * 2) + 2;

      for (let i = 0; i < count; i++) {
        const x = width * (0.15 + Math.random() * 0.7);
        const y = height * (0.12 + Math.random() * 0.42);

        createFirework(x, y);
      }

      // Random waiting period before the next burst
      nextBurstTime = performance.now() + 1800 + Math.random() * 6500;
    }

    // Animation loop
    function animate(time) {
      ctx.clearRect(0, 0, width, height);

      // Draw twinkling stars
      stars.forEach((star) => {
        const twinkle = star.alpha + Math.sin(time * star.speed) * 0.2;

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);

        ctx.fillStyle = `rgba(255,255,255,${Math.max(0.1, twinkle)})`;

        ctx.fill();
      });

      // Create fireworks when the waiting period ends
      if (time >= nextBurstTime) {
        createBurst();
      }

      // Animate each firework
      fireworks.forEach((particles) => {
        particles.forEach((particle) => {
          particle.x += particle.vx;
          particle.y += particle.vy;

          particle.vy += 0.025;
          particle.vx *= 0.99;
          particle.alpha -= 0.009;

          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);

          ctx.fillStyle = particle.color;
          ctx.globalAlpha = Math.max(0, particle.alpha);

          ctx.shadowBlur = 12;
          ctx.shadowColor = particle.color;

          ctx.fill();
        });
      });

      // Remove expired fireworks
      fireworks = fireworks.filter((particles) =>
        particles.some((particle) => particle.alpha > 0),
      );

      // Reset canvas effects
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      animationFrame = requestAnimationFrame(animate);
    }

    resizeCanvas();

    window.addEventListener("resize", resizeCanvas);

    animationFrame = requestAnimationFrame(animate);

    // Clean up when the component unmounts or colour changes
    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrame);
    };
  }, [accentColor]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0"
      aria-hidden="true"
    />
  );
}

export default CosmicBackground;
