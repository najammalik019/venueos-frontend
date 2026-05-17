import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="layout">
      <div class="sidebar">
        <div class="brand">🏛️ VenueOS</div>
        <nav>
  <a class="nav-item" (click)="go('dashboard')">📊 Dashboard</a>
  <a class="nav-item" (click)="go('bookings')">📅 Bookings</a>
  <a class="nav-item" (click)="go('clients')">👥 Clients</a>
  <a class="nav-item" (click)="go('inventory')">📦 Inventory</a>
  <a class="nav-item" (click)="go('packages')">🎁 Packages</a>
  <a class="nav-item active">📊 Analytics</a>
  <a class="nav-item" (click)="go('halls')">🏛️ Halls</a>
</nav>
        <div class="user-info">
          <div class="user-name">{{ userName }}</div>
          <div class="user-role">{{ userRole }}</div>
          <button class="logout-btn" (click)="logout()">Sign out</button>
        </div>
      </div>

      <div class="main">
        <div class="page-header">
          <div>
            <h1>Analytics</h1>
            <p class="sub">Revenue insights and performance overview</p>
          </div>
          <div class="period-tabs">
            <button class="ptab" [class.active]="period==='week'" (click)="period='week'">This week</button>
            <button class="ptab" [class.active]="period==='month'" (click)="period='month'">This month</button>
            <button class="ptab" [class.active]="period==='year'" (click)="period='year'">This year</button>
          </div>
        </div>

        <!-- Key metrics -->
        <div class="metrics">
          <div class="metric-card">
            <div class="metric-icon">💰</div>
            <div class="metric-label">Total revenue</div>
            <div class="metric-value">₹{{ currentData.revenue }}</div>
            <div class="metric-delta up">↑ {{ currentData.revenueGrowth }}% vs last period</div>
          </div>
          <div class="metric-card">
            <div class="metric-icon">📅</div>
            <div class="metric-label">Total bookings</div>
            <div class="metric-value">{{ currentData.bookings }}</div>
            <div class="metric-delta up">↑ {{ currentData.bookingGrowth }}% vs last period</div>
          </div>
          <div class="metric-card">
            <div class="metric-icon">👥</div>
            <div class="metric-label">Total guests</div>
            <div class="metric-value">{{ currentData.guests }}</div>
            <div class="metric-delta up">↑ {{ currentData.guestGrowth }}% vs last period</div>
          </div>
          <div class="metric-card">
            <div class="metric-icon">⭐</div>
            <div class="metric-label">Avg booking value</div>
            <div class="metric-value">₹{{ currentData.avgValue }}</div>
            <div class="metric-delta up">↑ {{ currentData.avgGrowth }}% vs last period</div>
          </div>
        </div>

        <div class="charts-row">
          <!-- Monthly revenue chart -->
          <div class="chart-card wide">
            <h3>Monthly revenue</h3>
            <div class="bar-chart">
              <div class="bar-item" *ngFor="let m of monthlyRevenue">
                <div class="bar-wrap">
                  <div class="bar" [style.height]="getBarHeight(m.amount) + 'px'" [style.background]="m.current ? '#042C53' : '#B5D4F4'"></div>
                </div>
                <div class="bar-label">{{ m.month }}</div>
                <div class="bar-value">₹{{ m.display }}</div>
              </div>
            </div>
          </div>

          <!-- Package breakdown -->
          <div class="chart-card">
            <h3>Package breakdown</h3>
            <div class="donut-chart">
              <div class="donut-item" *ngFor="let p of packageBreakdown">
                <div class="donut-color" [style.background]="p.color"></div>
                <div class="donut-info">
                  <div class="donut-name">{{ p.name }}</div>
                  <div class="donut-pct">{{ p.percentage }}%</div>
                </div>
                <div class="donut-bar">
                  <div class="donut-fill" [style.width]="p.percentage + '%'" [style.background]="p.color"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="charts-row">
          <!-- Hall utilization -->
          <div class="chart-card">
            <h3>Hall utilization</h3>
            <div class="util-list">
              <div class="util-item" *ngFor="let h of hallUtilization">
                <div class="util-name">{{ h.name }}</div>
                <div class="util-bar">
                  <div class="util-fill" [style.width]="h.utilization + '%'"></div>
                </div>
                <div class="util-pct">{{ h.utilization }}%</div>
              </div>
            </div>
          </div>

          <!-- Top clients -->
          <div class="chart-card">
            <h3>Top clients by revenue</h3>
            <div class="top-clients">
              <div class="top-client" *ngFor="let c of topClients; let i = index">
                <div class="rank">{{ i + 1 }}</div>
                <div class="tc-avatar">{{ c.name[0] }}</div>
                <div class="tc-info">
                  <div class="tc-name">{{ c.name }}</div>
                  <div class="tc-bookings">{{ c.bookings }} bookings</div>
                </div>
                <div class="tc-amount">₹{{ c.amount }}</div>
              </div>
            </div>
          </div>

          <!-- Recent activity -->
          <div class="chart-card">
            <h3>Recent activity</h3>
            <div class="activity-list">
              <div class="activity-item" *ngFor="let a of recentActivity">
                <div class="activity-icon">{{ a.icon }}</div>
                <div class="activity-info">
                  <div class="activity-text">{{ a.text }}</div>
                  <div class="activity-time">{{ a.time }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    * { box-sizing: border-box; margin: 0; padding: 0; }
    .layout { display: flex; min-height: 100vh; font-family: 'Segoe UI', sans-serif; }
    .sidebar { width: 220px; background: #042C53; color: white; padding: 1.5rem; display: flex; flex-direction: column; position: fixed; height: 100vh; overflow-y: auto; }
    .brand { font-size: 1.2rem; font-weight: 600; margin-bottom: 2rem; }
    nav { display: flex; flex-direction: column; gap: 4px; flex: 1; }
    .nav-item { padding: 9px 12px; border-radius: 8px; cursor: pointer; color: #85B7EB; font-size: 0.9rem; }
    .nav-item:hover, .nav-item.active { background: rgba(255,255,255,0.1); color: white; }
    .user-info { border-top: 1px solid rgba(255,255,255,0.1); padding-top: 1rem; margin-top: 1rem; }
    .user-name { font-weight: 500; font-size: 0.9rem; }
    .user-role { font-size: 0.75rem; color: #85B7EB; margin-bottom: 8px; }
    .logout-btn { width: 100%; padding: 7px; background: rgba(255,255,255,0.1); color: white; border: none; border-radius: 8px; cursor: pointer; }
    .main { margin-left: 220px; padding: 2rem; flex: 1; background: #f8fafc; min-height: 100vh; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem; }
    h1 { font-size: 1.5rem; font-weight: 600; color: #1a1a2e; }
    .sub { font-size: 0.85rem; color: #64748b; margin-top: 2px; }
    .period-tabs { display: flex; gap: 6px; }
    .ptab { padding: 7px 14px; border-radius: 8px; border: 1.5px solid #e2e8f0; background: white; cursor: pointer; font-size: 0.83rem; color: #64748b; }
    .ptab.active { background: #042C53; color: white; border-color: #042C53; }
    .metrics { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 1.5rem; }
    .metric-card { background: white; border-radius: 12px; padding: 1rem; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
    .metric-icon { font-size: 1.5rem; margin-bottom: 8px; }
    .metric-label { font-size: 0.8rem; color: #64748b; margin-bottom: 4px; }
    .metric-value { font-size: 1.4rem; font-weight: 600; color: #1a1a2e; }
    .metric-delta { font-size: 0.75rem; margin-top: 4px; }
    .metric-delta.up { color: #3B6D11; }
    .charts-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 1.5rem; }
    .chart-card { background: white; border-radius: 12px; padding: 1.2rem; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
    .chart-card.wide { grid-column: span 2; }
    .chart-card h3 { font-size: 0.95rem; font-weight: 600; color: #1a1a2e; margin-bottom: 1rem; }
    .bar-chart { display: flex; align-items: flex-end; gap: 8px; height: 160px; padding-bottom: 30px; position: relative; }
    .bar-item { display: flex; flex-direction: column; align-items: center; flex: 1; }
    .bar-wrap { height: 120px; display: flex; align-items: flex-end; }
    .bar { width: 100%; border-radius: 4px 4px 0 0; transition: all 0.3s; min-height: 4px; }
    .bar-label { font-size: 0.7rem; color: #64748b; margin-top: 4px; }
    .bar-value { font-size: 0.65rem; color: #374151; font-weight: 500; }
    .donut-chart { display: flex; flex-direction: column; gap: 12px; }
    .donut-item { display: flex; align-items: center; gap: 10px; }
    .donut-color { width: 12px; height: 12px; border-radius: 50%; flex-shrink: 0; }
    .donut-info { width: 80px; }
    .donut-name { font-size: 0.82rem; color: #374151; font-weight: 500; }
    .donut-pct { font-size: 0.75rem; color: #64748b; }
    .donut-bar { flex: 1; height: 8px; background: #f1f5f9; border-radius: 4px; overflow: hidden; }
    .donut-fill { height: 100%; border-radius: 4px; }
    .util-list { display: flex; flex-direction: column; gap: 12px; }
    .util-item { display: flex; align-items: center; gap: 10px; }
    .util-name { font-size: 0.82rem; color: #374151; width: 120px; flex-shrink: 0; }
    .util-bar { flex: 1; height: 8px; background: #f1f5f9; border-radius: 4px; overflow: hidden; }
    .util-fill { height: 100%; background: #185FA5; border-radius: 4px; }
    .util-pct { font-size: 0.78rem; color: #64748b; width: 35px; text-align: right; }
    .top-clients { display: flex; flex-direction: column; gap: 10px; }
    .top-client { display: flex; align-items: center; gap: 10px; }
    .rank { width: 20px; font-size: 0.8rem; font-weight: 600; color: #64748b; }
    .tc-avatar { width: 32px; height: 32px; border-radius: 50%; background: #042C53; color: white; display: flex; align-items: center; justify-content: center; font-size: 0.85rem; font-weight: 600; flex-shrink: 0; }
    .tc-info { flex: 1; }
    .tc-name { font-size: 0.85rem; font-weight: 500; color: #1a1a2e; }
    .tc-bookings { font-size: 0.75rem; color: #64748b; }
    .tc-amount { font-size: 0.85rem; font-weight: 600; color: #042C53; }
    .activity-list { display: flex; flex-direction: column; gap: 10px; }
    .activity-item { display: flex; align-items: flex-start; gap: 10px; }
    .activity-icon { font-size: 1.2rem; flex-shrink: 0; }
    .activity-text { font-size: 0.82rem; color: #374151; }
    .activity-time { font-size: 0.75rem; color: #64748b; margin-top: 2px; }
  `]
})
export class AnalyticsComponent {
  period = 'month';

  constructor(private authService: AuthService, private router: Router) {}

  get userName(): string { const u = this.authService.currentUser; return u ? u.firstName + ' ' + u.lastName : ''; }
  get userRole(): string { return this.authService.currentUser?.role || ''; }
  logout(): void { this.authService.logout(); }
  go(page: string): void { this.router.navigate(['/' + page]); }

  get currentData(): any {
    const data: any = {
      week: { revenue: '1,85,000', revenueGrowth: 8, bookings: 4, bookingGrowth: 33, guests: 420, guestGrowth: 12, avgValue: '46,250', avgGrowth: 5 },
      month: { revenue: '6,55,000', revenueGrowth: 12, bookings: 24, bookingGrowth: 20, guests: 3200, guestGrowth: 18, avgValue: '1,20,000', avgGrowth: 8 },
      year: { revenue: '84,50,000', revenueGrowth: 23, bookings: 186, bookingGrowth: 15, guests: 28400, guestGrowth: 22, avgValue: '1,35,000', avgGrowth: 11 }
    };
    return data[this.period];
  }

  getBarHeight(amount: number): number {
    const max = Math.max(...this.monthlyRevenue.map(m => m.amount));
    return (amount / max) * 110;
  }

  monthlyRevenue = [
    { month: 'Nov', amount: 520000, display: '5.2L', current: false },
    { month: 'Dec', amount: 680000, display: '6.8L', current: false },
    { month: 'Jan', amount: 590000, display: '5.9L', current: false },
    { month: 'Feb', amount: 720000, display: '7.2L', current: false },
    { month: 'Mar', amount: 610000, display: '6.1L', current: false },
    { month: 'Apr', amount: 750000, display: '7.5L', current: false },
    { month: 'May', amount: 845000, display: '8.4L', current: true }
  ];

  packageBreakdown = [
    { name: 'Elite', percentage: 45, color: '#042C53' },
    { name: 'Premium', percentage: 38, color: '#185FA5' },
    { name: 'Essential', percentage: 17, color: '#B5D4F4' }
  ];

  hallUtilization = [
    { name: 'Grand Ballroom', utilization: 90 },
    { name: 'Conference Hall A', utilization: 75 },
    { name: 'Banquet Hall B', utilization: 60 },
    { name: 'Seminar Room 1', utilization: 55 },
    { name: 'Terrace Garden', utilization: 40 },
    { name: 'VIP Lounge', utilization: 25 }
  ];

  topClients = [
    { name: 'Ravi Patel', bookings: 3, amount: '6,20,000' },
    { name: 'Arjun Reddy', bookings: 2, amount: '3,70,000' },
    { name: 'Priya Sharma', bookings: 1, amount: '1,20,000' },
    { name: 'Mohammed Ali', bookings: 1, amount: '1,20,000' },
    { name: 'Sunita Verma', bookings: 1, amount: '45,000' }
  ];

  recentActivity = [
    { icon: '✅', text: 'Booking #1001 confirmed — Ravi Patel', time: '2 hours ago' },
    { icon: '📅', text: 'New booking by Priya Sharma — Corporate Summit', time: '5 hours ago' },
    { icon: '💰', text: 'Payment received ₹2,50,000 — Booking #1001', time: 'Yesterday' },
    { icon: '⚠️', text: 'Low stock alert — LED projector (4K)', time: 'Yesterday' },
    { icon: '👤', text: 'New client registered — Sunita Verma', time: '2 days ago' },
    { icon: '🎉', text: 'Booking #1003 completed — Arjun Reddy', time: '2 days ago' }
  ];
}