import React, { useState, useEffect } from 'react';

const TypewriterText = ({
    text = 'LOCKET ONION',
    typingSpeed = 120,
    className = ''
}) => {
    const [displayedText, setDisplayedText] = useState('');
    const [isComplete, setIsComplete] = useState(false);

    useEffect(() => {
        if (displayedText.length < text.length) {
            const timer = setTimeout(() => {
                setDisplayedText(text.substring(0, displayedText.length + 1));
            }, typingSpeed);
            return () => clearTimeout(timer);
        } else {
            setIsComplete(true);
        }
    }, [displayedText, text, typingSpeed]);

    return (
        <span className={`${className} inline-block`}>
            {displayedText}
            <span className={`ml-1 text-sky-500 ${isComplete ? 'animate-pulse' : ''}`}>|</span>
        </span>
    );
};

export default TypewriterText;
