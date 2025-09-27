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
  createEvent, 
  updateEvent, 
  fetchEvent, 
  handleApiError, 
  Event, 
  EventFormData 
} from '@/services/api';
import { formatForInput, formatToUTC } from '@/utils/dateUtils';
import { ArrowLeft, Save, Plus } from 'lucide-react';

/**
 * Event Form Page - Handles both creation and editing of events
 * Features:
 * - Dynamic form mode (create/edit) based on route
 * - Form validation with error messages
 * - Local timezone handling for datetime inputs
 * - Loading and error states
 * - Responsive form layout
 */
export default function EventFormPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.id ? Number(params.id) : null;
  const isEditMode = !!eventId;

  const [isLoading, setIsLoading] = useState(isEditMode);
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

  // Load event data if in edit mode
  useEffect(() => {
    const loadEvent = async () => {
      if (!isEditMode || !eventId) return;
      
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
  }, [isEditMode, eventId]);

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
      
      if (startDate < new Date()) {
        errors.start_time = ['Start time cannot be in the past'];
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

      let savedEvent: Event;
      
      if (isEditMode && eventId) {
        savedEvent = await updateEvent(eventId, submitData);
      } else {
        savedEvent = await createEvent(submitData);
      }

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
    if (isEditMode) {
      window.location.reload();
    } else {
      setError(null);
    }
  };

  // Loading state for edit mode
  if (isLoading) {
    return <LoadingSpinner size="lg" text="Loading event details..." />;
  }

  // Error state
  if (error && isEditMode) {
    return <ErrorMessage message={error} onRetry={handleRetry} />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Back Navigation */}
      <Link href={isEditMode ? `/events/${eventId}` : '/'}>
        <Button variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          {isEditMode ? 'Back to Event' : 'Back to Events'}
        </Button>
      </Link>

      {/* Form Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            {isEditMode ? (
              <>
                <Save className="h-5 w-5 mr-2" />
                Edit Event
              </>
            ) : (
              <>
                <Plus className="h-5 w-5 mr-2" />
                Create New Event
              </>
            )}
          </CardTitle>
          <CardDescription>
            {isEditMode 
              ? 'Update event details and save changes.' 
              : 'Fill out the form below to create a new event.'
            }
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
              <Link href={isEditMode ? `/events/${eventId}` : '/'}>
                <Button type="button" variant="outline" disabled={isSubmitting}>
                  Cancel
                </Button>
              </Link>
              
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <LoadingSpinner size="sm" />
                    {isEditMode ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  <>
                    {isEditMode ? (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Update Event
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4 mr-2" />
                        Create Event
                      </>
                    )}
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