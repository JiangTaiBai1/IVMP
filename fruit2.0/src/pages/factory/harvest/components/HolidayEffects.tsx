import React, { useEffect, useRef, useState } from 'react';
import './HolidayEffects.css';

type HolidayType = 'christmas' | 'spring-festival' | 'none';

interface HolidayEffectsProps {
    type?: HolidayType;
    enabled?: boolean;
}

const HolidayEffects: React.FC<HolidayEffectsProps> = ({
    type = 'none',
    enabled = true,
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationRef = useRef<number>();
    const [currentHoliday, setCurrentHoliday] = useState<HolidayType>(type);

    useEffect(() => {
        // Auto-detect holiday based on date
        if (type === 'none') {
            const now = new Date();
            const month = now.getMonth() + 1;
            const day = now.getDate();

            // Christmas: December
            if (month === 12 && day >= 20 && day <= 26) {
                setCurrentHoliday('christmas');
            }
            // Spring Festival: January-February (simplified detection)
            else if ((month === 1 && day >= 20) || (month === 2 && day <= 20)) {
                setCurrentHoliday('spring-festival');
            }
        } else {
            setCurrentHoliday(type);
        }
    }, [type]);

    useEffect(() => {
        if (!enabled || currentHoliday === 'none') return;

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

        interface Particle {
            x: number;
            y: number;
            size: number;
            speedY: number;
            speedX: number;
            rotation: number;
            rotationSpeed: number;
            opacity: number;
            emoji: string;
        }

        const particles: Particle[] = [];
        const particleCount = currentHoliday === 'christmas' ? 50 : 30;

        const emojis = currentHoliday === 'christmas'
            ? ['❄️', '🎄', '🎅', '🎁', '⛄']
            : ['🏮', '🧧', '🎊', '🎆', '🐉'];

        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height - canvas.height,
                size: Math.random() * 20 + 15,
                speedY: Math.random() * 2 + 1,
                speedX: (Math.random() - 0.5) * 1,
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 3,
                opacity: Math.random() * 0.5 + 0.3,
                emoji: emojis[Math.floor(Math.random() * emojis.length)],
            });
        }

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach((particle) => {
                particle.y += particle.speedY;
                particle.x += particle.speedX;
                particle.rotation += particle.rotationSpeed;

                if (particle.y > canvas.height + 50) {
                    particle.y = -50;
                    particle.x = Math.random() * canvas.width;
                }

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
    }, [enabled, currentHoliday]);

    if (!enabled || currentHoliday === 'none') return null;

    return (
        <canvas
            ref={canvasRef}
            className={`holiday-effects ${currentHoliday}`}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 1,
            }}
        />
    );
};

export default HolidayEffects;