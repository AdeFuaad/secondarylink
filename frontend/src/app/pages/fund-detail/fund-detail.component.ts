import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FundsService, type Fund } from '../../services/funds.service';

@Component({
  selector: 'app-fund-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './fund-detail.component.html',
  styleUrl: './fund-detail.component.scss',
})
export class FundDetailComponent implements OnInit {
  fund = signal<Fund | null>(null);
  loading = signal(true);

  constructor(
    private fundsService: FundsService,
    private route: ActivatedRoute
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

  formatFundSize(fund: Fund): string {
    return `${fund.currency} ${fund.fundSize.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
}
