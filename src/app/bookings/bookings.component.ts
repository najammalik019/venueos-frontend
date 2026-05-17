import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../shared/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="layout">
      <div class="sidebar">
        <div class="brand">🏛️ VenueOS</div>
        <nav>
  <a class="nav-item" (click)="go('dashboard')">📊 Dashboard</a>
  <a class="nav-item active">📅 Bookings</a>
  <a class="nav-item" (click)="go('clients')">👥 Clients</a>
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
            <h1>Bookings</h1>
            <p class="sub">Manage all hall bookings and reservations</p>
          </div>
          <button class="btn-add" (click)="showAdd=true">+ New booking</button>
        </div>

        <!-- Stats -->
        <div class="stats">
          <div class="stat-card"><div class="stat-label">Total bookings</div><div class="stat-value">{{ bookings.length }}</div></div>
          <div class="stat-card"><div class="stat-label">Confirmed</div><div class="stat-value">{{ countByStatus('Confirmed') }}</div></div>
          <div class="stat-card"><div class="stat-label">Pending</div><div class="stat-value">{{ countByStatus('Pending') }}</div></div>
          <div class="stat-card"><div class="stat-label">Total revenue</div><div class="stat-value">₹{{ totalRevenue }}</div></div>
        </div>

        <!-- Filter tabs -->
        <div class="filter-tabs">
          <button class="ftab" [class.active]="filter==='All'" (click)="filter='All'">All</button>
          <button class="ftab" [class.active]="filter==='Pending'" (click)="filter='Pending'">Pending</button>
          <button class="ftab" [class.active]="filter==='Confirmed'" (click)="filter='Confirmed'">Confirmed</button>
          <button class="ftab" [class.active]="filter==='Completed'" (click)="filter='Completed'">Completed</button>
          <button class="ftab" [class.active]="filter==='Cancelled'" (click)="filter='Cancelled'">Cancelled</button>
        </div>

        <!-- Bookings table -->
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Client</th>
                <th>Event</th>
                <th>Hall</th>
                <th>Date</th>
                <th>Guests</th>
                <th>Package</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let b of filteredBookings; let i = index">
                <td>#{{ b.id }}</td>
                <td>
                  <div class="client-name">{{ b.clientName }}</div>
                  <div class="client-email">{{ b.clientEmail }}</div>
                </td>
                <td>{{ b.eventName }}</td>
                <td>{{ b.hall }}</td>
                <td>{{ b.date }}</td>
                <td>{{ b.guests }}</td>
                <td>{{ b.package }}</td>
                <td>₹{{ b.amount }}</td>
                <td><span class="pill" [class]="getStatusClass(b.status)">{{ b.status }}</span></td>
                <td>
                  <button class="btn-confirm" *ngIf="b.status==='Pending'" (click)="updateStatus(b, 'Confirmed')">Confirm</button>
                  <button class="btn-complete" *ngIf="b.status==='Confirmed'" (click)="updateStatus(b, 'Completed')">Complete</button>
                  <button class="btn-cancel-booking" *ngIf="b.status!=='Cancelled' && b.status!=='Completed'" (click)="updateStatus(b, 'Cancelled')">Cancel</button>
                  <button class="btn-edit" (click)="editBooking(b, i)">Edit</button>
