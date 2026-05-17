import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="layout">
      <div class="sidebar">
        <div class="brand">🏛️ VenueOS</div>
        <nav>
  <a class="nav-item" (click)="go('dashboard')">📊 Dashboard</a>
  <a class="nav-item" (click)="go('bookings')">📅 Bookings</a>
  <a class="nav-item active">👥 Clients</a>
  <a class="nav-item" (click)="go('inventory')">📦 Inventory</a>
  <a class="nav-item" (click)="go('packages')">🎁 Packages</a>
  <a class="nav-item" (click)="go('analytics')">📊 Analytics</a>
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
            <h1>Clients</h1>
            <p class="sub">Manage your client database and booking history</p>
          </div>
          <button class="btn-add" (click)="showAdd=true">+ Add client</button>
        </div>

        <!-- Stats -->
        <div class="stats">
          <div class="stat-card"><div class="stat-label">Total clients</div><div class="stat-value">{{ clients.length }}</div></div>
          <div class="stat-card"><div class="stat-label">Active clients</div><div class="stat-value">{{ activeClients }}</div></div>
          <div class="stat-card"><div class="stat-label">VIP clients</div><div class="stat-value">{{ vipClients }}</div></div>
          <div class="stat-card"><div class="stat-label">Total spent</div><div class="stat-value">₹{{ totalSpent }}</div></div>
        </div>

        <!-- Search -->
        <div class="search-bar">
          <input type="text" [(ngModel)]="searchText" placeholder="Search clients by name, email or phone..." />
        </div>

        <!-- Clients grid -->
        <div class="clients-grid">
          <div class="client-card" *ngFor="let c of filteredClients; let i = index">
            <div class="client-top">
              <div class="avatar">{{ c.name[0] }}</div>
              <div>
                <div class="client-name">{{ c.name }}</div>
                <div class="client-type" [class]="c.type === 'VIP' ? 'type-vip' : 'type-regular'">{{ c.type }}</div>
              </div>
            </div>
            <div class="client-details">
              <div class="detail-item">📧 {{ c.email }}</div>
              <div class="detail-item">📞 {{ c.phone }}</div>
              <div class="detail-item">📅 Last booking: {{ c.lastBooking }}</div>
              <div class="detail-item">🎯 Total bookings: {{ c.totalBookings }}</div>
              <div class="detail-item">💰 Total spent: ₹{{ c.totalSpent.toLocaleString('en-IN') }}</div>
            </div>
            <div class="client-actions">
              <button class="btn-edit" (click)="editClient(i)">Edit</button>
              <button class="btn-view" (click)="viewHistory(c)">History</button>
              <button class="btn-delete" (click)="deleteClient(i)">Delete</button>
            </div>
          </div>
        </div>

        <!-- Add Client Modal -->
        <div class="modal-overlay" *ngIf="showAdd">
          <div class="modal">
            <div class="modal-header">
              <h3>Add new client</h3>
              <button class="modal-close" (click)="showAdd=false">X</button>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Full name</label><input type="text" [(ngModel)]="newClient.name" placeholder="e.g. Ravi Patel" /></div>
              <div class="form-group"><label>Email</label><input type="email" [(ngModel)]="newClient.email" placeholder="ravi@gmail.com" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Phone</label><input type="text" [(ngModel)]="newClient.phone" placeholder="+91 9999999999" /></div>
              <div class="form-group"><label>Client type</label>
                <select [(ngModel)]="newClient.type">
                  <option>Regular</option>
                  <option>VIP</option>
                </select>
              </div>
            </div>
            <div class="form-group"><label>Address</label><input type="text" [(ngModel)]="newClient.address" placeholder="City, State" /></div>
            <div class="form-group"><label>Notes</label><input type="text" [(ngModel)]="newClient.notes" placeholder="Any special notes..." /></div>
            <div class="modal-actions">
              <button class="btn-cancel" (click)="showAdd=false">Cancel</button>
              <button class="btn-save" (click)="addClient()">Add client</button>
            </div>
          </div>
        </div>

        <!-- Edit Client Modal -->
        <div class="modal-overlay" *ngIf="showEdit">
          <div class="modal">
            <div class="modal-header">
              <h3>Edit client</h3>
              <button class="modal-close" (click)="showEdit=false">X</button>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Full name</label><input type="text" [(ngModel)]="editingClient.name" /></div>
              <div class="form-group"><label>Email</label><input type="email" [(ngModel)]="editingClient.email" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Phone</label><input type="text" [(ngModel)]="editingClient.phone" /></div>
              <div class="form-group"><label>Client type</label>
                <select [(ngModel)]="editingClient.type">
                  <option>Regular</option>
                  <option>VIP</option>
                </select>
              </div>
            </div>
            <div class="form-group"><label>Address</label><input type="text" [(ngModel)]="editingClient.address" /></div>
            <div class="modal-actions">
              <button class="btn-cancel" (click)="showEdit=false">Cancel</button>
              <button class="btn-save" (click)="saveClient()">Save changes</button>
            </div>
          </div>
        </div>

        <!-- History Modal -->
        <div class="modal-overlay" *ngIf="showHistory">
          <div class="modal">
            <div class="modal-header">
              <h3>Booking history — {{ historyClient?.name }}</h3>
              <button class="modal-close" (click)="showHistory=false">X</button>
            </div>
            <div class="history-list" *ngIf="historyClient">
              <div class="history-item" *ngFor="let h of historyClient.history">
                <div class="history-event">{{ h.event }}</div>
                <div class="history-details">{{ h.hall }} · {{ h.date }} · ₹{{ h.amount.toLocaleString('en-IN') }}</div>
                <span class="pill" [class]="h.status === 'Completed' ? 'pill-completed' : 'pill-confirmed'">{{ h.status }}</span>
              </div>
              <div class="no-history" *ngIf="historyClient.history.length === 0">No booking history yet.</div>
            </div>
            <div class="modal-actions">
              <button class="btn-save" (click)="showHistory=false">Close</button>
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
    .btn-add { padding: 10px 20px; background: #042C53; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 500; }
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 1.5rem; }
    .stat-card { background: white; border-radius: 12px; padding: 1rem; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
    .stat-label { font-size: 0.8rem; color: #64748b; margin-bottom: 6px; }
    .stat-value { font-size: 1.5rem; font-weight: 600; color: #1a1a2e; }
    .search-bar { margin-bottom: 1.5rem; }
    .search-bar input { width: 100%; padding: 10px 16px; border: 1.5px solid #e2e8f0; border-radius: 8px; font-size: 0.9rem; outline: none; background: white; }
    .search-bar input:focus { border-color: #185FA5; }
    .clients-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
    .client-card { background: white; border-radius: 12px; padding: 1.2rem; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
    .client-top { display: flex; align-items: center; gap: 12px; margin-bottom: 1rem; }
    .avatar { width: 44px; height: 44px; border-radius: 50%; background: #042C53; color: white; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; font-weight: 600; flex-shrink: 0; }
    .client-name { font-weight: 600; color: #1a1a2e; font-size: 0.95rem; }
    .client-type { font-size: 0.75rem; padding: 2px 8px; border-radius: 20px; display: inline-block; margin-top: 2px; }
    .type-vip { background: #FEF3C7; color: #92400E; font-weight: 500; }
    .type-regular { background: #E0E7FF; color: #3730A3; }
    .client-details { display: flex; flex-direction: column; gap: 5px; margin-bottom: 1rem; }
    .detail-item { font-size: 0.82rem; color: #64748b; }
    .client-actions { display: flex; gap: 8px; }
    .btn-edit { padding: 5px 10px; background: #E6F1FB; color: #185FA5; border: none; border-radius: 6px; cursor: pointer; font-size: 0.8rem; }
    .btn-view { padding: 5px 10px; background: #EAF3DE; color: #3B6D11; border: none; border-radius: 6px; cursor: pointer; font-size: 0.8rem; }
    .btn-delete { padding: 5px 10px; background: #FCEBEB; color: #A32D2D; border: none; border-radius: 6px; cursor: pointer; font-size: 0.8rem; }
    .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1rem; }
    .modal { background: white; border-radius: 16px; padding: 1.5rem; width: 560px; max-width: 100%; max-height: 90vh; overflow-y: auto; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.2rem; }
    .modal-header h3 { font-size: 1.1rem; font-weight: 600; color: #1a1a2e; }
    .modal-close { background: none; border: none; font-size: 1rem; cursor: pointer; color: #64748b; }
    .form-row { display: flex; gap: 12px; }
    .form-row .form-group { flex: 1; }
    .form-group { display: flex; flex-direction: column; gap: 5px; margin-bottom: 0.85rem; }
    .form-group label { font-size: 0.82rem; font-weight: 500; color: #374151; }
    .form-group input, .form-group select { padding: 8px 12px; border: 1.5px solid #e2e8f0; border-radius: 8px; font-size: 0.9rem; outline: none; }
    .modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 1rem; }
    .btn-cancel { padding: 8px 16px; border: 1.5px solid #e2e8f0; background: white; border-radius: 8px; cursor: pointer; }
    .btn-save { padding: 8px 16px; background: #042C53; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 500; }
    .history-list { display: flex; flex-direction: column; gap: 12px; margin-bottom: 1rem; }
    .history-item { background: #f8fafc; border-radius: 8px; padding: 12px; display: flex; justify-content: space-between; align-items: center; }
    .history-event { font-weight: 500; color: #1a1a2e; font-size: 0.9rem; }
    .history-details { font-size: 0.8rem; color: #64748b; margin-top: 2px; }
    .no-history { text-align: center; color: #64748b; padding: 2rem; }
    .pill { padding: 3px 10px; border-radius: 20px; font-size: 0.75rem; font-weight: 500; }
    .pill-completed { background: #E0E7FF; color: #3730A3; }
    .pill-confirmed { background: #EAF3DE; color: #3B6D11; }
  `]
})
export class ClientsComponent {
  showAdd = false;
  showEdit = false;
  showHistory = false;
  historyClient: any = null;
  editingClient: any = {};
  editingIndex = -1;
  searchText = '';

  newClient = { name: '', email: '', phone: '', type: 'Regular', address: '', notes: '' };

  constructor(private authService: AuthService, private router: Router) {}

  get userName(): string { const u = this.authService.currentUser; return u ? u.firstName + ' ' + u.lastName : ''; }
  get userRole(): string { return this.authService.currentUser?.role || ''; }
  logout(): void { this.authService.logout(); }
  go(page: string): void { this.router.navigate(['/' + page]); }

  get activeClients(): number { return this.clients.filter(c => c.totalBookings > 0).length; }
  get vipClients(): number { return this.clients.filter(c => c.type === 'VIP').length; }
  get totalSpent(): string {
    return this.clients.reduce((sum, c) => sum + c.totalSpent, 0).toLocaleString('en-IN');
  }

  get filteredClients(): any[] {
    if (!this.searchText) return this.clients;
    const s = this.searchText.toLowerCase();
    return this.clients.filter(c =>
      c.name.toLowerCase().includes(s) ||
      c.email.toLowerCase().includes(s) ||
      c.phone.includes(s)
    );
  }

  addClient(): void {
    if (!this.newClient.name) return;
    this.clients.push({ ...this.newClient, totalBookings: 0, totalSpent: 0, lastBooking: 'No bookings yet', history: [] });
    this.newClient = { name: '', email: '', phone: '', type: 'Regular', address: '', notes: '' };
    this.showAdd = false;
  }

  editClient(i: number): void {
    this.editingIndex = i;
    this.editingClient = { ...this.clients[i] };
    this.showEdit = true;
  }

  saveClient(): void {
    this.clients[this.editingIndex] = { ...this.clients[this.editingIndex], ...this.editingClient };
    this.showEdit = false;
  }

  deleteClient(i: number): void {
    if (confirm('Delete this client?')) this.clients.splice(i, 1);
  }

  viewHistory(client: any): void {
    this.historyClient = client;
    this.showHistory = true;
  }

  clients = [
    { name: 'Ravi Patel', email: 'ravi@gmail.com', phone: '+91 9876543210', type: 'VIP', address: 'Hyderabad, Telangana', notes: 'Prefers Grand Ballroom', totalBookings: 3, totalSpent: 620000, lastBooking: '2026-05-20', history: [
      { event: 'Wedding Reception', hall: 'Grand Ballroom', date: '2026-05-20', amount: 250000, status: 'Confirmed' },
      { event: 'Anniversary Party', hall: 'Banquet Hall B', date: '2025-12-15', amount: 120000, status: 'Completed' },
      { event: 'Birthday Celebration', hall: 'Terrace Garden', date: '2025-06-10', amount: 120000, status: 'Completed' }
    ]},
    { name: 'Priya Sharma', email: 'priya@gmail.com', phone: '+91 9876543211', type: 'Regular', address: 'Bangalore, Karnataka', notes: '', totalBookings: 1, totalSpent: 120000, lastBooking: '2026-05-22', history: [
      { event: 'Corporate Summit', hall: 'Conference Hall A', date: '2026-05-22', amount: 120000, status: 'Confirmed' }
    ]},
    { name: 'Arjun Reddy', email: 'arjun@gmail.com', phone: '+91 9876543212', type: 'VIP', address: 'Hyderabad, Telangana', notes: 'Repeat customer', totalBookings: 2, totalSpent: 370000, lastBooking: '2026-05-18', history: [
      { event: 'Birthday Party', hall: 'Banquet Hall B', date: '2026-05-18', amount: 120000, status: 'Completed' },
      { event: 'Corporate Dinner', hall: 'Grand Ballroom', date: '2025-11-20', amount: 250000, status: 'Completed' }
    ]},
    { name: 'Sunita Verma', email: 'sunita@gmail.com', phone: '+91 9876543213', type: 'Regular', address: 'Mumbai, Maharashtra', notes: '', totalBookings: 1, totalSpent: 45000, lastBooking: '2026-05-25', history: [
      { event: 'Product Launch', hall: 'Seminar Room 1', date: '2026-05-25', amount: 45000, status: 'Confirmed' }
    ]},
    { name: 'Mohammed Ali', email: 'mali@gmail.com', phone: '+91 9876543214', type: 'Regular', address: 'Chennai, Tamil Nadu', notes: '', totalBookings: 1, totalSpent: 120000, lastBooking: '2026-05-30', history: [
      { event: 'Engagement Ceremony', hall: 'Terrace Garden', date: '2026-05-30', amount: 120000, status: 'Confirmed' }
    ]}
  ];
}