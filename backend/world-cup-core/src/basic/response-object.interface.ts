/**
 * Wrapper estándar para todas las respuestas del BFF.
 * Replica el patrón ResponseObject<T> de la WorldCupAPI.
 */
import { ResponseMessage } from './response-message';

export interface ResponseObject<T> {
  serverTime: string;
  success: boolean;
  responseMessage: ResponseMessage;
  data: T;
}
