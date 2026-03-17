import React, { useEffect } from 'react';
import { motion, useSpring, useTransform, MotionValue, useMotionTemplate, useVelocity } from 'framer-motion';
import { styles } from '../styles';

const PHOTO_URLS = Array.from({ length: 23 }, (_, i) => `https://picsum.photos/seed/heritage${i + 1}/400/600`);
const LABELS = [
    "Afterglow", "Drift Frame", "Peripheral", "Standstill", 
    "Threshold", "Windowline", "Reflection", "Passerby", 
    "Insulation", "Motion Blur", "Backlight", "Transit Light", 
    "Through Glass", "Velocity", "Crossing", "Upward Light"
];

interface PlaneProps {
    index: number;
    total: number;
    activeIndex: MotionValue<number>;
    isHovered: boolean;
    onHoverStart: () => void;
    onHoverEnd: () => void;
}

export const Plane: React.FC<PlaneProps> = ({ index, total, activeIndex, isHovered, onHoverStart, onHoverEnd }) => {
    const hoverSpring = useSpring(0, { stiffness: 400, damping: 25 });
    
    // Mouse position for tilt
    const mouseX = useSpring(0, { stiffness: 300, damping: 30 });
    const mouseY = useSpring(0, { stiffness: 300, damping: 30 });

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const x = (e.clientX - rect.left) / width - 0.5;
        const y = (e.clientY - rect.top) / height - 0.5;
        mouseX.set(x);
        mouseY.set(y);
    };

    const handleMouseLeave = () => {
        mouseX.set(0);
        mouseY.set(0);
        onHoverEnd();
    };
    
    // Scroll velocity for bouncy effect
    const velocity = useVelocity(activeIndex);
    
    // Map absolute velocity to a lift value (max 40px)
    const bounceValue = useTransform(velocity, (v) => {
        return Math.min(Math.abs(v) * 80, 40);
    });
    
    const bounceSpring = useSpring(bounceValue, { stiffness: 300, damping: 20 });

    useEffect(() => {
        hoverSpring.set(isHovered ? 1 : 0);
    }, [isHovered, hoverSpring]);

    // User provided setup
    const spacing = 180;
    const scaleStep = 0.06;
    const maxVisible = 8;

    // Distance from active card with infinite wrapping
    const offset = useTransform(activeIndex, (v: number) => {
        const wrappedActive = ((v % total) + total) % total;
        let diff = index - wrappedActive;
        if (diff > total / 2) diff -= total;
        if (diff < -total / 2) diff += total;
        return diff;
    });

    // Clamp range
    const clamped = useTransform(offset, (v: number) => 
        Math.max(-maxVisible, Math.min(maxVisible, v))
    );

    // Position (Diagonal) with Hover Offset and Scroll Bounce
    const x = useTransform(clamped, (v: number) => v * spacing);
    const y = useTransform([clamped, hoverSpring, bounceSpring], ([v, h, b]) => {
        const baseY = -(v as number) * spacing * 0.5 - 100;
        const hoverOffset = (h as number) * -40;
        
        // Bounce weight: stronger in the middle (Gaussian-like)
        const dist = Math.abs(v as number);
        const bounceWeight = Math.max(0, 1 - dist / 3); // Only middle ~3 cards
        const bounceOffset = (b as number) * -bounceWeight;
        
        return baseY + hoverOffset + bounceOffset;
    });

    // Scale
    const scale = useTransform([clamped, hoverSpring], ([v, h]) => {
        const baseScale = 1 - Math.abs(v as number) * scaleStep;
        const hoverScale = (h as number) * 0.1; // 10% boost
        return baseScale + hoverScale;
    });

    // Opacity
    const opacity = 1;

    // Dynamic zIndex for linear stacking (left-side cards on top)
    const zIndex = useTransform(clamped, (v: number) => Math.floor(100 - v));

    // Combine into 3D transform with linear depth (descending)
    const z = useTransform(clamped, (v: number) => -v * 20);
    
    // 3D Rotations
    const rotateX = useTransform(mouseY, (v) => v * -20 - 10); // Tilt based on mouse + base offset
    const rotateY = useTransform([mouseX, clamped], ([mx, c]) => {
        const tilt = (mx as number) * 20;
        const carouselRotation = (c as number) * -5; // Subtle rotation based on position
        return tilt + carouselRotation - 24; // Base offset
    });

    const transform = useMotionTemplate`translate3d(${x}px, ${y}px, ${z}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(0deg)`;

    const label = LABELS[index % LABELS.length];

    const overlayOpacity = useTransform(hoverSpring, [0, 1], [0.4, 0]);

    return (
        <motion.div
            style={{
                ...styles.plane.container,
                pointerEvents: 'auto',
                scale,
                opacity,
                zIndex,
                transform,
                perspective: '1000px', // Local perspective for tilt
            }}
            onHoverStart={onHoverStart}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
        >
            <div style={{...styles.plane.imageWrapper, transformStyle: 'preserve-3d'}}>
                <img src={PHOTO_URLS[index % PHOTO_URLS.length]} alt={`Plane ${index}`} style={styles.plane.image} draggable={false} referrerPolicy="no-referrer" />
                <motion.div 
                    style={{
                        ...styles.plane.overlay,
                        opacity: overlayOpacity
                    }} 
                />
            </div>
            <div style={{...styles.plane.index, transform: 'translateZ(20px)'}}>{String(index + 1).padStart(2, "0")}</div>
            {isHovered && (
                <motion.div style={{...styles.plane.hoverInfo, transform: 'translateZ(60px)'}} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                    <motion.div style={styles.plane.line} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} exit={{ scaleX: 0 }} transition={{ duration: 0.3, ease: "easeOut" }} />
                    <motion.div 
                        style={styles.plane.label}
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                    >
                        {label.split('').map((char, i) => (
                            <motion.span
                                key={i}
                                variants={{
                                    hidden: { opacity: 0, y: 10 },
                                    visible: { 
                                        opacity: 0.8, 
                                        y: 0,
                                        transition: { delay: i * 0.02, duration: 0.3 }
                                    }
                                }}
                                style={{ display: 'inline-block' }}
                            >
                                {char === ' ' ? '\u00A0' : char}
                            </motion.span>
                        ))}
                    </motion.div>
                </motion.div>
            )}
        </motion.div>
    );
}
