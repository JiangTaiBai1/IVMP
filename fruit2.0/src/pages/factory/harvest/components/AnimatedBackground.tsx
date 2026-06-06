import React, { useEffect, useRef } from 'react';
import './AnimatedBackground.css';

interface Particle {
    x: number;
    y: number;
    size: number;
    speedX: number;
    speedY: number;
    rotation: number;
    rotationSpeed: number;
    emoji: string;
    opacity: number;
}

const AnimatedBackground: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const particlesRef = useRef<Particle[]>([]);
    const animationRef = useRef<number>();

    const emojis = ['🍎', '🍊', '🍋', '🍇', '🍓', '🫐', '🍑', '🍒', '🥝', '🍅', '🥭', '🍍', '🍌', '🍉', '🍈', '🍐'];
    const leaves = ['🍃', '🌿', '🍂', '🌱'];

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        // Initialize particles
        const initParticles = () => {
            particlesRef.current = [];
            const particleCount = Math.min(25, Math.floor(window.innerWidth / 60));
            
            for (let i = 0; i < particleCount; i++) {
                const isFruit = Math.random() > 0.3;
                particlesRef.current.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    size: Math.random() * 20 + 15,
                    speedX: (Math.random() - 0.5) * 0.8,
                    speedY: Math.random() * 0.5 + 0.2,
                    rotation: Math.random() * 360,
                    rotationSpeed: (Math.random() - 0.5) * 2,
                    emoji: isFruit ? emojis[Math.floor(Math.random() * emojis.length)] : leaves[Math.floor(Math.random() * leaves.length)],
                    opacity: Math.random() * 0.4 + 0.3,
                });
            }
        };

        initParticles();

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particlesRef.current.forEach((particle) => {
                // Update position
                particle.x += particle.speedX;
                particle.y += particle.speedY;
                particle.rotation += particle.rotationSpeed;

                // Wrap around screen
                if (particle.x > canvas.width + 50) particle.x = -50;
                if (particle.x < -50) particle.x = canvas.width + 50;
                if (particle.y > canvas.height + 50) particle.y = -50;

                // Draw particle
                ctx.save();
                ctx.globalAlpha = particle.opacity;
                ctx.translate(particle.x, particle.y);
                ctx.rotate((particle.rotation * Math.PI) / 180);
                ctx.font = `${particle.size}px Arial`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(particle.emoji, 0, 0);
                ctx.restore();
            });

            animationRef.current = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="animated-background"
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 0,
            }}
        />
    );
};

export default AnimatedBackground;