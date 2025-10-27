import type { Patient } from './types.js';

/**
 * Calculate blood pressure risk score
 * Normal: 0 points, Elevated: 1 point, Stage 1: 2 points, Stage 2: 3 points
 */
export function calculateBPScore(bloodPressure: string | null): number {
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

    if (isNaN(systolic) || isNaN(diastolic)) {
        return 0;
    }

    // Determine risk level (use higher of systolic/diastolic risk)
    if (systolic >= 140 || diastolic >= 90) {
        return 3; // Stage 2
    } else if ((systolic >= 130 && systolic <= 139) || (diastolic >= 80 && diastolic <= 89)) {
        return 2; // Stage 1
    } else if ((systolic >= 120 && systolic <= 129) && diastolic < 80) {
        return 1; // Elevated
    } else if (systolic < 120 && diastolic < 80) {
        return 0; // Normal
    }

    return 0;
}

/**
 * Calculate temperature risk score
 * Normal: 0 points, Low Fever: 1 point, High Fever: 2 points
 */
export function calculateTempScore(temperature: number | string | null): number {
    if (temperature === null || temperature === undefined) {
        return 0;
    }

    const temp = typeof temperature === 'string' ? parseFloat(temperature) : temperature;

    if (isNaN(temp)) {
        return 0;
    }

    if (temp <= 99.5) {
        return 0; // Normal
    } else if (temp >= 99.6 && temp <= 100.9) {
        return 1; // Low fever
    } else {
        return 2; // High fever
    }
}

/**
 * Calculate age risk score
 * Under 40: 0 points, 40-65: 1 point, Over 65: 2 points
 */
export function calculateAgeScore(age: number | string | null): number {
    if (age === null || age === undefined) {
        return 0;
    }

    const ageNum = typeof age === 'string' ? parseInt(age) : age;

    if (isNaN(ageNum)) {
        return 0;
    }

    if (ageNum < 40) {
        return 0; // Under 40
    } else if (ageNum >= 40 && ageNum <= 65) {
        return 1; // 40-65
    } else if (ageNum > 65) {
        return 2; // Over 65
    }

    return 0;
}

/**
 * Check if patient has data quality issues (invalid/missing data)
 */
export function hasDataIssues(patient: Patient): boolean {
    let hasIssues = false;

    // Check BP validity
    if (!patient.blood_pressure || typeof patient.blood_pressure !== 'string') {
        hasIssues = true;
    } else {
        const parts = patient.blood_pressure.split('/');
        if (parts.length !== 2 || !parts[0] || !parts[1]) {
            hasIssues = true;
        } else {
            const sys = parseInt(parts[0]);
            const dia = parseInt(parts[1]);
            if (isNaN(sys) || isNaN(dia)) {
                hasIssues = true;
            }
        }
    }

    // Check temperature validity
    const tempNum = typeof patient.temperature === 'string'
        ? parseFloat(patient.temperature)
        : patient.temperature;
    if (patient.temperature === null || patient.temperature === undefined || isNaN(tempNum as number)) {
        hasIssues = true;
    }

    // Check age validity
    const ageNum = typeof patient.age === 'string'
        ? parseInt(patient.age)
        : patient.age;
    if (patient.age === null || patient.age === undefined || isNaN(ageNum as number)) {
        hasIssues = true;
    }

    return hasIssues;
}