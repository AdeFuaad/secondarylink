import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';

export interface FundRecord {
  name: string;
  strategies: string[];
  geographies: string[];
  currency: string;
  fundSize: number;
  vintage: number;
  managers: string[];
  description: string;
}

export interface Fund extends FundRecord {
  id: number;
}

@Injectable({ providedIn: 'root' })
export class FundsService {
  private api = '/api';

  constructor(private http: HttpClient) {}

  getFunds(): Observable<Fund[]> {
    return this.http.get<Fund[]>(`${this.api}/funds`).pipe(
      catchError(() => of([]))
    );
  }

  getFund(id: number): Observable<Fund | null> {
    return this.http.get<Fund>(`${this.api}/funds/${id}`).pipe(
      catchError(() => of(null))
    );
  }

  updateFund(id: number, updates: Partial<FundRecord>): Observable<Fund | null> {
    return this.http.patch<Fund>(`${this.api}/funds/${id}`, updates).pipe(
      catchError(() => of(null))
    );
  }

  deleteFund(id: number): Observable<boolean> {
    return this.http.delete<{ success: boolean }>(`${this.api}/funds/${id}`).pipe(
      map((res) => res.success),
      catchError(() => of(false))
    );
  }
}
