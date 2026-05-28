export type TimeSlot = {
  id?: number;
  date: string; // e.g. "2025-06-10"
  start_time: string; // e.g. "09:00:00"
  end_time: string; // e.g. "12:00:00"
  participants_needed: number;
  isSaved?: boolean;
};

/**
 * Validates if a time string is in proper HH:mm:ss format
 */
export function isValidTimeFormat(time: string): boolean {
  // Format: HH:mm:ss (00-23):(00-59):(00-59)
  return /^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/.test(time);
}

/**
 * Parses a date and time string into a Date object
 */
export function parseDateTime(date: string, time: string): Date | null {
  if (!date || !time || !isValidTimeFormat(time)) return null;
  const dateTimeStr = `${date}T${time}`;
  const parsed = new Date(dateTimeStr);
  return isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Checks if any time slots overlap with each other
 * @returns true if conflicts exist, false if no conflicts
 */
export function hasTimeSlotConflict(slots: TimeSlot[]): boolean {
  const validSlots: { start: Date; end: Date; raw: TimeSlot }[] = [];

  for (const slot of slots) {
    const { date, start_time, end_time } = slot;

    const start = parseDateTime(date, start_time);
    const end = parseDateTime(date, end_time);

    if (!start || !end) {
      console.warn("Invalid time/date format in timeslot:", slot);
      return true; // treat as conflict if format is invalid
    }

    if (start >= end) {
      console.warn("Invalid timeslot (start >= end):", slot);
      return true; // invalid duration
    }

    validSlots.push({ start, end, raw: slot });
  }

  // Sort by start time
  validSlots.sort((a, b) => a.start.getTime() - b.start.getTime());

  // Check for overlaps
  for (let i = 0; i < validSlots.length - 1; i++) {
    const curr = validSlots[i];
    const next = validSlots[i + 1];

    // Conflict if next starts before current ends
    if (next.start < curr.end) {
      console.warn("Conflict detected between slots:", curr.raw, next.raw);
      return true;
    }
  }

  return false; // No conflicts
}

/**
 * Checks if time slots are outside the opportunity's date and time range
 * @returns true if invalid slots exist, false if all slots are valid
 */
export function hasInvalidTimeSlots(
  timeslots: TimeSlot[],
  startDate: string,
  endDate: string,
  startTime: string,
  endTime: string
): boolean {
  // Convert date strings to Date objects for comparison
  const eventStartDate = new Date(startDate);
  const eventEndDate = new Date(endDate);

  // Parse the time strings into minutes for comparison
  const [startHour, startMinute] = startTime.split(":").map(Number);
  const [endHour, endMinute] = endTime.split(":").map(Number);
  const eventStartMinutes = startHour * 60 + startMinute;
  const eventEndMinutes = endHour * 60 + endMinute;

  // Check each timeslot
  for (const slot of timeslots) {
    const slotDate = new Date(slot.date);

    // 1. Check if date is within event date range
    if (slotDate < eventStartDate || slotDate > eventEndDate) {
      return true; // Invalid date
    }

    // Parse slot times
    const [slotStartHour, slotStartMinute] = slot.start_time
      .split(":")
      .map(Number);
    const [slotEndHour, slotEndMinute] = slot.end_time.split(":").map(Number);
    const slotStartMinutes = slotStartHour * 60 + slotStartMinute;
    const slotEndMinutes = slotEndHour * 60 + slotEndMinute;

    // 2. Check if start time is within event time range
    if (
      slotStartMinutes < eventStartMinutes ||
      slotStartMinutes > eventEndMinutes
    ) {
      return true; // Invalid start time
    }

    // 3. Check if end time is within event time range
    if (
      slotEndMinutes < eventStartMinutes ||
      slotEndMinutes > eventEndMinutes
    ) {
      return true; // Invalid end time
    }

    // 4. Check if end time is after start time
    if (slotEndMinutes <= slotStartMinutes) {
      return true; // End time not after start time
    }
  }

  // All timeslots are valid
  return false;
}

/**
 * Checks if total participants across all time slots exceed the main limit
 * @returns true if total exceeds limit, false if within limit
 */
export function isTotalParticipantsValid(
  timeslots: TimeSlot[],
  mainNeeded: number
): boolean {
  const total = timeslots.reduce((sum, slot) => {
    return sum + (slot.participants_needed || 0);
  }, 0);

  return total > mainNeeded;
}
