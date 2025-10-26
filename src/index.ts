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
function _sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function _calculateBPScore(bloodPressure: string | null): number {
    if (!bloodPressure || typeof bloodPressure !== 'string') {
        return 0;
    }

    const parts = bloodPressure.split('/');
    if (parts.length !== 2) {
        return 0;
    }

    const systolicStr = parts[0];
    const diastolicStr = parts[1];

    if (!systolicStr || !diastolicStr) {
        return 0;
    }

    const systolic = parseInt(systolicStr);
    const diastolic = parseInt(diastolicStr);

    let BPscore = 0;

    if (systolic >= 140 || diastolic >= 90) {
        BPscore = 4;
    } else if ((systolic >= 130 && systolic <= 139) || (diastolic >= 80 && diastolic <= 89)) {
        BPscore = 3;
    } else if ((systolic >= 120 && systolic <= 129) && diastolic < 80) {
        BPscore = 2;
    } else if (systolic < 120 && diastolic < 80) {
        BPscore = 1;
    }

    return BPscore;
}

function _calculateTempScore(temperature: string | null): number {
    if (!temperature || typeof temperature !== 'string') {
        return 0;
    }
    const temp = parseFloat(temperature);
    if (isNaN(temp)) {
        return 0;
    }

    if (temp <= 99.5) {
        return 1;
    } else if (temp >= 99.6 && temp <= 100.9) {
        return 2;
    } else {
        return 3;
    }
}

function _calculateAgeScore(age: number | string | null): number {
    if (!age) {
        return 0;
    }

    const ageNum = typeof age === 'string' ? parseInt(age) : age;

    if (isNaN(ageNum)) {
        return 0;
    }

    if (ageNum < 40) {
        return 1;
    } else if (ageNum >= 40 && ageNum <= 65) {
        return 1;
    } else if (ageNum > 65) {
        return 2;
    }

    return 0;
}

// Fetch data from API with retry logic
async function _fetchWithRetry(url: string, retries = 3): Promise<ApiResponse> {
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
                await _sleep(10000); // Wait 2 seconds
                continue;
            }

            // If server error (500, 503), retry
            if (response.status >= 500) {
                console.log(`Server error ${response.status}. Retry ${attempt}/${retries}...`);
                await _sleep(1000);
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
            await _sleep(1000);
        }
    }

    throw new Error('Max retries reached');
}

// Fetch all patients from all pages
async function fetchAllPatients(): Promise<Patient[]> {
    const allPatients: Patient[] = [];
    let currentPage = 1;
    let hasNext = true;

    console.log('Starting to fetch all patients...\n');

    while (hasNext) {
        const url = `${BASE_URL}/patients?page=${currentPage}&limit=5`;
        console.log(`Fetching page ${currentPage}...`);

        const response = await _fetchWithRetry(url);

        if (!response.data || !Array.isArray(response.data)) {
            console.log(`Page ${currentPage}: Invalid data format, skipping...`);
            console.log('Response:', JSON.stringify(response, null, 2));
            currentPage++;
            continue;
        }


        allPatients.push(...response.data);

        console.log(`Page ${currentPage}: ${response.data.length} patients`);

        hasNext = response.pagination.hasNext;
        currentPage++;
    }

    console.log(`Fetched all ${allPatients.length} patients from ${currentPage - 1} pages\n`);
    return allPatients;
}

// Test function - fetch first page only
async function testFetch() {
    console.log('Testing API fetch...');
    console.log('API Key:', API_KEY.substring(0, 15) + '...');

    try {
        const allPatients = await fetchAllPatients();

        console.log('Sample patients: ');
        console.log('First Patient: ', allPatients[0]);
        console.log('Last patient:', allPatients[allPatients.length - 1]);
    } catch (error) {
        console.log('Error: ', error);
    }
}

//testFetch();

console.log(_calculateAgeScore(null));
