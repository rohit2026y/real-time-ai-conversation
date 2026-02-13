import React from 'react';
import { motion } from 'framer-motion';

const AudioVisualizer = ({ isActive, mode }) => {
    // mode: 'listening' | 'speaking' | 'idle'

    const barCount = 5;
    const bars = Array.from({ length: barCount });

    const variants = {
        idle: { height: 10, opacity: 0.3 },
        active: (i) => ({
            height: [10, 40, 10],
            opacity: 1,
            transition: {
                repeat: Infinity,
                duration: 0.5,
                delay: i * 0.1,
                ease: "easeInOut"
            }
        })
    };

    return (
        <div className="flex gap-2 items-center justify-center h-16">
            {bars.map((_, i) => (
                <motion.div
                    key={i}
                    className={`w-3 rounded-full ${mode === 'speaking' ? 'bg-blue-500' : 'bg-green-500'}`}
                    variants={variants}
                    initial="idle"
                    animate={isActive ? "active" : "idle"}
                    custom={i}
                />
            ))}
        </div>
    );
};

export default AudioVisualizer;
