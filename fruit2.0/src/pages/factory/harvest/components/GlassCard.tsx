import React, { useState } from 'react';
import './GlassCard.css';

interface GlassCardProps {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
    hoverable?: boolean;
    flippable?: boolean;
    frontContent?: React.ReactNode;
    backContent?: React.ReactNode;
}

const GlassCard: React.FC<GlassCardProps> = ({
    children,
    className = '',
    onClick,
    hoverable = true,
    flippable = false,
    frontContent,
    backContent,
}) => {
    const [isFlipped, setIsFlipped] = useState(false);

    const handleClick = () => {
        if (flippable) {
            setIsFlipped(!isFlipped);
        }
        onClick?.();
    };

    if (flippable && frontContent && backContent) {
        return (
            <div
                className={`glass-card-container ${className}`}
                onClick={handleClick}
            >
                <div className={`glass-card-flipper ${isFlipped ? 'flipped' : ''}`}>
                    <div className="glass-card-front">
                        {frontContent}
                    </div>
                    <div className="glass-card-back">
                        {backContent}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div
            className={`glass-card ${hoverable ? 'hoverable' : ''} ${className}`}
            onClick={handleClick}
        >
            {children}
        </div>
    );
};

export default GlassCard;