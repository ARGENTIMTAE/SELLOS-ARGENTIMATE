/**
 * Tiempos reales por palabra [inicio, fin] en segundos, por id de frase.
 * Se completa automáticamente cuando se genera o graba la voz (scripts/align).
 * Vacío = tiempos estimados del guion.
 */
export const VOICE_TIMING: Record<string, [number, number][]> = {};
