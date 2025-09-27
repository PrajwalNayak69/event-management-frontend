'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ErrorMessage } from '@/components/ErrorMessage';
import { Pagination } from '@/components/Pagination';
import { fetchEvents, deleteEvent, handleApiError, Event, PaginatedResponse } from '@/services/api';
import { formatToLocalTime } from '@/utils/dateUtils';
import { Eye, Edit, Trash2, MapPin, Clock, Users } from 'lucide-react';

/**
 * Event List Page (Home Page) - Displays all events with pagination
 * Features:
 * - Paginated event listing
 * - View, edit, and delete actions for each event
 * - Local timezone conversion for dates
 * - Loading and error states
 * - Responsive card layout
 */
export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    lastPage: 1,
    total: 0,
    perPage: 10,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingEventId, setDeletingEventId] = useState<number | null>(null);

  // Load events on component mount and when page changes
  useEffect(() => {
    loadEvents(1);
  }, []);

  /**
   * Fetches events from the API for the specified page
   */
  const loadEvents = async (page: number) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response: PaginatedResponse<Event> = await fetchEvents(page);
      
      setEvents(response.data);
      setPagination({
        currentPage: response.current_page,
        lastPage: response.last_page,
        total: response.total,
        perPage: response.per_page,
      });
    } catch (err) {
      const apiError = handleApiError(err);
      setError(apiError.message);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handles event deletion with confirmation
   */
  const handleDeleteEvent = async (eventId: number) => {
    try {
      setDeletingEventId(eventId);
      await deleteEvent(eventId);
      
      // Reload current page or go to previous page if this was the last item
      const newTotalEvents = pagination.total - 1;
      const maxPage = Math.ceil(newTotalEvents / pagination.perPage) || 1;
      const targetPage = pagination.currentPage > maxPage ? maxPage : pagination.currentPage;
      
      await loadEvents(targetPage);
    } catch (err) {
      const apiError = handleApiError(err);
      setError(apiError.message);
    } finally {
      setDeletingEventId(null);
    }
  };

  /**
   * Handles pagination page changes
   */
  const handlePageChange = (page: number) => {
    loadEvents(page);
  };

  /**
   * Retry function for error states
   */
  const handleRetry = () => {
    loadEvents(pagination.currentPage);
  };

  // Loading state
  if (isLoading) {
    return <LoadingSpinner size="lg" text="Loading events..." />;
  }

  // Error state
  if (error) {
    return <ErrorMessage message={error} onRetry={handleRetry} />;
  }

  // Empty state
  if (events.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">No events found</h2>
        <p className="text-gray-600 mb-8">Get started by creating your first event.</p>
        <Link href="/events/create">
          <Button>Create Your First Event</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Events</h1>
          <p className="text-muted-foreground">
            Showing {events.length} of {pagination.total} events
          </p>
        </div>
        <Link href="/events/create">
          <Button>Create New Event</Button>
        </Link>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((event) => (
          <Card key={event.id} className="flex flex-col">
            <CardHeader>
              <CardTitle className="line-clamp-2">{event.title}</CardTitle>
              <CardDescription className="line-clamp-3">
                {event.description || 'No description provided.'}
              </CardDescription>
            </CardHeader>
            
            <CardContent className="flex-1 space-y-2">
              {/* Location */}
              <div className="flex items-center text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
                <span className="truncate">{event.location}</span>
              </div>
              
              {/* Start Time */}
              <div className="flex items-center text-sm text-muted-foreground">
                <Clock className="h-4 w-4 mr-2 flex-shrink-0" />
                <span>
                  Starts: {formatToLocalTime(event.start_time, 'PPP p')}
                </span>
              </div>
              
              {/* End Time */}
              <div className="flex items-center text-sm text-muted-foreground">
                <Clock className="h-4 w-4 mr-2 flex-shrink-0" />
                <span>
                  Ends: {formatToLocalTime(event.end_time, 'PPP p')}
                </span>
              </div>
              
              {/* Capacity */}
              <div className="flex items-center text-sm text-muted-foreground">
                <Users className="h-4 w-4 mr-2 flex-shrink-0" />
                <span>Capacity: {event.capacity} attendees</span>
              </div>
            </CardContent>

            <CardFooter className="flex gap-2">
              {/* View Details Button */}
              <Link href={`/events/${event.id}`} className="flex-1">
                <Button variant="outline" size="sm" className="w-full">
                  <Eye className="h-4 w-4 mr-2" />
                  View
                </Button>
              </Link>
              
              {/* Edit Button */}
              <Link href={`/events/${event.id}/edit`} className="flex-1">
                <Button variant="outline" size="sm" className="w-full">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Button>
              </Link>
              
              {/* Delete Button with Confirmation */}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    disabled={deletingEventId === event.id}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Event</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete &ldquo;{event.title}&rdquo;? This action cannot be undone.
                      All attendees registered for this event will also be removed.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => handleDeleteEvent(event.id)}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Delete Event
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={pagination.currentPage}
        lastPage={pagination.lastPage}
        onPageChange={handlePageChange}
        isLoading={isLoading}
      />
    </div>
  );
}
