'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ErrorMessage } from '@/components/ErrorMessage';
import { 
  updateEvent, 
  fetchEvent, 
  handleApiError, 
  EventFormData 
} from '@/services/api';
import { formatForInput, formatToUTC } from '@/utils/dateUtils';
import { ArrowLeft, Save } from 'lucide-react';

/**
 * Event Edit Page - Handles editing existing events
 * Features:
 * - Pre-populated form with existing event data
 * - Form validation with error messages
 * - Local timezone handling for datetime inputs
 * - Loading and error states
 * - Responsive form layout
 */
export default function EventEditPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = Number(params.id);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  // Form state
  const [formData, setFormData] = useState<EventFormData>({
    title: '',
    description: '',
    location: '',
    start_time: '',
    end_time: '',
    capacity: 50,
  });

  // Load event data on component mount
  useEffect(() => {
    const loadEvent = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const eventData = await fetchEvent(eventId);
        
        // Populate form with existing data
        setFormData({
          title: eventData.title,
          description: eventData.description || '',
          location: eventData.location,
          start_time: formatForInput(eventData.start_time),
          end_time: formatForInput(eventData.end_time),
          capacity: eventData.capacity,
        });
      } catch (err) {
        const apiError = handleApiError(err);
        setError(apiError.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadEvent();
  }, [eventId]);

  /**
   * Handles form input changes
   */
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value,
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
    if (!formData.title.trim()) {
      errors.title = ['Event title is required'];
    }
    if (!formData.location.trim()) {
      errors.location = ['Location is required'];
    }
    if (!formData.start_time) {
      errors.start_time = ['Start time is required'];
    }
    if (!formData.end_time) {
      errors.end_time = ['End time is required'];
    }
    if (formData.capacity < 1) {
      errors.capacity = ['Capacity must be at least 1'];
    }

    // Date validation
    if (formData.start_time && formData.end_time) {
      const startDate = new Date(formData.start_time);
      const endDate = new Date(formData.end_time);
      
      if (startDate >= endDate) {
        errors.end_time = ['End time must be after start time'];
      }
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

      // Convert local times to UTC for API
      const submitData: EventFormData = {
        ...formData,
        start_time: formatToUTC(formData.start_time),
        end_time: formatToUTC(formData.end_time),
      };

      const savedEvent = await updateEvent(eventId, submitData);

      // Redirect to event detail page
      router.push(`/events/${savedEvent.id}`);
    } catch (err) {
      const apiError = handleApiError(err);
      setError(apiError.message);
      
      // Set field errors if available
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
  if (isLoading) {
    return <LoadingSpinner size="lg" text="Loading event details..." />;
  }

  // Error state
  if (error && isLoading) {
    return <ErrorMessage message={error} onRetry={handleRetry} />;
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

      {/* Form Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Save className="h-5 w-5 mr-2" />
            Edit Event
          </CardTitle>
          <CardDescription>
            Update event details and save changes.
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
            {/* Event Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Event Title *</Label>
              <Input
                id="title"
                name="title"
                type="text"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter event title"
                disabled={isSubmitting}
              />
              {fieldErrors.title && (
                <p className="text-sm text-destructive">{fieldErrors.title[0]}</p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Enter event description (optional)"
                disabled={isSubmitting}
                rows={4}
              />
              {fieldErrors.description && (
                <p className="text-sm text-destructive">{fieldErrors.description[0]}</p>
              )}
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location">Location *</Label>
              <Input
                id="location"
                name="location"
                type="text"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="Enter event location"
                disabled={isSubmitting}
              />
              {fieldErrors.location && (
                <p className="text-sm text-destructive">{fieldErrors.location[0]}</p>
              )}
            </div>

            {/* Date and Time Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Start Time */}
              <div className="space-y-2">
                <Label htmlFor="start_time">Start Time *</Label>
                <Input
                  id="start_time"
                  name="start_time"
                  type="datetime-local"
                  value={formData.start_time}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                />
                {fieldErrors.start_time && (
                  <p className="text-sm text-destructive">{fieldErrors.start_time[0]}</p>
                )}
              </div>

              {/* End Time */}
              <div className="space-y-2">
                <Label htmlFor="end_time">End Time *</Label>
                <Input
                  id="end_time"
                  name="end_time"
                  type="datetime-local"
                  value={formData.end_time}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                />
                {fieldErrors.end_time && (
                  <p className="text-sm text-destructive">{fieldErrors.end_time[0]}</p>
                )}
              </div>
            </div>

            {/* Capacity */}
            <div className="space-y-2">
              <Label htmlFor="capacity">Maximum Capacity *</Label>
              <Input
                id="capacity"
                name="capacity"
                type="number"
                min="1"
                max="10000"
                value={formData.capacity}
                onChange={handleInputChange}
                placeholder="Enter maximum number of attendees"
                disabled={isSubmitting}
              />
              {fieldErrors.capacity && (
                <p className="text-sm text-destructive">{fieldErrors.capacity[0]}</p>
              )}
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
                    Updating...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Update Event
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