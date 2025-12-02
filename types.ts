export interface SpecRow {
  pomCode: string; // Point of Measure Code (e.g., A, B, C)
  description: string; // Main description
  altDescription: string; // Original text description (Inches)
  altDescriptionCM: string; // Converted text description (Centimeters)
  toleranceMinus: number | null;
  tolerancePlus: number | null;
  sizes: Record<string, number>; // Dynamic sizes (S, M, L, XL, etc.)
}

export interface ProcessingResult {
  rows: SpecRow[];
  detectedSizes: string[];
}