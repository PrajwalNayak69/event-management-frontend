'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ErrorMessage } from '@/components/ErrorMessage';
import { 
  fetchEvent, 
  registerAttendee, 
  handleApiError, 
  Event, 
  AttendeeFormData 
} from '@/services/api';
import { formatToLocalTime } from '@/utils/dateUtils';
import { ArrowLeft, UserPlus, MapPin, Clock, Users, CheckCircle } from 'lucide-react';

/**
 * Attendee Registration Page - Handles new attendee registration for events
 * Features:
 * - Event details display with local timezone conversion
 * - Registration form with validation
 * - Duplicate email and capacity checking
 * - Success confirmation
 * - Loading and error states
 * - Responsive layout
 */
export default function AttendeeRegistrationPage() {
  const params = useParams();
  const eventId = Number(params.id);

  const [event, setEvent] = useState<Event | null>(null);
  const [isLoadingEvent, setIsLoadingEvent] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  // Form state
  const [formData, setFormData] = useState<AttendeeFormData>({
    name: '',
    email: '',
  });

  // Load event data on component mount
  useEffect(() => {
    const loadEvent = async () => {
      try {
        setIsLoadingEvent(true);
        setError(null);
        
        const eventData = await fetchEvent(eventId);
        setEvent(eventData);
      } catch (err) {
        const apiError = handleApiError(err);
        setError(apiError.message);
      } finally {
        setIsLoadingEvent(false);
      }
    };

    loadEvent();
  }, [eventId]);

  /**
   * Handles form input changes
   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear field error when user starts typing
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({
        ...prev,
        [name]: [],
      }));
    }
  };

  /**
   * Validates form data
   */
  const validateForm = (): boolean => {
    const errors: Record<string, string[]> = {};

    // Required field validation
    if (!formData.name.trim()) {
      errors.name = ['Name is required'];
    }
    if (!formData.email.trim()) {
      errors.email = ['Email is required'];
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = ['Please enter a valid email address'];
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /**
   * Handles form submission
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      setFieldErrors({});

      await registerAttendee(eventId, formData);
      
      // Show success state
      setIsRegistered(true);
    } catch (err) {
      const apiError = handleApiError(err);
      setError(apiError.message);
      
      // Set field errors if available (e.g., duplicate email)
      if (apiError.errors) {
        setFieldErrors(apiError.errors);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Retry function for error states
   */
  const handleRetry = () => {
    window.location.reload();
  };

  // Loading state
  if (isLoadingEvent) {
    return <LoadingSpinner size="lg" text="Loading event details..." />;
  }

  // Error state
  if (error && !event) {
    return <ErrorMessage message={error} onRetry={handleRetry} />;
  }

  // Event not found
  if (!event) {
    return <ErrorMessage title="Event not found" message="The event you're looking for doesn't exist." />;
  }

  // Success state
  if (isRegistered) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Back Navigation */}
        <Link href={`/events/${eventId}`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Event
          </Button>
        </Link>

        {/* Success Card */}
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-green-900">
                  Registration Successful!
                </h2>
                <p className="text-green-700">
                  You have been successfully registered for <strong>{event.title}</strong>.
                </p>
                <p className="text-sm text-muted-foreground">
                  A confirmation email has been sent to {formData.email}.
                </p>
              </div>

              <div className="flex justify-center space-x-4 pt-4">
                <Link href={`/events/${eventId}`}>
                  <Button>View Event Details</Button>
                </Link>
                <Link href="/">
                  <Button variant="outline">Browse More Events</Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Back Navigation */}
      <Link href={`/events/${eventId}`}>
        <Button variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Event
        </Button>
      </Link>

      {/* Event Details Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{event.title}</CardTitle>
          <CardDescription>Event Details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Location */}
          <div className="flex items-center text-sm">
            <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
            <span>{event.location}</span>
          </div>
          
          {/* Start Time */}
          <div className="flex items-center text-sm">
            <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
            <span>{formatToLocalTime(event.start_time, 'PPP p')}</span>
          </div>
          
          {/* Capacity */}
          <div className="flex items-center text-sm">
            <Users className="h-4 w-4 mr-2 text-muted-foreground" />
            <span>Capacity: {event.capacity} attendees</span>
          </div>
        </CardContent>
      </Card>

      {/* Registration Form Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <UserPlus className="h-5 w-5 mr-2" />
            Register for Event
          </CardTitle>
          <CardDescription>
            Please fill out your details to register for this event.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {/* Global Error Message */}
          {error && (
            <div className="mb-6">
              <ErrorMessage message={error} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter your full name"
                disabled={isSubmitting}
              />
              {fieldErrors.name && (
                <p className="text-sm text-destructive">{fieldErrors.name[0]}</p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Enter your email address"
                disabled={isSubmitting}
              />
              {fieldErrors.email && (
                <p className="text-sm text-destructive">{fieldErrors.email[0]}</p>
              )}
              <p className="text-xs text-muted-foreground">
                We&apos;ll send you a confirmation email with event details.
              </p>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-4 pt-6">
              <Link href={`/events/${eventId}`}>
                <Button type="button" variant="outline" disabled={isSubmitting}>
                  Cancel
                </Button>
              </Link>
              
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <LoadingSpinner size="sm" />
                    Registering...
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Register for Event
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}