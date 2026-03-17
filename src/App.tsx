/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useRef, useState } from 'react';
import { motion, useSpring, useScroll, useTransform } from 'framer-motion';
import { Plane } from './components/Plane';
import { styles } from './styles';

const PHOTO_URLS = Array.from({ length: 23 }, (_, i) => `https://picsum.photos/seed/heritage${i + 1}/400/600`);

export default function HeritageCarousel() {
    const { scrollY } = useScroll();

    // Smooth the raw scroll
    const smoothScroll = useSpring(scrollY, {
        stiffness: 80,
        damping: 20,
        mass: 0.5
    });

    // 400px of scroll = 1 card movement
    const activeIndex = useTransform(smoothScroll, (v) => v / 400);
    
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    return (
        <div style={styles.app.container}>
            {/* Extremely long scrollable area for "infinite" feel */}
            <div style={{ height: '20000vh', width: '1px', pointerEvents: 'none' }} />

            <motion.div 
                style={{
                    ...styles.app.motionContainer,
                    pointerEvents: 'none'
                }}
            >
                {/* Clean minimalist interface */}
                <div style={{ ...styles.app.header, pointerEvents: 'auto' }}>
                    <div style={styles.app.title}>HERITAGE</div>
                    <div style={styles.app.subtitle}>
                        FW 25/26 — COLLECTION ({PHOTO_URLS.length})
                    </div>
                </div>
                <div style={styles.app.scrollHint}>scroll to surf</div>
                
                <div style={styles.app.perspectiveContainer}>
                    <div style={styles.app.planeWrapper}>
                        {PHOTO_URLS.map((_, i) => (
                            <Plane
                                key={i}
                                index={i}
                                total={PHOTO_URLS.length}
                                activeIndex={activeIndex}
                                isHovered={hoveredIndex === i}
                                onHoverStart={() => setHoveredIndex(i)}
                                onHoverEnd={() => setHoveredIndex(null)}
                            />
                        ))}
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
