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
import { useEffect, useMemo, useRef, useState } from 'react';
import { RequestCardSkeleton } from './request-card-skeleton';

export default function StaffView() {
  const { toast } = useToast();
  const { app } = useFirebase();
  const firestore = useMemo(() => app && getFirestore(app), [app]);

  const audioRefs = useRef<{ [key: string]: HTMLAudioElement }>({});

  useEffect(() => {
    if (typeof Audio !== 'undefined') {
      audioRefs.current.normal = new Audio('https://cdn.freesound.org/previews/242/242857_4284969-lq.mp3');
      audioRefs.current.normal.load();
      audioRefs.current.urgent = new Audio('https://cdn.freesound.org/previews/131/131660_2398492-lq.mp3');
      audioRefs.current.urgent.load();
    }
  }, []);

  const requestsQuery = useMemo(() => {
    if (!firestore) return null;
    return collection(firestore, 'help-requests');
  }, [firestore]);

  const { data: requests = [], loading } = useCollection<HelpRequest>(requestsQuery);
  const [prevRequestIds, setPrevRequestIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (requests.length > 0) {
      const currentRequestIds = new Set(requests.map(req => req.id));
      const newRequests = requests.filter(req => !prevRequestIds.has(req.id) && req.status === 'new');

      if (newRequests.length > 0) {
        // Check if there is at least one urgent request
        const isUrgent = newRequests.some(req => req.priority === 'urgent');
        const alertType = isUrgent ? 'urgent' : 'normal';

        // Play sound
        audioRefs.current[alertType]?.play().catch(error => {
          console.log('Audio play failed: ', error);
        });
        
        // Vibrate
        if ('vibrate' in navigator) {
          const vibrationPattern = isUrgent ? [500, 100, 500] : [200, 100, 200];
          navigator.vibrate(vibrationPattern);
        }
      }
      setPrevRequestIds(currentRequestIds);
    }
  }, [requests, prevRequestIds]);

  const sortedRequests = useMemo(() => {
    return [...requests].sort((a, b) => {
      // Prioritize 'urgent' requests first
      if (a.priority === 'urgent' && b.priority !== 'urgent') return -1;
      if (a.priority !== 'urgent' && b.priority === 'urgent') return 1;

      // Then sort by timestamp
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

  const RequestSkeletonList = () => (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {[...Array(4)].map((_, i) => (
        <RequestCardSkeleton key={i} />
      ))}
    </div>
  );

  return (
    <Tabs defaultValue="new" className="flex flex-col">
      <TabsList className="self-start">
        <TabsTrigger value="new">
          New
          <Badge
            variant={newRequests.length > 0 ? 'destructive' : 'secondary'}
            className="ml-2"
          >
            {loading ? '...' : newRequests.length}
          </Badge>
        </TabsTrigger>
        <TabsTrigger value="acknowledged">
          Active
          <Badge variant="secondary" className="ml-2">
            {loading ? '...' : acknowledgedRequests.length}
          </Badge>
        </TabsTrigger>
        <TabsTrigger value="resolved">Resolved</TabsTrigger>
      </TabsList>
      <TabsContent value="new" className="mt-4">
        {loading ? (
          <RequestSkeletonList />
        ) : newRequests.length > 0 ? (
          <RequestList requests={newRequests} />
        ) : (
          <div className="mt-12 text-center">
            <p className="text-muted-foreground">No new help requests.</p>
          </div>
        )}
      </TabsContent>
      <TabsContent value="acknowledged" className="mt-4">
       {loading ? (
          <RequestSkeletonList />
        ) : acknowledgedRequests.length > 0 ? (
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
          !loading && <div className="mt-12 text-center">
            <p className="text-muted-foreground">No resolved requests yet.</p>
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}
