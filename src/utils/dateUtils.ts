import { format, parseISO } from 'date-fns';

/**
 * Formats a UTC date string to local timezone
 * @param utcDateString - UTC date string from API
 * @param formatString - Format string for date-fns
 * @returns Formatted date string in local timezone
 */
export const formatToLocalTime = (
  utcDateString: string,
  formatString: string = 'PPP p'
): string => {
  try {
    // Parse the UTC date and format it in local timezone
    const date = parseISO(utcDateString);
    return format(date, formatString);
  } catch (error) {
    console.error('Error formatting date:', error);
    return utcDateString;
  }
};

/**
 * Formats a date for form inputs (datetime-local)
 * @param utcDateString - UTC date string from API
 * @returns Date string formatted for datetime-local input
 */
export const formatForInput = (utcDateString: string): string => {
  try {
    const date = parseISO(utcDateString);
    // Format for datetime-local input (YYYY-MM-DDTHH:mm)
    return format(date, "yyyy-MM-dd'T'HH:mm");
  } catch (error) {
    console.error('Error formatting date for input:', error);
    return '';
  }
};

/**
 * Converts local datetime-local input to UTC ISO string
 * @param localDateString - Date string from datetime-local input
 * @returns UTC ISO string for API
 */
export const formatToUTC = (localDateString: string): string => {
  try {
    const date = new Date(localDateString);
    return date.toISOString();
  } catch (error) {
    console.error('Error converting to UTC:', error);
    return localDateString;
  }
};