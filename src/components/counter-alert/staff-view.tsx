'use client';

import { useState, useEffect } from 'react';
import { RequestCard, type HelpRequest } from './request-card';
import { useToast } from '@/hooks/use-toast';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

const initialRequests: HelpRequest[] = [
  {
    id: '1',
    location: 'Counter 3',
    timestamp: new Date(Date.now() - 2 * 60 * 1000),
    status: 'new',
  },
  {
    id: '2',
    location: 'Fitting Room 1',
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
    status: 'new',
  },
  {
    id: '3',
    location: 'Electronics Dept',
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    status: 'acknowledged',
  },
  {
    id: '4',
    location: 'Customer Service Desk',
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    status: 'resolved',
  },
];

export default function StaffView() {
  const [requests, setRequests] = useState<HelpRequest[]>(initialRequests);
  const { toast } = useToast();

  useEffect(() => {
    // Simulate receiving a new request every 30 seconds
    const interval = setInterval(() => {
      const newRequest: HelpRequest = {
        id: `r${Date.now()}`,
        location: `Aisle ${Math.floor(Math.random() * 10) + 1}`,
        timestamp: new Date(),
        status: 'new',
      };
      setRequests((prev) => [newRequest, ...prev]);
      toast({
        title: 'New Help Request',
        description: `Assistance needed at ${newRequest.location}.`,
      });
    }, 30000);

    return () => clearInterval(interval);
  }, [toast]);

  const handleAcknowledge = (requestId: string) => {
    setRequests((prevRequests) =>
      prevRequests.map((req) =>
        req.id === requestId ? { ...req, status: 'acknowledged' } : req
      )
    );
    const request = requests.find((r) => r.id === requestId);
    if (request) {
      toast({
        title: 'Request Acknowledged',
        description: `You are on your way to ${request.location}.`,
      });
    }
  };

  const handleResolve = (requestId: string) => {
    setRequests((prevRequests) =>
      prevRequests.map((req) =>
        req.id === requestId ? { ...req, status: 'resolved' } : req
      )
    );
  };

  const newRequests = requests.filter((req) => req.status === 'new');
  const acknowledgedRequests = requests.filter(
    (req) => req.status === 'acknowledged'
  );
  const resolvedRequests = requests.filter(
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
