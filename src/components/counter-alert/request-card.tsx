'use client';

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BellRing, Check, CheckCheck, Send } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import type { Timestamp } from 'firebase/firestore';

export type HelpRequest = {
  id: string;
  location: string;
  timestamp: Timestamp;
  status: 'new' | 'acknowledged' | 'resolved';
};

type RequestCardProps = {
  request: HelpRequest;
  onAcknowledge: (id: string) => void;
  onResolve: (id: string) => void;
};

export function RequestCard({ request, onAcknowledge, onResolve }: RequestCardProps) {
  const timeAgo = request.timestamp ? formatDistanceToNow(request.timestamp.toDate(), { addSuffix: true }) : 'just now';

  const statusConfig = {
    new: {
      variant: 'destructive',
      text: 'New',
      icon: <BellRing className="mr-2 h-4 w-4" />,
      cardClass: 'border-primary bg-primary/5 shadow-lg shadow-primary/10',
    },
    acknowledged: {
      variant: 'default',
      text: 'Acknowledged',
      icon: <Check className="mr-2 h-4 w-4" />,
      cardClass: 'bg-card',
    },
    resolved: {
      variant: 'secondary',
      text: 'Resolved',
      icon: <CheckCheck className="mr-2 h-4 w-4" />,
      cardClass: 'bg-muted/50 border-dashed',
    },
  };

  const currentStatus = statusConfig[request.status];

  return (
    <Card className={cn('flex flex-col transition-all', currentStatus.cardClass)}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="font-bold text-lg">{request.location}</span>
          <Badge variant={currentStatus.variant} className="capitalize">
            {currentStatus.icon}
            {currentStatus.text}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-sm text-muted-foreground">{timeAgo}</p>
      </CardContent>
      <CardFooter>
        {request.status === 'new' && (
          <Button
            className="w-full"
            onClick={() => onAcknowledge(request.id)}
          >
            <Send className="mr-2 h-4 w-4" />
            Acknowledge
          </Button>
        )}
        {request.status === 'acknowledged' && (
            <Button
              className="w-full"
              variant="secondary"
              onClick={() => onResolve(request.id)}
            >
              <CheckCheck className="mr-2 h-4 w-4" />
              Mark as Resolved
            </Button>
        )}
        {request.status === 'resolved' && (
           <p className="text-sm text-muted-foreground w-full text-center">Completed.</p>
        )}
      </CardFooter>
    </Card>
  );
}
