import { useState, useEffect } from 'react';

interface UseTypingEffectProps {
    text: string;
    speed?: number; // 타이핑 청크삭제 (ms)
    enabled?: boolean; // 타이핑 효과 활성화 여부
}

export const useTypingEffect = ({ 
    text, 
    speed = 30, 
    enabled = true 
}: UseTypingEffectProps) => {
    const [displayedText, setDisplayedText] = useState('');
    const [isTyping, setIsTyping] = useState(false);

    useEffect(() => {
        if (!enabled || !text) {
            setDisplayedText(text);
            setIsTyping(false);
            return;
        }

        setDisplayedText('');
        setIsTyping(true);
        
        let currentIndex = 0;
        const interval = setInterval(() => {
            if (currentIndex < text.length) {
                setDisplayedText(text.slice(0, currentIndex + 1));
                currentIndex++;
            } else {
                setIsTyping(false);
                clearInterval(interval);
            }
        }, speed);

        return () => clearInterval(interval);
    }, [text, speed, enabled]);

    return { displayedText, isTyping };
};

