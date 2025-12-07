'use client';

import { useState, useEffect } from 'react';
import { RequestCard, type HelpRequest } from './request-card';
import { useToast } from '@/hooks/use-toast';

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

  const newRequests = requests.filter(req => req.status === 'new');
  const otherRequests = requests.filter(req => req.status !== 'new');

  return (
    <div className="grid gap-6">
      <div>
        <h2 className="text-xl font-bold mb-4">New Requests</h2>
        {newRequests.length > 0 ? (
           <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
             {newRequests.map((request) => (
              <RequestCard key={request.id} request={request} onAcknowledge={handleAcknowledge} onResolve={handleResolve} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 px-4 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground">No new help requests at the moment.</p>
          </div>
        )}
      </div>
       <div>
        <h2 className="text-xl font-bold mb-4">Active & Resolved</h2>
         <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {otherRequests.map((request) => (
            <RequestCard key={request.id} request={request} onAcknowledge={handleAcknowledge} onResolve={handleResolve}/>
          ))}
        </div>
      </div>
    </div>
  );
}
