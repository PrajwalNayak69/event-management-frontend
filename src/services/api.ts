import axios from 'axios';

const API_BASE_URL = 'http://localhost/event-management/public/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Types for API responses
export interface Event {
  id: number;
  title: string;
  description?: string;
  location: string;
  start_time: string;
  end_time: string;
  capacity: number;
  created_at: string;
  updated_at: string;
}

export interface Attendee {
  id: number;
  name: string;
  email: string;
  event_id: number;
  created_at: string;
  updated_at: string;
}

export interface EventFormData {
  title: string;
  description?: string;
  location: string;
  start_time: string;
  end_time: string;
  capacity: number;
}

export interface AttendeeFormData {
  name: string;
  email: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}

// Helper function to get user's timezone
const getUserTimezone = () => {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
};

/**
 * Event API calls
 */

// Fetch all events with pagination
export const fetchEvents = async (page = 1): Promise<PaginatedResponse<Event>> => {
  const timezone = getUserTimezone();
  const response = await api.get(`/events?timezone=${timezone}&page=${page}`);
  return response.data;
};

// Fetch single event by ID
export const fetchEvent = async (id: number): Promise<Event> => {
  const response = await api.get(`/events/${id}`);
  return response.data;
};

// Create new event
export const createEvent = async (eventData: EventFormData): Promise<Event> => {
  const response = await api.post('/events', eventData);
  return response.data;
};

// Update existing event
export const updateEvent = async (id: number, eventData: EventFormData): Promise<Event> => {
  const response = await api.put(`/events/${id}`, eventData);
  return response.data;
};

// Delete event
export const deleteEvent = async (id: number): Promise<void> => {
  await api.delete(`/events/${id}`);
};

/**
 * Attendee API calls
 */

// Fetch attendees for a specific event with pagination
export const fetchEventAttendees = async (eventId: number, page = 1): Promise<PaginatedResponse<Attendee>> => {
  const response = await api.get(`/events/${eventId}/attendees?page=${page}`);
  return response.data;
};

// Register new attendee for an event
export const registerAttendee = async (eventId: number, attendeeData: AttendeeFormData): Promise<Attendee> => {
  const response = await api.post(`/events/${eventId}/attendees`, attendeeData);
  return response.data;
};

// Error handling helper
export const handleApiError = (error: unknown): ApiError => {
  if (error && typeof error === 'object' && 'response' in error) {
    const axiosError = error as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } };
    if (axiosError.response?.data) {
      return {
        message: axiosError.response.data.message || 'An error occurred',
        errors: axiosError.response.data.errors || {},
      };
    }
  }
  
  if (error && typeof error === 'object' && 'message' in error) {
    return {
      message: (error as { message: string }).message || 'Network error occurred',
    };
  }
  
  return {
    message: 'An unexpected error occurred',
  };
};

export default api;