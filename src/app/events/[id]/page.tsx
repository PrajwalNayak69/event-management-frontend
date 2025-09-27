'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ErrorMessage } from '@/components/ErrorMessage';
import { Pagination } from '@/components/Pagination';
import { 
  fetchEvent, 
  fetchEventAttendees, 
  handleApiError, 
  Event, 
  Attendee, 
  PaginatedResponse 
} from '@/services/api';
import { formatToLocalTime } from '@/utils/dateUtils';
import { 
  MapPin, 
  Clock, 
  Users, 
  UserPlus, 
  Mail, 
  ArrowLeft,
  Edit,
  Calendar
} from 'lucide-react';

/**
 * Event Detail Page - Shows detailed information about a single event
 * Features:
 * - Complete event details with local timezone conversion
 * - Paginated attendee list
 * - Quick actions (edit, register attendee)
 * - Loading and error states for both event and attendees
 * - Responsive layout
 */
export default function EventDetailPage() {
  const params = useParams();
  const eventId = Number(params.id);

  const [event, setEvent] = useState<Event | null>(null);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    lastPage: 1,
    total: 0,
    perPage: 10,
  });
  
  const [isLoadingEvent, setIsLoadingEvent] = useState(true);
  const [isLoadingAttendees, setIsLoadingAttendees] = useState(true);
  const [eventError, setEventError] = useState<string | null>(null);
  const [attendeesError, setAttendeesError] = useState<string | null>(null);

  // Load event details on component mount
  useEffect(() => {
    const loadEventData = async () => {
      try {
        setIsLoadingEvent(true);
        setEventError(null);
        
        const eventData = await fetchEvent(eventId);
        setEvent(eventData);
      } catch (err) {
        const apiError = handleApiError(err);
        setEventError(apiError.message);
      } finally {
        setIsLoadingEvent(false);
      }
    };

    const loadAttendeesData = async (page: number) => {
      try {
        setIsLoadingAttendees(true);
        setAttendeesError(null);
        
        const response: PaginatedResponse<Attendee> = await fetchEventAttendees(eventId, page);
        
        setAttendees(response.data);
        setPagination({
          currentPage: response.current_page,
          lastPage: response.last_page,
          total: response.total,
          perPage: response.per_page,
        });
      } catch (err) {
        const apiError = handleApiError(err);
        setAttendeesError(apiError.message);
      } finally {
        setIsLoadingAttendees(false);
      }
    };

    loadEventData();
    loadAttendeesData(1);
  }, [eventId]);

  /**
   * Fetches event details from the API
   */
  const loadEvent = async () => {
    try {
      setIsLoadingEvent(true);
      setEventError(null);
      
      const eventData = await fetchEvent(eventId);
      setEvent(eventData);
    } catch (err) {
      const apiError = handleApiError(err);
      setEventError(apiError.message);
    } finally {
      setIsLoadingEvent(false);
    }
  };

  /**
   * Fetches attendees for the specified page
   */
  const loadAttendees = async (page: number) => {
    try {
      setIsLoadingAttendees(true);
      setAttendeesError(null);
      
      const response: PaginatedResponse<Attendee> = await fetchEventAttendees(eventId, page);
      
      setAttendees(response.data);
      setPagination({
        currentPage: response.current_page,
        lastPage: response.last_page,
        total: response.total,
        perPage: response.per_page,
      });
    } catch (err) {
      const apiError = handleApiError(err);
      setAttendeesError(apiError.message);
    } finally {
      setIsLoadingAttendees(false);
    }
  };

  /**
   * Handles pagination for attendees
   */
  const handlePageChange = (page: number) => {
    loadAttendees(page);
  };

  /**
   * Retry functions for error states
   */
  const handleRetryEvent = () => {
    loadEvent();
  };

  const handleRetryAttendees = () => {
    loadAttendees(pagination.currentPage);
  };

  // Loading state for event
  if (isLoadingEvent) {
    return <LoadingSpinner size="lg" text="Loading event details..." />;
  }

  // Error state for event
  if (eventError) {
    return <ErrorMessage message={eventError} onRetry={handleRetryEvent} />;
  }

  // Event not found
  if (!event) {
    return <ErrorMessage title="Event not found" message="The event you're looking for doesn't exist." />;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back Navigation */}
      <Link href="/">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Events
        </Button>
      </Link>

      {/* Event Details Card */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div className="space-y-2">
              <CardTitle className="text-3xl">{event.title}</CardTitle>
              <div className="flex items-center text-muted-foreground">
                <Calendar className="h-4 w-4 mr-2" />
                <span className="text-sm">Event ID: {event.id}</span>
              </div>
            </div>
            
            <div className="flex gap-2">
              <Link href={`/events/${event.id}/edit`}>
                <Button variant="outline" size="sm">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Event
                </Button>
              </Link>
              <Link href={`/events/${event.id}/register`}>
                <Button size="sm">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Register Attendee
                </Button>
              </Link>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Description */}
          {event.description && (
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground">{event.description}</p>
            </div>
          )}

          {/* Event Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Location */}
            <div className="flex items-start space-x-3">
              <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <h4 className="font-medium">Location</h4>
                <p className="text-muted-foreground">{event.location}</p>
              </div>
            </div>

            {/* Capacity */}
            <div className="flex items-start space-x-3">
              <Users className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <h4 className="font-medium">Capacity</h4>
                <p className="text-muted-foreground">
                  {pagination.total} / {event.capacity} registered
                </p>
              </div>
            </div>

            {/* Start Time */}
            <div className="flex items-start space-x-3">
              <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <h4 className="font-medium">Start Time</h4>
                <p className="text-muted-foreground">
                  {formatToLocalTime(event.start_time, 'EEEE, MMMM do, yyyy')}
                </p>
                <p className="text-sm text-muted-foreground">
                  {formatToLocalTime(event.start_time, 'h:mm a')}
                </p>
              </div>
            </div>

            {/* End Time */}
            <div className="flex items-start space-x-3">
              <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <h4 className="font-medium">End Time</h4>
                <p className="text-muted-foreground">
                  {formatToLocalTime(event.end_time, 'EEEE, MMMM do, yyyy')}
                </p>
                <p className="text-sm text-muted-foreground">
                  {formatToLocalTime(event.end_time, 'h:mm a')}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Attendees Section */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center">
              <Users className="h-5 w-5 mr-2" />
              Attendees ({pagination.total})
            </CardTitle>
            
            <Link href={`/events/${event.id}/register`}>
              <Button size="sm">
                <UserPlus className="h-4 w-4 mr-2" />
                Add Attendee
              </Button>
            </Link>
          </div>
        </CardHeader>

        <CardContent>
          {/* Attendees Loading State */}
          {isLoadingAttendees && (
            <LoadingSpinner size="md" text="Loading attendees..." />
          )}

          {/* Attendees Error State */}
          {attendeesError && (
            <ErrorMessage 
              title="Failed to load attendees"
              message={attendeesError} 
              onRetry={handleRetryAttendees} 
            />
          )}

          {/* Attendees List */}
          {!isLoadingAttendees && !attendeesError && (
            <>
              {attendees.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-muted-foreground mb-2">
                    No attendees yet
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Be the first to register for this event!
                  </p>
                  <Link href={`/events/${event.id}/register`}>
                    <Button>Register Now</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Attendees Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {attendees.map((attendee) => (
                      <div
                        key={attendee.id}
                        className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                      >
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium text-primary">
                              {attendee.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium truncate">{attendee.name}</h4>
                          <div className="flex items-center text-sm text-muted-foreground">
                            <Mail className="h-3 w-3 mr-1" />
                            <span className="truncate">{attendee.email}</span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Registered {formatToLocalTime(attendee.created_at, 'PPP')}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pagination */}
                  <Pagination
                    currentPage={pagination.currentPage}
                    lastPage={pagination.lastPage}
                    onPageChange={handlePageChange}
                    isLoading={isLoadingAttendees}
                  />
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}