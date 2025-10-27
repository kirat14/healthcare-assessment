import { fetchWithRetry, BASE_URL } from './api.js';
import { calculateBPScore, calculateTempScore, calculateAgeScore, hasDataIssues } from './scoring.js';

async function processPatients() {
    const highRiskPatients: string[] = [];
    const feverPatients: string[] = [];
    const dataQualityIssues: string[] = [];

    let currentPage = 1;
    let totalFetched = 0;
    let totalRecords = Infinity;

    console.log('Starting to fetch and process patients...\n');

    while (totalFetched < totalRecords) {
        const url = `${BASE_URL}/patients?page=${currentPage}&limit=5`;
        console.log(`Fetching page ${currentPage}...`);

        const response = await fetchWithRetry(url);

        // Handle inconsistent API response formats
        const patients = response.data || response.patients;

        if (!patients || !Array.isArray(patients)) {
            console.log(`Page ${currentPage}: Invalid data format, skipping...`);
            currentPage++;
            continue;
        }

        // Update total records count
        if (response.pagination?.total) {
            totalRecords = response.pagination.total;
        } else if (response.total_records) {
            totalRecords = response.total_records;
        }

        // Process each patient
        for (const patient of patients) {
            const bpScore = calculateBPScore(patient.blood_pressure);
            const tempScore = calculateTempScore(patient.temperature);
            const ageScore = calculateAgeScore(patient.age);
            const totalRiskScore = bpScore + tempScore + ageScore;

            // Categorize high-risk patients (total score >= 4)
            if (totalRiskScore >= 4) {
                console.log(`High-Risk: ${patient.patient_id} - Total: ${totalRiskScore} (BP:${bpScore}, Temp:${tempScore}, Age:${ageScore})`);
                highRiskPatients.push(patient.patient_id);
            }

            // Check for data quality issues
            if (hasDataIssues(patient)) {
                dataQualityIssues.push(patient.patient_id);
            }

            // Check for fever (temp >= 99.6°F)
            const temp = typeof patient.temperature === 'string'
                ? parseFloat(patient.temperature)
                : patient.temperature;

            if (temp && !isNaN(temp) && temp >= 99.6) {
                feverPatients.push(patient.patient_id);
            }
        }

        totalFetched += patients.length;
        console.log(`Page ${currentPage}: ${patients.length} patients (${totalFetched}/${totalRecords} total)`);
        currentPage++;
    }

    console.log(`Processed all patients from ${currentPage - 1} pages\n`);

    return {
        high_risk_patients: highRiskPatients,
        fever_patients: feverPatients,
        data_quality_issues: dataQualityIssues
    };
}


async function main() {
    try {
        console.log('Healthcare Risk Assessment\n');

        const results = await processPatients();

        console.log('\n=== RESULTS ===');
        console.log(`High-Risk Patients (${results.high_risk_patients.length}):`, results.high_risk_patients);
        console.log(`Fever Patients (${results.fever_patients.length}):`, results.fever_patients);
        console.log(`Data Quality Issues (${results.data_quality_issues.length}):`, results.data_quality_issues);

    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

main();