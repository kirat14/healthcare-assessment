const API_KEY = 'ak_1b21a0eb38f72eb473e3dd2183bbe38cf626d0a29c979358';
const BASE_URL = 'https://assessment.ksensetech.com/api';

// Define the Patient interface
interface Patient {
    patient_id: string;
    name: string;
    age: number | string | null;
    gender: string;
    blood_pressure: string | null;
    temperature: number | string | null;
    visit_date: string;
    diagnosis: string;
    medications: string;
}

// Define the API Response structure
interface ApiResponse {
    data: Patient[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrevious: boolean;
    };
    metadata: {
        timestamp: string;
        version: string;
        requestId: string;
    };
}

// Helper function: sleep/delay
function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Fetch data from API with retry logic
async function fetchWithRetry(url: string, retries = 3): Promise<ApiResponse> {
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            const response = await fetch(url, {
                headers: {
                    'x-api-key': API_KEY
                }
            });

            // If rate limited (429), wait longer and retry
            if (response.status === 429) {
                console.log(`Rate limited. Waiting before retry ${attempt}/${retries}...`);
                await sleep(2000); // Wait 2 seconds
                continue;
            }

            // If server error (500, 503), retry
            if (response.status >= 500) {
                console.log(`Server error ${response.status}. Retry ${attempt}/${retries}...`);
                await sleep(1000);
                continue;
            }

            // If successful, return the data
            if (response.ok) {
                return await response.json();
            }

            // Other errors, throw
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);

        } catch (error) {
            console.log(`Attempt ${attempt} failed:`, error);
            if (attempt === retries) throw error;
            await sleep(1000);
        }
    }

    throw new Error('Max retries reached');
}

// Test function - fetch first page only
async function testFetch() {
    console.log('Testing API fetch...');
    console.log('API Key:', API_KEY.substring(0, 15) + '...');

    try {
        const url = `${BASE_URL}/patients?page=1&limit=5`;
        console.log('Fetching:', url);

        const data = await fetchWithRetry(url);

        console.log('\n Success!');
        console.log('Patients received:', data.data.length);
        console.log('Total patients:', data.pagination.total);
        console.log('Total pages:', data.pagination.totalPages);
        console.log('\nFirst patient:', data.data[0]);
    } catch (error) {
        
    }
}

testFetch();