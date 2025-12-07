'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { ConciergeBell, AlertTriangle } from 'lucide-react';
import { CountdownTimer } from './countdown-timer';
import { AnimatedCheck } from '../icons/animated-check';
import {
  addDoc,
  collection,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  doc,
  updateDoc,
} from 'firebase/firestore';
import { useFirebase } from '@/firebase/provider';
import type { HelpRequest } from './request-card';

type Status = 'idle' | 'requested' | 'confirmed' | 'resolved' | 'waiting';
type Priority = 'normal' | 'urgent';

export default function TabletView() {
  const [status, setStatus] = useState<Status>('idle');
  const [requestId, setRequestId] = useState<string | null>(null);

  const { app } = useFirebase();
  const firestore = useMemo(() => app && getFirestore(app), [app]);

  useEffect(() => {
    if (!firestore || !requestId) return;

    const unsub = onSnapshot(doc(firestore, 'help-requests', requestId), (doc) => {
      const request = doc.data() as HelpRequest;
      if (request?.status === 'acknowledged') {
        setStatus('confirmed');
      }
      if (request?.status === 'resolved') {
        setStatus('resolved');
      }
    });

    return () => unsub();
  }, [firestore, requestId]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (status === 'confirmed' || status === 'resolved') {
      const resetTime = status === 'confirmed' ? 10000 : 5000;
      timer = setTimeout(() => {
        setStatus('idle');
        setRequestId(null);
      }, resetTime);
    }
    return () => clearTimeout(timer);
  }, [status]);

  const createHelpRequest = async (priority: Priority) => {
    if (!firestore) return;
    setStatus('requested');
    try {
      const docRef = await addDoc(collection(firestore, 'help-requests'), {
        location: `Counter ${Math.floor(Math.random() * 5) + 1}`,
        timestamp: serverTimestamp(),
        status: 'new',
        priority: priority,
      });
      setRequestId(docRef.id);
      return docRef.id;
    } catch (e) {
      console.error('Error adding document: ', e);
      setStatus('idle');
      return null;
    }
  };
  
  const handleRequestHelp = () => {
    createHelpRequest('normal');
  };

  const handleImmediateAssistance = async () => {
    if (!firestore) return;
    if (requestId) {
      // If a 'normal' request is already in flight, upgrade it to 'urgent'
      const requestDoc = doc(firestore, 'help-requests', requestId);
      await updateDoc(requestDoc, { priority: 'urgent' });
    } else {
      // Otherwise, create a new 'urgent' request
      await createHelpRequest('urgent');
    }
    // We can show immediate confirmation for urgent requests
    setStatus('confirmed');
  };

  const renderContent = () => {
    switch (status) {
      case 'requested':
        return (
          <div
            key="requested"
            className="flex flex-col items-center justify-center text-center animate-fade-in-up"
          >
            <CountdownTimer
              duration={60}
              onComplete={() => {
                if (status === 'requested') {
                  setStatus('waiting');
                }
              }}
            />
            <h2 className="mt-8 text-4xl font-bold tracking-tight text-foreground/90 sm:text-5xl md:text-6xl">
              Coming in a bit...
            </h2>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              We've notified our staff. Someone will be with you shortly.
            </p>
            <Button
              variant="outline"
              size="lg"
              className="mt-8 border-primary text-primary hover:bg-primary/5 hover:text-primary"
              onClick={handleImmediateAssistance}
            >
              <AlertTriangle className="mr-2 h-5 w-5" />
              Need help right away?
            </Button>
          </div>
        );
      case 'waiting':
        return (
          <div
            key="waiting"
            className="flex flex-col items-center justify-center text-center animate-fade-in-up"
          >
            <ConciergeBell className="w-32 h-32 text-primary animate-pulse" />
            <h2 className="mt-6 text-4xl font-bold tracking-tight text-foreground/90 sm:text-5xl md:text-6xl">
              Waiting for assistance
            </h2>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              Thank you for your patience. A staff member is being located.
            </p>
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
              Assistant on the way!
            </h2>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              Our staff has acknowledged your request.
            </p>
          </div>
        );
      case 'resolved':
        return (
          <div
            key="resolved"
            className="flex flex-col items-center justify-center text-center animate-fade-in-up"
          >
            <AnimatedCheck className="w-32 h-32 text-primary" />
            <h2 className="mt-6 text-4xl font-bold tracking-tight text-foreground/90 sm:text-5xl md:text-6xl">
              All set!
            </h2>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              We hope you found the help you needed.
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
    <div className="flex items-center justify-center p-4">{renderContent()}</div>
  );
}
