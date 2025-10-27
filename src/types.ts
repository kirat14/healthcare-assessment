// Patient data structure
export interface Patient {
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

// API Response structure
export interface ApiResponse {
    data?: Patient[];
    patients?: Patient[];
    pagination?: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrevious: boolean;
    };
    metadata?: {
        timestamp: string;
        version: string;
        requestId: string;
    };
    total_records?: number;
    current_page?: number;
    per_page?: number;
}