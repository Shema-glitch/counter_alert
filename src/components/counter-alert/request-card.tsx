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
import { AlertTriangle, BellRing, Check, CheckCheck, Send } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import type { Timestamp } from 'firebase/firestore';

export type HelpRequest = {
  id: string;
  location: string;
  timestamp: Timestamp;
  status: 'new' | 'acknowledged' | 'resolved';
  priority: 'normal' | 'urgent';
};

type RequestCardProps = {
  request: HelpRequest;
  onAcknowledge: (id: string) => void;
  onResolve: (id: string) => void;
};

export function RequestCard({
  request,
  onAcknowledge,
  onResolve,
}: RequestCardProps) {
  const timeAgo = request.timestamp
    ? formatDistanceToNow(request.timestamp.toDate(), { addSuffix: true })
    : 'just now';

  const isUrgent = request.priority === 'urgent';

  const statusConfig = {
    new: {
      variant: isUrgent ? 'destructive' : 'default',
      text: 'New',
      icon: <BellRing className="mr-2 h-4 w-4" />,
      cardClass: isUrgent
        ? 'border-destructive bg-destructive/5 shadow-lg shadow-destructive/20 animate-pulse'
        : 'border-primary bg-primary/5 shadow-lg shadow-primary/10',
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
      cardClass: 'bg-muted/50 border-dashed opacity-50',
    },
  };

  const currentStatus = statusConfig[request.status];

  return (
    <Card
      className={cn(
        'flex flex-col transition-all',
        currentStatus.cardClass
      )}
    >
      <CardHeader>
        <CardTitle className="flex items-start justify-between">
          <span className="text-2xl font-bold">{request.location}</span>
          <div className="flex shrink-0 items-center gap-2">
            {isUrgent && request.status === 'new' && (
              <Badge variant="destructive" className="capitalize">
                <AlertTriangle className="mr-2 h-4 w-4" />
                Urgent
              </Badge>
            )}
            <Badge variant={currentStatus.variant} className="capitalize">
              {currentStatus.icon}
              {currentStatus.text}
            </Badge>
          </div>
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
            variant={isUrgent ? 'destructive' : 'default'}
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
          <p className="w-full text-center text-sm text-muted-foreground">
            Completed.
          </p>
        )}
      </CardFooter>
    </Card>
  );
}