<button class="btn-invoice" (click)="generateInvoice(b)">Invoice</button>
<button class="btn-delete" (click)="deleteBooking(i)">Delete</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Add Booking Modal -->
        <div class="modal-overlay" *ngIf="showAdd">
          <div class="modal">
            <div class="modal-header">
              <h3>New booking</h3>
              <button class="modal-close" (click)="showAdd=false">X</button>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Client name</label><input type="text" [(ngModel)]="newBooking.clientName" placeholder="Full name" /></div>
              <div class="form-group"><label>Client email</label><input type="email" [(ngModel)]="newBooking.clientEmail" placeholder="email@example.com" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Phone</label><input type="text" [(ngModel)]="newBooking.phone" placeholder="+91 9999999999" /></div>
              <div class="form-group"><label>Event name</label><input type="text" [(ngModel)]="newBooking.eventName" placeholder="e.g. Wedding Reception" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Hall</label>
                <select [(ngModel)]="newBooking.hall">
                  <option>Grand Ballroom</option>
                  <option>Conference Hall A</option>
                  <option>Banquet Hall B</option>
                  <option>Terrace Garden</option>
                  <option>Seminar Room 1</option>
                  <option>VIP Lounge</option>
                </select>
              </div>
              <div class="form-group"><label>Event date</label><input type="date" [(ngModel)]="newBooking.date" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Start time</label><input type="time" [(ngModel)]="newBooking.startTime" /></div>
              <div class="form-group"><label>End time</label><input type="time" [(ngModel)]="newBooking.endTime" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Number of guests</label><input type="number" [(ngModel)]="newBooking.guests" /></div>
              <div class="form-group"><label>Package</label>
                <select [(ngModel)]="newBooking.package">
                  <option>Essential</option>
                  <option>Premium</option>
                  <option>Elite</option>
                  <option>Custom</option>
                </select>
              </div>
            </div>
            <div class="form-group"><label>Total amount (₹)</label><input type="number" [(ngModel)]="newBooking.amount" placeholder="0" /></div>
            <div class="form-group"><label>Notes</label><input type="text" [(ngModel)]="newBooking.notes" placeholder="Any special requirements..." /></div>
            <div class="modal-actions">
              <button class="btn-cancel" (click)="showAdd=false">Cancel</button>
              <button class="btn-save" (click)="addBooking()">Create booking</button>
            </div>
          </div>
        </div>
<!-- Edit Booking Modal -->
<div class="modal-overlay" *ngIf="showEdit">
  <div class="modal">
    <div class="modal-header">
      <h3>Edit booking #{{ editingBooking?.id }}</h3>
      <button class="modal-close" (click)="showEdit=false">X</button>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Client name</label><input type="text" [(ngModel)]="editingBooking.clientName" /></div>
      <div class="form-group"><label>Client email</label><input type="email" [(ngModel)]="editingBooking.clientEmail" /></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Phone</label><input type="text" [(ngModel)]="editingBooking.phone" /></div>
      <div class="form-group"><label>Event name</label><input type="text" [(ngModel)]="editingBooking.eventName" /></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Hall</label>
        <select [(ngModel)]="editingBooking.hall">
          <option>Grand Ballroom</option>
          <option>Conference Hall A</option>
          <option>Banquet Hall B</option>
          <option>Terrace Garden</option>
          <option>Seminar Room 1</option>
          <option>VIP Lounge</option>
        </select>
      </div>
      <div class="form-group"><label>Event date</label><input type="date" [(ngModel)]="editingBooking.date" /></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Start time</label><input type="time" [(ngModel)]="editingBooking.startTime" /></div>
      <div class="form-group"><label>End time</label><input type="time" [(ngModel)]="editingBooking.endTime" /></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Guests</label><input type="number" [(ngModel)]="editingBooking.guests" /></div>
      <div class="form-group"><label>Package</label>
        <select [(ngModel)]="editingBooking.package">
          <option>Essential</option>
          <option>Premium</option>
          <option>Elite</option>
          <option>Custom</option>
        </select>
      </div>
    </div>
    <div class="form-group"><label>Total amount (₹)</label><input type="number" [(ngModel)]="editingBooking.amount" /></div>
    <div class="form-group"><label>Notes</label><input type="text" [(ngModel)]="editingBooking.notes" /></div>
    <div class="modal-actions">
      <button class="btn-cancel" (click)="showEdit=false">Cancel</button>
      <button class="btn-save" (click)="saveBooking()">Save changes</button>
    </div>
  </div>
