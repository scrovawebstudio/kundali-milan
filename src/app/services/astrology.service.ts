import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import {
  ApiResponse, KundaliMilanInput, KundaliMilanResult,
  BhavishyaInput, BhavishyaResult, MedicalResult
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class AstrologyService {
  /* Matching and Bhavishya are calculated in the browser. Only the blood group report still comes from the server. */
  private readonly base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  calculateKundaliMilan(input: KundaliMilanInput): Observable<KundaliMilanResult> {
    return from(import('../content/milan').then(m => m.kundaliMilan(input, new Date())));
  }

  calculateBhavishya(input: BhavishyaInput): Observable<BhavishyaResult> {
    return from(import('../content/bhavishya').then(m => m.bhavishya(input, new Date())));
  }

  analyzeMedical(boyBG: string, girlBG: string): Observable<MedicalResult> {
    return this.http.post<ApiResponse<MedicalResult>>(`${this.base}/medical`, { boyBG, girlBG })
      .pipe(map(r => r.data));
  }
}
