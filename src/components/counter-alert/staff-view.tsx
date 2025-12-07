'use client';

import { RequestCard, type HelpRequest } from './request-card';
import { useToast } from '@/hooks/use-toast';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useCollection } from '@/firebase/firestore/use-collection';
import { collection, doc, getFirestore, updateDoc } from 'firebase/firestore';
import { useFirebase } from '@/firebase/provider';
import { useEffect, useMemo, useRef } from 'react';

export default function StaffView() {
  const { toast } = useToast();
  const { app } = useFirebase();
  const firestore = useMemo(() => app && getFirestore(app), [app]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Preload the audio to avoid delays
  useEffect(() => {
    if (typeof Audio !== 'undefined') {
      audioRef.current = new Audio(
        'https://cdn.freesound.org/previews/242/242857_4284969-lq.mp3'
      );
      audioRef.current.load();
    }
  }, []);

  const requestsQuery = useMemo(() => {
    if (!firestore) return null;
    return collection(firestore, 'help-requests');
  }, [firestore]);

  const { data: requests = [], loading } =
    useCollection<HelpRequest>(requestsQuery);
  const prevRequestsRef = useRef<HelpRequest[]>([]);

  useEffect(() => {
    // Check if there are new requests with status 'new'
    const newIncomingRequests = requests.filter(
      (req) =>
        req.status === 'new' &&
        !prevRequestsRef.current.some((prevReq) => prevReq.id === req.id)
    );

    if (newIncomingRequests.length > 0) {
      // Play notification sound
      audioRef.current?.play().catch((error) => {
        // Autoplay might be blocked by the browser, we can log this if needed
        console.log('Audio play failed: ', error);
      });

      // Vibrate for notification
      if ('vibrate' in navigator) {
        navigator.vibrate([200, 100, 200, 100, 200]); // Vibrate pattern: Vibrate, Pause, Vibrate, Pause, Vibrate
      }
    }

    // Update previous requests
    prevRequestsRef.current = requests;
  }, [requests]);

  const sortedRequests = useMemo(() => {
    return [...requests].sort((a, b) => {
      const aTimestamp = a.timestamp?.toMillis() || 0;
      const bTimestamp = b.timestamp?.toMillis() || 0;
      return bTimestamp - aTimestamp;
    });
  }, [requests]);

  const handleAcknowledge = async (requestId: string) => {
    if (!firestore) return;
    const requestDoc = doc(firestore, 'help-requests', requestId);
    await updateDoc(requestDoc, { status: 'acknowledged' });
    const request = requests.find((r) => r.id === requestId);
    if (request) {
      toast({
        title: 'Request Acknowledged',
        description: `You are on your way to ${request.location}.`,
      });
    }
  };

  const handleResolve = async (requestId: string) => {
    if (!firestore) return;
    const requestDoc = doc(firestore, 'help-requests', requestId);
    await updateDoc(requestDoc, { status: 'resolved' });
  };

  const newRequests = sortedRequests.filter((req) => req.status === 'new');
  const acknowledgedRequests = sortedRequests.filter(
    (req) => req.status === 'acknowledged'
  );
  const resolvedRequests = sortedRequests.filter(
    (req) => req.status === 'resolved'
  );

  const RequestList = ({
    requests: requestList,
  }: {
    requests: HelpRequest[];
  }) => (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {requestList.map((request) => (
        <RequestCard
          key={request.id}
          request={request}
          onAcknowledge={handleAcknowledge}
          onResolve={handleResolve}
        />
      ))}
    </div>
  );

  if (loading) {
    return (
      <div className="mt-12 text-center">
        <p className="text-muted-foreground">Loading requests...</p>
      </div>
    );
  }

  return (
    <Tabs defaultValue="new" className="flex flex-col">
      <TabsList className="self-start">
        <TabsTrigger value="new">
          New
          <Badge
            variant={newRequests.length > 0 ? 'destructive' : 'secondary'}
            className="ml-2"
          >
            {newRequests.length}
          </Badge>
        </TabsTrigger>
        <TabsTrigger value="acknowledged">
          Active
          <Badge variant="secondary" className="ml-2">
            {acknowledgedRequests.length}
          </Badge>
        </TabsTrigger>
        <TabsTrigger value="resolved">Resolved</TabsTrigger>
      </TabsList>
      <TabsContent value="new" className="mt-4">
        {newRequests.length > 0 ? (
          <RequestList requests={newRequests} />
        ) : (
          <div className="mt-12 text-center">
            <p className="text-muted-foreground">No new help requests.</p>
          </div>
        )}
      </TabsContent>
      <TabsContent value="acknowledged" className="mt-4">
        {acknowledgedRequests.length > 0 ? (
          <RequestList requests={acknowledgedRequests} />
        ) : (
          <div className="mt-12 text-center">
            <p className="text-muted-foreground">No active requests.</p>
          </div>
        )}
      </TabsContent>
      <TabsContent value="resolved" className="mt-4">
        {resolvedRequests.length > 0 ? (
          <RequestList requests={resolvedRequests} />
        ) : (
          <div className="mt-12 text-center">
            <p className="text-muted-foreground">No resolved requests yet.</p>
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}
