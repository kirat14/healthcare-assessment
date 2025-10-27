import type { ApiResponse } from './types.js';

const API_KEY = 'ak_1b21a0eb38f72eb473e3dd2183bbe38cf626d0a29c979358';
const BASE_URL = 'https://assessment.ksensetech.com/api';

/**
 * Sleep utility for delays
 */
function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Fetch data from API with retry logic for resilience
 * Handles rate limiting (429) and server errors (500/503)
 */
export async function fetchWithRetry(url: string): Promise<ApiResponse> {
    let retry = true;
    let retryCount = 0;

    while (retry) {
        retryCount++;
        try {
            const response = await fetch(url, {
                headers: {
                    'x-api-key': API_KEY
                }
            });

            // Handle rate limiting
            if (response.status === 429) {
                console.log(`Rate limited. Waiting before retry ${retryCount}...`);
                await sleep(10000);
                continue;
            }

            // Handle server errors
            if (response.status >= 500) {
                console.log(`Server error ${response.status}. Retry ${retryCount}...`);
                await sleep(1000);
                continue;
            }

            // Success
            if (response.ok) {
                return await response.json();
            }

            throw new Error(`HTTP ${response.status}: ${response.statusText}`);

        } catch (error) {
            console.log(`Attempt ${retryCount} failed:`, error);
            await sleep(1000);
        }
    }

    throw new Error('Max retries reached');
}

export { BASE_URL };