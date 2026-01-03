import { browser } from '$app/environment';

export function getRgsUrl(): string {
    if (!browser) return '';
    const urlParams = new URLSearchParams(window.location.search);
    const rgsUrl = urlParams.get('rgs_url');

    // Return rgsUrl if present, otherwise default to empty string for relative paths (demo mode)
    // Ensure it doesn't end with a slash for consistency
    return rgsUrl ? rgsUrl.replace(/\/$/, '') : '';
}

export function getSessionToken(): string {
    if (!browser) return '';
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('session_token') || '';
}
