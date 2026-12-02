/**
 * Punto único de acceso a la API.
 * - demo (por defecto, GitHub Pages): todo simulado en el navegador.
 * - live (VITE_API_MODE=live, Netlify): Google Calendar real vía funciones.
 */
import { demoApi } from './demo.js'
import { httpApi } from './http.js'

export const api = import.meta.env.VITE_API_MODE === 'live' ? httpApi : demoApi
