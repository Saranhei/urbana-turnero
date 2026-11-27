/**
 * Punto único de acceso a la API. Hoy solo existe el modo demo; cuando estén
 * las funciones de Netlify (Google Calendar, Mercado Pago, WhatsApp) se suma
 * src/api/http.js con la misma interfaz y se elige con VITE_API_MODE=live.
 */
import { demoApi } from './demo.js'

export const api = demoApi
