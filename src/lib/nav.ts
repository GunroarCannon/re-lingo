// Shared between App's Back-button handling and pop-up sheets.
// A sheet adds its own history entry, so Back closes the sheet before it leaves the screen.
export const navState = { sheets: 0, ignorePops: 0 };
