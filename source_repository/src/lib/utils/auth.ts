import { v4 as uuidv4 } from 'uuid';
import { browser } from '$app/environment';

export function getAnonId(): string {
    if (!browser) return '';

    let anonId = localStorage.getItem('plinko_anonId');
    if (!anonId) {
        anonId = uuidv4();
        localStorage.setItem('plinko_anonId', anonId);
    }
    return anonId;
}
