'use client';

import { useState, useEffect } from 'react';

type CountdownTimerProps = {
  duration: number;
  onComplete: () => void;
};

export function CountdownTimer({ duration, onComplete }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const progress = ((duration - timeLeft) / duration) * circumference;

  useEffect(() => {
    if (timeLeft <= 0) {
      onComplete();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prevTime) => prevTime - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, onComplete]);

  return (
    <div className="relative flex h-52 w-52 items-center justify-center">
      <svg className="absolute h-full w-full" width="160" height="160" viewBox="0 0 160 160">
        <circle
          stroke="hsl(var(--primary) / 0.1)"
          fill="transparent"
          strokeWidth="10"
          r={radius}
          cx="80"
          cy="80"
        />
        <circle
          className="transform -rotate-90 origin-center"
          stroke="hsl(var(--primary))"
          fill="transparent"
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={progress}
          strokeLinecap="round"
          r={radius}
          cx="80"
          cy="80"
          style={{ transition: 'stroke-dashoffset 1s linear' }}
        />
      </svg>
      <span className="text-6xl font-bold tabular-nums text-primary">
        {timeLeft}
      </span>
    </div>
  );
}
