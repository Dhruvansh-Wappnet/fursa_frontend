/**
 * Converts decimal hours to display format (hours.minutes)
 * Backend sends: 7.25 (7 hours and 15 minutes in decimal)
 * Frontend displays: 7.15 (7 hours and 15 minutes)
 *
 * @param decimalHours - The decimal representation of hours (e.g., 7.25)
 * @returns The display format (e.g., 7.15)
 */
// export const convertDecimalHoursToDisplay = (decimalHours: number | null | undefined): string => {
//     if (decimalHours === null || decimalHours === undefined) {
//         return "0";
//     }

//     // Extract the whole hours
//     const hours = Math.floor(decimalHours);

//     // Extract the decimal part and convert to minutes
//     const decimalPart = decimalHours - hours;
//     const minutes = Math.round(decimalPart * 60);

//     // Format minutes to always be 2 digits
//     const formattedMinutes = minutes.toString().padStart(2, '0');

//     // Return in the format "hours.minutes"
//     return `${hours}.${formattedMinutes}`;
// };


/**
 * Formats decimal hours for display without converting to minutes.
 * Backend: 7.5 → Frontend: 7.5
 */

export const convertDecimalHoursToDisplay = (
    decimalHours: number | null | undefined
): string => {
    if (decimalHours === null || decimalHours === undefined) {
        return "0";
    }

    return decimalHours.toString();
};