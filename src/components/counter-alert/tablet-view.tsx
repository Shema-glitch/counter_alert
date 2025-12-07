'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Dumbbell, AlertTriangle, UserCheck } from 'lucide-react';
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
import Image from 'next/image';

type Status = 'idle' | 'requested' | 'confirmed' | 'resolved' | 'waiting';
type Priority = 'normal' | 'urgent';

export default function TabletView() {
  const [status, setStatus] = useState<Status>('idle');
  const [requestId, setRequestId] = useState<string | null>(null);

  const { app } = useFirebase();
  const firestore = useMemo(() => app && getFirestore(app), [app]);

  useEffect(() => {
    if (!firestore || !requestId) return;

    const unsub = onSnapshot(
      doc(firestore, 'help-requests', requestId),
      (doc) => {
        const request = doc.data() as HelpRequest;
        if (!doc.exists() || !request) return;

        if (request.status === 'acknowledged') {
          setStatus('confirmed');
        }
        if (request.status === 'resolved') {
          setStatus('resolved');
        }
      }
    );

    return () => unsub();
  }, [firestore, requestId]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (status === 'resolved' && requestId) {
      timer = setTimeout(() => {
        setStatus('idle');
        setRequestId(null);
      }, 5000);
    }
    return () => clearTimeout(timer);
  }, [status, requestId]);

  const createHelpRequest = async (priority: Priority) => {
    if (!firestore) return null;
    try {
      const docRef = await addDoc(collection(firestore, 'help-requests'), {
        location: `Member at ${
          ['Reception', 'Weights Floor', 'Cardio Zone', 'Studio 1', 'Changing Room'][Math.floor(Math.random() * 5)]
        }`,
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

  const handleRequestHelp = async () => {
    setStatus('requested');
    await createHelpRequest('normal');
  };

  const handleImmediateAssistance = async () => {
    if (!firestore) return;
    setStatus('requested'); // Re-trigger countdown/waiting UI
    if (requestId) {
      const requestDoc = doc(firestore, 'help-requests', requestId);
      await updateDoc(requestDoc, { priority: 'urgent' });
    } else {
      await createHelpRequest('urgent');
    }
  };

  const handleCancelRequest = async () => {
    if (requestId && firestore) {
      // We'll mark as resolved to take it out of the queue
      const requestDoc = doc(firestore, 'help-requests', requestId);
      await updateDoc(requestDoc, { status: 'resolved' });
    }
    setStatus('idle');
    setRequestId(null);
  };

  const renderContent = () => {
    switch (status) {
      case 'requested':
        return (
          <div
            key="requested"
            className="flex flex-col items-center justify-center text-center animate-fade-in-up"
          >
            <Image
              src="/images/sogo_2(1).png"
              alt="SOHO Fitness Logo"
              width={100}
              height={70}
              className="mb-8"
            />
            <CountdownTimer
              duration={20}
              onComplete={() => setStatus('waiting')}
            />
            <h2 className="mt-8 text-4xl font-bold tracking-tight uppercase sm:text-5xl md:text-6xl">
              Request Sent
            </h2>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              We've notified our staff. Someone will be with you shortly.
            </p>
            <Button
              variant="outline"
              size="lg"
              className="mt-8 border-primary text-primary bg-transparent hover:bg-primary/10"
              onClick={handleImmediateAssistance}
            >
              <AlertTriangle className="mr-2 h-5 w-5" />
              Need help right away?
            </Button>
             <Button variant="link" onClick={handleCancelRequest} className="mt-4 text-muted-foreground">Cancel Request</Button>
          </div>
        );
      case 'waiting':
        return (
          <div
            key="waiting"
            className="flex flex-col items-center justify-center text-center animate-fade-in-up"
          >
            <Image
              src="/images/sogo_2(1).png"
              alt="SOHO Fitness Logo"
              width={100}
              height={70}
              className="mb-8"
            />
            <UserCheck className="w-32 h-32 text-primary animate-pulse" />
            <h2 className="mt-6 text-4xl font-bold tracking-tight uppercase sm:text-5xl md:text-6xl">
              Waiting for assistance
            </h2>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              Thank you for your patience. A team member is being located.
            </p>
            <Button
              variant="destructive"
              size="lg"
              className="mt-8"
              onClick={handleImmediateAssistance}
            >
              <AlertTriangle className="mr-2 h-5 w-5" />
              This is taking too long
            </Button>
            <Button variant="link" onClick={handleCancelRequest} className="mt-4 text-muted-foreground">Cancel Request</Button>
          </div>
        );
      case 'confirmed':
        return (
          <div
            key="confirmed"
            className="flex flex-col items-center justify-center text-center animate-fade-in-up"
          >
             <Image
              src="/images/sogo_2(1).png"
              alt="SOHO Fitness Logo"
              width={100}
              height={70}
              className="mb-8"
            />
            <AnimatedCheck className="w-32 h-32 text-primary" />
            <h2 className="mt-6 text-4xl font-bold tracking-tight uppercase sm:text-5xl md:text-6xl">
              Help is on the way!
            </h2>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              A SOHO team member has acknowledged your request.
            </p>
          </div>
        );
      case 'resolved':
        return (
          <div
            key="resolved"
            className="flex flex-col items-center justify-center text-center animate-fade-in-up"
          >
             <Image
              src="/images/sogo_2(1).png"
              alt="SOHO Fitness Logo"
              width={100}
              height={70}
              className="mb-8"
            />
            <AnimatedCheck className="w-32 h-32 text-primary" />
            <h2 className="mt-6 text-4xl font-bold tracking-tight uppercase sm:text-5xl md:text-6xl">
              All set!
            </h2>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              Enjoy your workout!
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
            <Image
              src="/images/sogo_2(1).png"
              alt="SOHO Fitness Logo"
              width={100}
              height={70}
              className="mb-8"
            />
            <Button
              onClick={handleRequestHelp}
              className="relative w-80 h-80 rounded-full bg-primary text-primary-foreground shadow-lg transition-transform duration-300 ease-in-out hover:scale-105 hover:bg-primary/90"
              style={{ animation: 'pulse-light 2.5s infinite' }}
            >
              <div className="flex flex-col items-center">
                <Dumbbell className="h-56 w-56" />
                <span className="mt-4 text-4xl font-bold uppercase">Need Help?</span>
              </div>
            </Button>
            <p className="mt-8 text-lg text-muted-foreground">
              Press the button to call a team member.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="relative flex flex-col h-full w-full items-center justify-center p-4">
      {renderContent()}
    </div>
  );
}
