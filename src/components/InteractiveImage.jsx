import React from 'react';
import { motion } from 'framer-motion';

const InteractiveImage = ({ imageUrl }) => {
    return (
        <div className="relative w-full max-w-2xl aspect-video rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
            <motion.img
                src={imageUrl}
                alt="Interactive"
                className="w-full h-full object-cover"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                key={imageUrl} // Triggers animation on change
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
        </div>
    );
};

export default InteractiveImage;