</div>
        <!-- Invoice Modal -->
        <div class="modal-overlay" *ngIf="showInvoice">
          <div class="modal invoice-modal">
            <div class="invoice-header">
              <div>
                <h2>INVOICE</h2>
                <p>VenueOS Convention Hall</p>
              </div>
              <button class="modal-close" (click)="showInvoice=false">X</button>
            </div>
            <div class="invoice-details" *ngIf="invoiceBooking">
              <div class="invoice-row"><span>Invoice #</span><span>INV-{{ invoiceBooking.id }}</span></div>
              <div class="invoice-row"><span>Date</span><span>{{ today }}</span></div>
              <div class="invoice-divider"></div>
              <div class="invoice-row"><span>Client</span><span>{{ invoiceBooking.clientName }}</span></div>
              <div class="invoice-row"><span>Email</span><span>{{ invoiceBooking.clientEmail }}</span></div>
              <div class="invoice-divider"></div>
              <div class="invoice-row"><span>Event</span><span>{{ invoiceBooking.eventName }}</span></div>
              <div class="invoice-row"><span>Hall</span><span>{{ invoiceBooking.hall }}</span></div>
              <div class="invoice-row"><span>Date</span><span>{{ invoiceBooking.date }}</span></div>
              <div class="invoice-row"><span>Time</span><span>{{ invoiceBooking.startTime }} - {{ invoiceBooking.endTime }}</span></div>
              <div class="invoice-row"><span>Guests</span><span>{{ invoiceBooking.guests }}</span></div>
              <div class="invoice-row"><span>Package</span><span>{{ invoiceBooking.package }}</span></div>
              <div class="invoice-divider"></div>
              <div class="invoice-row total"><span>TOTAL AMOUNT</span><span>₹{{ invoiceBooking.amount }}</span></div>
              <div class="invoice-row"><span>Status</span><span>{{ invoiceBooking.status }}</span></div>
            </div>
            <div class="modal-actions">
              <button class="btn-cancel" (click)="showInvoice=false">Close</button>
              <button class="btn-save" (click)="printInvoice()">Print / Save PDF</button>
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
    .nav-item:hover { background: rgba(255,255,255,0.1); color: white; }
    .user-info { border-top: 1px solid rgba(255,255,255,0.1); padding-top: 1rem; margin-top: 1rem; }
    .user-name { font-weight: 500; font-size: 0.9rem; }
    .user-role { font-size: 0.75rem; color: #85B7EB; margin-bottom: 8px; }
    .logout-btn { width: 100%; padding: 7px; background: rgba(255,255,255,0.1); color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 0.82rem; }
    .main { margin-left: 220px; padding: 2rem; flex: 1; background: #f8fafc; min-height: 100vh; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem; }
    h1 { font-size: 1.5rem; font-weight: 600; color: #1a1a2e; }
    .sub { font-size: 0.85rem; color: #64748b; margin-top: 2px; }
    .btn-add { padding: 10px 20px; background: #042C53; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 500; white-space: nowrap; }
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 1.5rem; }
    .stat-card { background: white; border-radius: 12px; padding: 1rem; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
    .stat-label { font-size: 0.8rem; color: #64748b; margin-bottom: 6px; }
    .stat-value { font-size: 1.5rem; font-weight: 600; color: #1a1a2e; }
    .filter-tabs { display: flex; gap: 8px; margin-bottom: 1rem; }
    .ftab { padding: 7px 16px; border-radius: 20px; border: 1.5px solid #e2e8f0; background: white; cursor: pointer; font-size: 0.85rem; color: #64748b; }
    .ftab.active { background: #042C53; color: white; border-color: #042C53; }
    .table-wrap { background: white; border-radius: 12px; overflow: auto; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
    .table { width: 100%; border-collapse: collapse; font-size: 0.85rem; min-width: 900px; }
    .table th { text-align: left; padding: 12px 14px; border-bottom: 1px solid #e2e8f0; font-size: 0.75rem; color: #64748b; text-transform: uppercase; font-weight: 600; white-space: nowrap; }
    .table td { padding: 12px 14px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    .client-name { font-weight: 500; color: #1a1a2e; }
    .client-email { font-size: 0.78rem; color: #64748b; }
    .pill { padding: 3px 10px; border-radius: 20px; font-size: 0.75rem; font-weight: 500; white-space: nowrap; }
    .pill-pending { background: #FEF3C7; color: #92400E; }
    .pill-confirmed { background: #EAF3DE; color: #3B6D11; }
    .pill-completed { background: #E0E7FF; color: #3730A3; }
    .pill-cancelled { background: #FCEBEB; color: #A32D2D; }
    .btn-confirm { padding: 4px 8px; background: #EAF3DE; color: #3B6D11; border: none; border-radius: 6px; cursor: pointer; font-size: 0.78rem; margin-right: 4px; }
    .btn-complete { padding: 4px 8px; background: #E0E7FF; color: #3730A3; border: none; border-radius: 6px; cursor: pointer; font-size: 0.78rem; margin-right: 4px; }
    .btn-cancel-booking { padding: 4px 8px; background: #FEF3C7; color: #92400E; border: none; border-radius: 6px; cursor: pointer; font-size: 0.78rem; margin-right: 4px; }
    .btn-invoice { padding: 4px 8px; background: #E6F1FB; color: #185FA5; border: none; border-radius: 6px; cursor: pointer; font-size: 0.78rem; margin-right: 4px; }
    .btn-delete { padding: 4px 8px; background: #FCEBEB; color: #A32D2D; border: none; border-radius: 6px; cursor: pointer; font-size: 0.78rem; }
    .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1rem; }
    .modal { background: white; border-radius: 16px; padding: 1.5rem; width: 600px; max-width: 100%; max-height: 90vh; overflow-y: auto; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.2rem; }
    .modal-header h3 { font-size: 1.1rem; font-weight: 600; color: #1a1a2e; }
    .modal-close { background: none; border: none; font-size: 1rem; cursor: pointer; color: #64748b; }
    .form-row { display: flex; gap: 12px; }
    .form-row .form-group { flex: 1; }
    .form-group { display: flex; flex-direction: column; gap: 5px; margin-bottom: 0.85rem; }
    .form-group label { font-size: 0.82rem; font-weight: 500; color: #374151; }
    .form-group input, .form-group select { padding: 8px 12px; border: 1.5px solid #e2e8f0; border-radius: 8px; font-size: 0.9rem; outline: none; }
    .form-group input:focus, .form-group select:focus { border-color: #185FA5; }
    .modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 1rem; }
    .btn-cancel { padding: 8px 16px; border: 1.5px solid #e2e8f0; background: white; border-radius: 8px; cursor: pointer; font-size: 0.88rem; }
    .btn-save { padding: 8px 16px; background: #042C53; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 0.88rem; font-weight: 500; }
    .invoice-modal { width: 500px; }
    .invoice-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem; }
    .invoice-header h2 { font-size: 1.5rem; font-weight: 700; color: #042C53; }
    .invoice-header p { font-size: 0.85rem; color: #64748b; }
    .invoice-details { display: flex; flex-direction: column; gap: 8px; }
    .invoice-row { display: flex; justify-content: space-between; font-size: 0.9rem; }
    .invoice-row span:first-child { color: #64748b; }
    .invoice-row span:last-child { font-weight: 500; color: #1a1a2e; }
    .invoice-row.total { font-size: 1.1rem; font-weight: 700; color: #042C53; margin-top: 8px; }
    .invoice-row.total span { color: #042C53 !important; }
    .invoice-divider { height: 1px; background: #e2e8f0; margin: 8px 0; }
  `]
})
export class BookingsComponent {
showAdd = false;
showEdit = false;
showInvoice = false;
editingBooking: any = {};
editingBookingIndex = -1;
  invoiceBooking: any = null;
  filter = 'All';
  today = new Date().toLocaleDateString('en-IN');

  newBooking = {
    clientName: '', clientEmail: '', phone: '', eventName: '',
    hall: 'Grand Ballroom', date: '', startTime: '', endTime: '',
    guests: 0, package: 'Essential', amount: 0, notes: ''
  };

  constructor(private authService: AuthService, private router: Router) {}

  get userName(): string { const u = this.authService.currentUser; return u ? u.firstName + ' ' + u.lastName : ''; }
  get userRole(): string { return this.authService.currentUser?.role || ''; }
  logout(): void { this.authService.logout(); }

  go(page: string): void { this.router.navigate(['/' + page]); }

  get filteredBookings(): any[] {
    if (this.filter === 'All') return this.bookings;
    return this.bookings.filter(b => b.status === this.filter);
  }

  get totalRevenue(): string {
    const total = this.bookings.filter(b => b.status !== 'Cancelled').reduce((sum, b) => sum + b.amount, 0);
    return total.toLocaleString('en-IN');
  }

  countByStatus(status: string): number {
    return this.bookings.filter(b => b.status === status).length;
  }

  getStatusClass(status: string): string {
    const map: any = { 'Pending': 'pill pill-pending', 'Confirmed': 'pill pill-confirmed', 'Completed': 'pill pill-completed', 'Cancelled': 'pill pill-cancelled' };
    return map[status] || 'pill';
  }

  addBooking(): void {
    if (!this.newBooking.clientName || !this.newBooking.eventName) return;
    this.bookings.unshift({
      id: Date.now(),
      ...this.newBooking,
      status: 'Pending'
    });
    this.newBooking = { clientName: '', clientEmail: '', phone: '', eventName: '', hall: 'Grand Ballroom', date: '', startTime: '', endTime: '', guests: 0, package: 'Essential', amount: 0, notes: '' };
    this.showAdd = false;
  }

  updateStatus(booking: any, status: string): void {
    booking.status = status;
  }

  deleteBooking(i: number): void {
    if (confirm('Delete this booking?')) this.bookings.splice(i, 1);
  }
editBooking(booking: any, i: number): void {
  this.editingBookingIndex = i;
  this.editingBooking = { ...booking };
  this.showEdit = true;
}

saveBooking(): void {
  this.bookings[this.editingBookingIndex] = { ...this.editingBooking };
  this.showEdit = false;
}
  generateInvoice(booking: any): void {
    this.invoiceBooking = booking;
    this.showInvoice = true;
  }

  printInvoice(): void {
    window.print();
  }

  bookings = [
    { id: 1001, clientName: 'Ravi Patel', clientEmail: 'ravi@gmail.com', phone: '+91 9876543210', eventName: 'Wedding Reception', hall: 'Grand Ballroom', date: '2026-05-20', startTime: '18:00', endTime: '23:00', guests: 600, package: 'Elite', amount: 250000, notes: '', status: 'Confirmed' },
    { id: 1002, clientName: 'Priya Sharma', clientEmail: 'priya@gmail.com', phone: '+91 9876543211', eventName: 'Corporate Summit', hall: 'Conference Hall A', date: '2026-05-22', startTime: '09:00', endTime: '17:00', guests: 150, package: 'Premium', amount: 120000, notes: '', status: 'Pending' },
    { id: 1003, clientName: 'Arjun Reddy', clientEmail: 'arjun@gmail.com', phone: '+91 9876543212', eventName: 'Birthday Party', hall: 'Banquet Hall B', date: '2026-05-18', startTime: '19:00', endTime: '23:00', guests: 200, package: 'Premium', amount: 120000, notes: '', status: 'Completed' },
    { id: 1004, clientName: 'Sunita Verma', clientEmail: 'sunita@gmail.com', phone: '+91 9876543213', eventName: 'Product Launch', hall: 'Seminar Room 1', date: '2026-05-25', startTime: '10:00', endTime: '14:00', guests: 60, package: 'Essential', amount: 45000, notes: '', status: 'Pending' },
    { id: 1005, clientName: 'Mohammed Ali', clientEmail: 'mali@gmail.com', phone: '+91 9876543214', eventName: 'Engagement Ceremony', hall: 'Terrace Garden', date: '2026-05-30', startTime: '17:00', endTime: '22:00', guests: 250, package: 'Premium', amount: 120000, notes: '', status: 'Cancelled' }
  ];
}