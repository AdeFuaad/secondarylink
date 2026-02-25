import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FundsService, type Fund, type FundRecord } from '../../services/funds.service';

type SortDir = 'asc' | 'desc' | null;
type SortKey = keyof Fund | 'strategies' | 'geographies' | 'managers';

const navigation = [
  { name: 'Home', href: '/', current: false },
  { name: 'Funds', href: '/admin', current: true },
];

function classNames(...classes: (string | boolean | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

@Component({
  selector: 'app-admin-table',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-table.component.html',
  styleUrl: './admin-table.component.scss',
})
export class AdminTableComponent implements OnInit {
  mobileMenuOpen = signal(false);
  searchOpen = signal(false);
  editModalOpen = signal(false);
  editFund = signal<Fund | null>(null);
  editFundLoading = signal(false);
  editSaveStatus = signal<'idle' | 'saved' | 'error'>('idle');
  editDeleteConfirm = signal(false);

  readonly navigation = navigation;
  readonly classNames = classNames;
  searchQuery = signal('');
  funds = signal<Fund[]>([]);
  loading = signal(true);
  filterName = signal('');
  filterCurrency = signal('');
  filterStrategy = signal('');
  filterGeography = signal('');
  filterManager = signal('');
  filterVintageMin = signal<number | null>(null);
  filterVintageMax = signal<number | null>(null);
  filterFundSizeMin = signal<number | null>(null);
  filterFundSizeMax = signal<number | null>(null);
  sortKey = signal<SortKey | null>(null);
  sortDir = signal<SortDir>(null);

  uniqueCurrencies = computed(() => {
    const set = new Set(this.funds().map((f) => f.currency));
    return Array.from(set).sort();
  });
  uniqueStrategies = computed(() => {
    const set = new Set<string>();
    this.funds().forEach((f) => f.strategies.forEach((s) => set.add(s)));
    return Array.from(set).sort();
  });
  uniqueGeographies = computed(() => {
    const set = new Set<string>();
    this.funds().forEach((f) => f.geographies.forEach((g) => set.add(g)));
    return Array.from(set).sort();
  });
  uniqueManagers = computed(() => {
    const set = new Set<string>();
    this.funds().forEach((f) => f.managers.forEach((m) => set.add(m)));
    return Array.from(set).sort();
  });

  /** Funds matching the search combobox query (by name); empty when query is empty */
  searchFilteredFunds = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (q === '') return [];
    return this.funds().filter((f) => f.name.toLowerCase().includes(q));
  });

  filteredAndSorted = computed(() => {
    let list = this.funds();
    const name = this.filterName().toLowerCase();
    if (name) list = list.filter((f) => f.name.toLowerCase().includes(name));
    const currency = this.filterCurrency();
    if (currency) list = list.filter((f) => f.currency === currency);
    const strategy = this.filterStrategy();
    if (strategy) list = list.filter((f) => f.strategies.includes(strategy));
    const geography = this.filterGeography();
    if (geography) list = list.filter((f) => f.geographies.includes(geography));
    const manager = this.filterManager();
    if (manager) list = list.filter((f) => f.managers.includes(manager));
    const vMin = this.filterVintageMin();
    if (vMin != null) list = list.filter((f) => f.vintage >= vMin);
    const vMax = this.filterVintageMax();
    if (vMax != null) list = list.filter((f) => f.vintage <= vMax);
    const fsMin = this.filterFundSizeMin();
    if (fsMin != null) list = list.filter((f) => f.fundSize >= fsMin);
    const fsMax = this.filterFundSizeMax();
    if (fsMax != null) list = list.filter((f) => f.fundSize <= fsMax);

    const key = this.sortKey();
    const dir = this.sortDir();
    if (key && dir) {
      list = [...list].sort((a, b) => {
        let aVal: string | number = '';
        let bVal: string | number = '';
        if (key === 'strategies' || key === 'geographies' || key === 'managers') {
          aVal = (a[key] as string[]).join(', ');
          bVal = (b[key] as string[]).join(', ');
        } else {
          aVal = a[key as keyof Fund] as string | number;
          bVal = b[key as keyof Fund] as string | number;
        }
        if (typeof aVal === 'string' && typeof bVal === 'string') {
          return dir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        }
        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return dir === 'asc' ? aVal - bVal : bVal - aVal;
        }
        return 0;
      });
    }
    return list;
  });

  constructor(
    private fundsService: FundsService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.fundsService.getFunds().subscribe((data) => {
      this.funds.set(data);
      this.loading.set(false);
    });
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((v) => !v);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  isNavCurrent(href: string): boolean {
    const url = this.router.url;
    if (href === '/') return url === '/' || url === '';
    return url === href || url.startsWith(href + '/');
  }

  openSearch(): void {
    this.searchOpen.set(true);
  }

  closeSearch(): void {
    this.searchOpen.set(false);
    this.searchQuery.set('');
  }

  selectFund(fund: Fund): void {
    this.router.navigate(['/fund', fund.id]);
    this.closeSearch();
  }

  openEditModal(fundId: number): void {
    this.editFund.set(null);
    this.editDeleteConfirm.set(false);
    this.editSaveStatus.set('idle');
    this.editFundLoading.set(true);
    this.editModalOpen.set(true);
    this.fundsService.getFund(fundId).subscribe((f) => {
      this.editFund.set(f);
      this.editFundLoading.set(false);
    });
  }

  closeEditModal(): void {
    const current = this.editFund();
    if (current) {
      this.funds.set(this.funds().map((f) => (f.id === current.id ? current : f)));
    }
    this.editModalOpen.set(false);
    this.editFund.set(null);
    this.editDeleteConfirm.set(false);
  }

  onEditBlur(field: keyof FundRecord, value: string | number): void {
    const f = this.editFund();
    if (!f) return;
    let updates: Partial<FundRecord>;
    if (field === 'strategies' || field === 'geographies' || field === 'managers') {
      const arr = (value as string).split(',').map((s) => s.trim()).filter(Boolean);
      updates = { [field]: arr };
    } else {
      updates = { [field]: value };
    }
    this.editSaveStatus.set('idle');
    this.fundsService.updateFund(f.id, updates).subscribe((updated) => {
      if (updated) {
        this.editFund.set(updated);
        this.editSaveStatus.set('saved');
        setTimeout(() => this.editSaveStatus.set('idle'), 2000);
      } else {
        this.editSaveStatus.set('error');
      }
    });
  }

  updateEditFund<K extends keyof Fund>(key: K, value: Fund[K]): void {
    const f = this.editFund();
    if (f) this.editFund.set({ ...f, [key]: value });
  }

  setEditStrategies(value: string): void {
    this.updateEditFund('strategies', value.split(',').map((s) => s.trim()).filter(Boolean));
  }

  setEditGeographies(value: string): void {
    this.updateEditFund('geographies', value.split(',').map((s) => s.trim()).filter(Boolean));
  }

  setEditManagers(value: string): void {
    this.updateEditFund('managers', value.split(',').map((s) => s.trim()).filter(Boolean));
  }

  deleteEditFund(): void {
    if (!this.editDeleteConfirm()) return;
    const f = this.editFund();
    if (!f) return;
    this.fundsService.deleteFund(f.id).subscribe((ok) => {
      if (ok) {
        this.funds.set(this.funds().filter((x) => x.id !== f.id));
        this.closeEditModal();
      }
    });
  }

  clearFilters(): void {
    this.filterName.set('');
    this.filterCurrency.set('');
    this.filterStrategy.set('');
    this.filterGeography.set('');
    this.filterManager.set('');
    this.filterVintageMin.set(null);
    this.filterVintageMax.set(null);
    this.filterFundSizeMin.set(null);
    this.filterFundSizeMax.set(null);
  }

  cycleSort(key: SortKey): void {
    const current = this.sortKey();
    const dir = this.sortDir();
    if (current !== key) {
      this.sortKey.set(key);
      this.sortDir.set('asc');
    } else {
      if (dir === 'asc') this.sortDir.set('desc');
      else {
        this.sortKey.set(null);
        this.sortDir.set(null);
      }
    }
  }

  formatFundSize(fund: Fund): string {
    return `${fund.currency} ${fund.fundSize.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  avgFundSize(): string {
    const list = this.funds();
    if (list.length === 0) return '—';
    const sum = list.reduce((a, f) => a + f.fundSize, 0);
    const avg = sum / list.length;
    return avg.toLocaleString(undefined, { maximumFractionDigits: 0 });
  }
}
