'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ConciergeBell, AlertTriangle } from 'lucide-react';
import { CountdownTimer } from './countdown-timer';
import { AnimatedCheck } from '../icons/animated-check';

type Status = 'idle' | 'requested' | 'confirmed' | 'resolved';

export default function TabletView() {
  const [status, setStatus] = useState<Status>('idle');

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (status === 'requested') {
      // Simulate staff acknowledging the request after 22 seconds
      timer = setTimeout(() => {
        setStatus('confirmed');
      }, 22000);
    } else if (status === 'confirmed') {
      // Automatically reset after showing the confirmation message
      timer = setTimeout(() => {
        setStatus('idle');
      }, 10000);
    }
    return () => clearTimeout(timer);
  }, [status]);

  const handleRequestHelp = () => {
    setStatus('requested');
  };

  const handleImmediateAssistance = () => {
    setStatus('confirmed');
  }

  const renderContent = () => {
    switch (status) {
      case 'requested':
        return (
          <div
            key="requested"
            className="flex flex-col items-center justify-center text-center animate-fade-in-up"
          >
            <CountdownTimer
              duration={20}
              onComplete={() => {
                /* Countdown finished, waiting for confirmation */
              }}
            />
            <h2 className="mt-8 text-4xl font-bold tracking-tight text-foreground/90 sm:text-5xl md:text-6xl">
              Coming in a bit...
            </h2>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              We've notified our staff. Someone will be with you shortly.
            </p>
            <Button variant="link" className="mt-6 text-base text-muted-foreground" onClick={handleImmediateAssistance}>
              <AlertTriangle className="mr-2 h-5 w-5" />
              If you need help right away tap here for immediate assistance.
            </Button>
          </div>
        );
      case 'confirmed':
        return (
          <div
            key="confirmed"
            className="flex flex-col items-center justify-center text-center animate-fade-in-up"
          >
            <AnimatedCheck className="w-32 h-32 text-primary" />
            <h2 className="mt-6 text-4xl font-bold tracking-tight text-foreground/90 sm:text-5xl md:text-6xl">
              Your assistant is here!
            </h2>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              Thank you for your patience.
            </p>
          </div>
        );
      case 'idle':
      default:
        return (
          <div
            key="idle"
            className="flex flex-col items-center justify-center text-center animate-fade-in-up"
          >
            <Button
              onClick={handleRequestHelp}
              className="relative w-64 h-64 rounded-full bg-primary/20 text-primary shadow-lg transition-transform duration-300 ease-in-out hover:scale-105 hover:bg-primary/30"
              style={{ animation: 'pulse-light 2.5s infinite' }}
            >
              <div className="flex flex-col items-center">
                <ConciergeBell className="h-24 w-24" />
                <span className="mt-4 text-3xl font-bold">Need Help?</span>
              </div>
            </Button>
            <p className="mt-8 text-lg text-muted-foreground">
              Press the button to call a staff member.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="flex items-center justify-center p-4">
      {renderContent()}
    </div>
  );
}
