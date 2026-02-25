import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { FundsService, type Fund, type FundRecord } from '../../services/funds.service';

@Component({
  selector: 'app-fund-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './fund-edit.component.html',
  styleUrl: './fund-edit.component.scss',
})
export class FundEditComponent implements OnInit {
  fund = signal<Fund | null>(null);
  loading = signal(true);
  saveStatus = signal<'idle' | 'saved' | 'error'>('idle');
  savingField = signal<string | null>(null);
  deleteConfirm = signal(false);

  constructor(
    private fundsService: FundsService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    const numId = id != null ? parseInt(id, 10) : NaN;
    if (Number.isNaN(numId)) {
      this.loading.set(false);
      return;
    }
    this.fundsService.getFund(numId).subscribe((data) => {
      this.fund.set(data);
      this.loading.set(false);
    });
  }

  get fundValue(): Fund | null {
    return this.fund();
  }

  onBlur(field: keyof FundRecord, value: string | number): void {
    const f = this.fund();
    if (!f) return;
    this.savingField.set(field);
    this.saveStatus.set('idle');
    let updates: Partial<FundRecord>;
    if (field === 'strategies' || field === 'geographies' || field === 'managers') {
      const arr = (value as string).split(',').map((s) => s.trim()).filter(Boolean);
      updates = { [field]: arr };
    } else {
      updates = { [field]: value };
    }
    this.fundsService.updateFund(f.id, updates).subscribe((updated) => {
      this.savingField.set(null);
      if (updated) {
        this.fund.set(updated);
        this.saveStatus.set('saved');
        setTimeout(() => this.saveStatus.set('idle'), 2000);
      } else {
        this.saveStatus.set('error');
      }
    });
  }

  deleteFund(): void {
    if (!this.deleteConfirm()) return;
    const f = this.fund();
    if (!f) return;
    this.fundsService.deleteFund(f.id).subscribe((ok) => {
      if (ok) this.router.navigate(['/admin']);
    });
  }

  updateName(value: string): void {
    const f = this.fund();
    if (f) this.fund.set({ ...f, name: value });
  }

  updateCurrency(value: string): void {
    const f = this.fund();
    if (f) this.fund.set({ ...f, currency: value });
  }

  updateFundSize(value: number | string): void {
    const f = this.fund();
    if (f) this.fund.set({ ...f, fundSize: typeof value === 'string' ? parseFloat(value) || 0 : value });
  }

  updateVintage(value: number | string): void {
    const f = this.fund();
    if (f) this.fund.set({ ...f, vintage: typeof value === 'string' ? parseInt(String(value), 10) || 0 : value });
  }

  updateStrategies(value: string): void {
    const f = this.fund();
    if (f) this.fund.set({ ...f, strategies: value.split(',').map((s) => s.trim()).filter(Boolean) });
  }

  updateGeographies(value: string): void {
    const f = this.fund();
    if (f) this.fund.set({ ...f, geographies: value.split(',').map((s) => s.trim()).filter(Boolean) });
  }

  updateManagers(value: string): void {
    const f = this.fund();
    if (f) this.fund.set({ ...f, managers: value.split(',').map((s) => s.trim()).filter(Boolean) });
  }

  updateDescription(value: string): void {
    const f = this.fund();
    if (f) this.fund.set({ ...f, description: value });
  }
}
