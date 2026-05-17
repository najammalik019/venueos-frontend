import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="layout">
      <div class="sidebar">
        <div class="brand">🏛️ VenueOS</div>
        <nav>
          <a class="nav-item" [class.active]="currentPage==='dashboard'" (click)="currentPage='dashboard'">📊 Dashboard</a>
          <a class="nav-item" (click)="go('bookings')">📅 Bookings</a>
          <a class="nav-item" (click)="go('clients')">👥 Clients</a>
          <a class="nav-item" [class.active]="currentPage==='inventory'" (click)="currentPage='inventory'">📦 Inventory</a>
          <a class="nav-item" [class.active]="currentPage==='packages'" (click)="currentPage='packages'">🎁 Packages</a>
          <a class="nav-item" (click)="go('analytics')">📊 Analytics</a>
          <a class="nav-item" [class.active]="currentPage==='halls'" (click)="currentPage='halls'">🏛️ Halls</a>
        </nav>
        <div class="user-info">
          <div class="user-name">{{ userName }}</div>
          <div class="user-role">{{ userRole }}</div>
          <button class="logout-btn" (click)="logout()">Sign out</button>
        </div>
      </div>
      <div class="main">

        <!-- DASHBOARD -->
        <div *ngIf="currentPage==='dashboard'">
          <div class="page-header"><h1>Dashboard</h1><span class="live-badge">Live</span></div>
          <div class="metrics">
            <div class="metric-card"><div class="metric-label">Total halls</div><div class="metric-value">{{ halls.length }}</div></div>
            <div class="metric-card"><div class="metric-label">Booked halls</div><div class="metric-value">{{ bookedHalls }}</div></div>
            <div class="metric-card"><div class="metric-label">Inventory items</div><div class="metric-value">{{ inventoryItems.length }}</div></div>
            <div class="metric-card"><div class="metric-label">Low stock alerts</div><div class="metric-value">{{ lowStockCount }}</div></div>
          </div>
          <h2>Hall occupancy</h2>
          <div class="halls-grid">
            <div class="hall-card" *ngFor="let hall of halls">
              <div class="hall-top"><div class="hall-name">{{ hall.name }}</div><span class="status-badge" [class]="getBadge(hall.status)">{{ hall.status }}</span></div>
              <div class="hall-meta">Capacity: {{ hall.capacity }}</div>
              <div class="hall-meta">{{ hall.event }}</div>
              <div class="hall-bar"><div class="hall-fill" [style.width]="hall.occupancy + '%'"></div></div>
              <div class="hall-pct">{{ hall.occupancy }}% occupied</div>
            </div>
          </div>
        </div>

        <!-- INVENTORY -->
        <div *ngIf="currentPage==='inventory'">
          <div class="page-header"><h1>Inventory</h1><button class="btn-add" (click)="showAddInventory=true">+ Add item</button></div>

          <div class="modal-overlay" *ngIf="showAddInventory">
            <div class="modal">
              <div class="modal-header"><h3>Add inventory item</h3><button class="modal-close" (click)="showAddInventory=false">X</button></div>
              <div class="form-group"><label>Item name</label><input type="text" [(ngModel)]="newItem.name" placeholder="e.g. Round table" /></div>
              <div class="form-group"><label>Category</label>
                <select [(ngModel)]="newItem.category"><option>Furniture</option><option>AV Equipment</option><option>Catering</option><option>Decor</option></select>
              </div>
              <div class="form-group"><label>Total quantity</label><input type="number" [(ngModel)]="newItem.total" /></div>
              <div class="form-group"><label>Available quantity</label><input type="number" [(ngModel)]="newItem.available" /></div>
              <div class="form-group"><label>Hall</label><input type="text" [(ngModel)]="newItem.hall" placeholder="e.g. Grand Ballroom" /></div>
              <div class="modal-actions">
                <button class="btn-cancel" (click)="showAddInventory=false">Cancel</button>
                <button class="btn-save" (click)="addItem()">Add item</button>
              </div>
            </div>
          </div>

          <div class="modal-overlay" *ngIf="showEditStock">
            <div class="modal">
              <div class="modal-header"><h3>Edit stock</h3><button class="modal-close" (click)="showEditStock=false">X</button></div>
              <div class="form-group"><label>Item name</label><input type="text" [(ngModel)]="editingItem.name" /></div>
              <div class="form-group"><label>Total quantity</label><input type="number" [(ngModel)]="editingItem.total" /></div>
              <div class="form-group"><label>Available quantity</label><input type="number" [(ngModel)]="editingItem.available" /></div>
              <div class="modal-actions">
                <button class="btn-cancel" (click)="showEditStock=false">Cancel</button>
                <button class="btn-save" (click)="saveStock()">Save</button>
              </div>
            </div>
          </div>

          <table class="inv-table">
            <thead><tr><th>Item</th><th>Category</th><th>Total</th><th>Available</th><th>Hall</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              <tr *ngFor="let item of inventoryItems; let i = index">
                <td>{{ item.name }}</td><td>{{ item.category }}</td><td>{{ item.total }}</td><td>{{ item.available }}</td><td>{{ item.hall }}</td>
                <td><span class="pill" [class]="getStockClass(item)">{{ getStockStatus(item) }}</span></td>
                <td><button class="btn-edit" (click)="editStock(i)">Edit</button> <button class="btn-delete" (click)="deleteItem(i)">Delete</button></td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- PACKAGES -->
        <div *ngIf="currentPage==='packages'">
          <div class="page-header"><h1>Packages</h1><button class="btn-add" (click)="showAddPackage=true">+ New package</button></div>

          <div class="modal-overlay" *ngIf="showAddPackage">
            <div class="modal">
              <div class="modal-header"><h3>Add package</h3><button class="modal-close" (click)="showAddPackage=false">X</button></div>
              <div class="form-group"><label>Name</label><input type="text" [(ngModel)]="newPkg.name" placeholder="e.g. Gold" /></div>
              <div class="form-group"><label>Price</label><input type="text" [(ngModel)]="newPkg.price" placeholder="e.g. 80000" /></div>
              <div class="form-group"><label>Description</label><input type="text" [(ngModel)]="newPkg.description" /></div>
              <div class="form-group"><label>Features (comma separated)</label><input type="text" [(ngModel)]="newPkg.featuresText" placeholder="Hall rental, AV setup, Parking" /></div>
              <div class="modal-actions">
                <button class="btn-cancel" (click)="showAddPackage=false">Cancel</button>
                <button class="btn-save" (click)="addPackage()">Add</button>
              </div>
            </div>
          </div>

          <div class="modal-overlay" *ngIf="showEditPackage">
            <div class="modal">
              <div class="modal-header"><h3>Edit package</h3><button class="modal-close" (click)="showEditPackage=false">X</button></div>
              <div class="form-group"><label>Name</label><input type="text" [(ngModel)]="editingPkg.name" /></div>
              <div class="form-group"><label>Price</label><input type="text" [(ngModel)]="editingPkg.price" /></div>
              <div class="form-group"><label>Description</label><input type="text" [(ngModel)]="editingPkg.description" /></div>
              <div class="form-group"><label>Features (comma separated)</label><input type="text" [(ngModel)]="editingPkgFeatures" /></div>
              <div class="modal-actions">
                <button class="btn-cancel" (click)="showEditPackage=false">Cancel</button>
                <button class="btn-save" (click)="savePackage()">Save changes</button>
              </div>
            </div>
          </div>

          <div class="packages-grid">
            <div class="pkg-card" *ngFor="let pkg of packages; let i = index" [class.featured]="pkg.featured">
              <div class="popular-badge" *ngIf="pkg.featured">Most Popular</div>
              <div class="pkg-tier">{{ pkg.tier }}</div>
              <div class="pkg-name">{{ pkg.name }}</div>
              <div class="pkg-price">{{ pkg.price }}<span> / event</span></div>
              <div class="pkg-desc">{{ pkg.description }}</div>
              <div class="pkg-divider"></div>
              <ul class="pkg-features"><li *ngFor="let f of pkg.features">{{ f }}</li></ul>
              <button class="pkg-btn" [class.pkg-btn-primary]="pkg.featured">Select {{ pkg.name }}</button>
              <div style="display:flex;gap:8px;margin-top:8px">
                <button class="btn-edit" style="flex:1" (click)="editPackage(i)">Edit</button>
                <button class="btn-delete" style="flex:1" (click)="deletePackage(i)">Delete</button>
              </div>
            </div>
          </div>
        </div>

        <!-- HALLS -->
        <div *ngIf="currentPage==='halls'">
          <div class="page-header"><h1>Halls</h1><button class="btn-add" (click)="showAddHall=true">+ Add hall</button></div>

          <div class="modal-overlay" *ngIf="showAddHall">
            <div class="modal">
              <div class="modal-header"><h3>Add hall</h3><button class="modal-close" (click)="showAddHall=false">X</button></div>
              <div class="form-group"><label>Hall name</label><input type="text" [(ngModel)]="newHall.name" /></div>
              <div class="form-group"><label>Capacity</label><input type="number" [(ngModel)]="newHall.capacity" /></div>
              <div class="form-group"><label>Event</label><input type="text" [(ngModel)]="newHall.event" /></div>
              <div class="form-group"><label>Status</label>
                <select [(ngModel)]="newHall.status"><option>Available</option><option>Booked</option><option>Maintenance</option><option>Partial</option></select>
              </div>
              <div class="form-group"><label>Occupancy %</label><input type="number" [(ngModel)]="newHall.occupancy" min="0" max="100" /></div>
              <div class="modal-actions">
                <button class="btn-cancel" (click)="showAddHall=false">Cancel</button>
                <button class="btn-save" (click)="addHall()">Add hall</button>
              </div>
            </div>
          </div>

          <div class="modal-overlay" *ngIf="showEditHall">
            <div class="modal">
              <div class="modal-header"><h3>Edit hall</h3><button class="modal-close" (click)="showEditHall=false">X</button></div>
              <div class="form-group"><label>Hall name</label><input type="text" [(ngModel)]="editingHall.name" /></div>
              <div class="form-group"><label>Capacity</label><input type="number" [(ngModel)]="editingHall.capacity" /></div>
              <div class="form-group"><label>Event</label><input type="text" [(ngModel)]="editingHall.event" /></div>
              <div class="form-group"><label>Status</label>
                <select [(ngModel)]="editingHall.status"><option>Available</option><option>Booked</option><option>Maintenance</option><option>Partial</option></select>
              </div>
              <div class="form-group"><label>Occupancy %</label><input type="number" [(ngModel)]="editingHall.occupancy" min="0" max="100" /></div>
              <div class="modal-actions">
                <button class="btn-cancel" (click)="showEditHall=false">Cancel</button>
                <button class="btn-save" (click)="saveHall()">Save</button>
              </div>
            </div>
          </div>

          <div class="halls-grid">
            <div class="hall-card" *ngFor="let hall of halls; let i = index">
              <div class="hall-top"><div class="hall-name">{{ hall.name }}</div><span class="status-badge" [class]="getBadge(hall.status)">{{ hall.status }}</span></div>
              <div class="hall-meta">Capacity: {{ hall.capacity }}</div>
              <div class="hall-meta">{{ hall.event }}</div>
              <div class="hall-bar"><div class="hall-fill" [style.width]="hall.occupancy + '%'"></div></div>
              <div class="hall-pct">{{ hall.occupancy }}% occupied</div>
              <div class="hall-actions">
                <button class="btn-edit" (click)="editHall(i)">Edit</button>
                <button class="btn-delete" (click)="deleteHall(i)">Delete</button>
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
    .sidebar { width: 240px; background: #042C53; color: white; padding: 1.5rem; display: flex; flex-direction: column; position: fixed; height: 100vh; }
    .brand { font-size: 1.3rem; font-weight: 600; margin-bottom: 2rem; }
    nav { display: flex; flex-direction: column; gap: 4px; flex: 1; }
    .nav-item { padding: 10px 14px; border-radius: 8px; cursor: pointer; color: #85B7EB; font-size: 0.95rem; }
    .nav-item:hover, .nav-item.active { background: rgba(255,255,255,0.1); color: white; }
    .user-info { border-top: 1px solid rgba(255,255,255,0.1); padding-top: 1rem; }
    .user-name { font-weight: 500; font-size: 0.95rem; }
    .user-role { font-size: 0.8rem; color: #85B7EB; margin-bottom: 10px; }
    .logout-btn { width: 100%; padding: 8px; background: rgba(255,255,255,0.1); color: white; border: none; border-radius: 8px; cursor: pointer; }
    .main { margin-left: 240px; padding: 2rem; flex: 1; background: #f8fafc; min-height: 100vh; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    h1 { font-size: 1.6rem; font-weight: 600; color: #1a1a2e; }
    h2 { font-size: 1.1rem; font-weight: 600; color: #1a1a2e; margin-bottom: 1rem; }
    .live-badge { background: #EAF3DE; color: #3B6D11; padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; }
    .metrics { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 1.5rem; }
    .metric-card { background: white; border-radius: 12px; padding: 1rem; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
    .metric-label { font-size: 0.8rem; color: #64748b; margin-bottom: 6px; }
    .metric-value { font-size: 1.6rem; font-weight: 600; color: #1a1a2e; }
    .halls-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 1.5rem; }
    .hall-card { background: white; border-radius: 12px; padding: 1rem; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
    .hall-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
    .hall-name { font-weight: 500; font-size: 0.95rem; color: #1a1a2e; }
    .status-badge { font-size: 0.75rem; padding: 3px 10px; border-radius: 20px; font-weight: 500; }
    .badge-green { background: #EAF3DE; color: #3B6D11; }
    .badge-amber { background: #FAEEDA; color: #854F0B; }
    .badge-red { background: #FCEBEB; color: #A32D2D; }
    .hall-meta { font-size: 0.82rem; color: #64748b; margin-bottom: 4px; }
    .hall-bar { height: 4px; background: #e2e8f0; border-radius: 4px; margin-top: 10px; overflow: hidden; }
    .hall-fill { height: 100%; background: #185FA5; border-radius: 4px; }
    .hall-pct { font-size: 0.75rem; color: #64748b; margin-top: 4px; }
    .hall-actions { display: flex; gap: 8px; margin-top: 10px; }
    .btn-add { padding: 10px 20px; background: #042C53; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 500; }
    .btn-edit { padding: 5px 10px; background: #E6F1FB; color: #185FA5; border: none; border-radius: 6px; cursor: pointer; font-size: 0.82rem; }
    .btn-delete { padding: 5px 10px; background: #FCEBEB; color: #A32D2D; border: none; border-radius: 6px; cursor: pointer; font-size: 0.82rem; }
    .inv-table { width: 100%; border-collapse: collapse; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
    .inv-table th { text-align: left; font-size: 0.8rem; font-weight: 600; color: #64748b; padding: 12px 16px; border-bottom: 1px solid #e2e8f0; text-transform: uppercase; }
    .inv-table td { padding: 12px 16px; font-size: 0.9rem; color: #1a1a2e; border-bottom: 1px solid #f1f5f9; }
    .pill { padding: 3px 10px; border-radius: 20px; font-size: 0.75rem; font-weight: 500; }
    .pill-ok { background: #EAF3DE; color: #3B6D11; }
    .pill-low { background: #FAEEDA; color: #854F0B; }
    .pill-out { background: #FCEBEB; color: #A32D2D; }
    .packages-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
    .pkg-card { background: white; border: 1.5px solid #e2e8f0; border-radius: 16px; padding: 1.5rem; display: flex; flex-direction: column; gap: 10px; position: relative; }
    .pkg-card.featured { border: 2.5px solid #185FA5; }
    .popular-badge { position: absolute; top: -1px; left: 50%; transform: translateX(-50%); background: #185FA5; color: white; font-size: 0.75rem; padding: 4px 16px; border-radius: 0 0 8px 8px; font-weight: 500; white-space: nowrap; }
    .pkg-tier { font-size: 0.75rem; font-weight: 600; color: #185FA5; text-transform: uppercase; margin-top: 14px; }
    .pkg-name { font-size: 1.3rem; font-weight: 600; color: #1a1a2e; }
    .pkg-price { font-size: 1.8rem; font-weight: 600; color: #042C53; }
    .pkg-price span { font-size: 0.9rem; font-weight: 400; color: #64748b; }
    .pkg-desc { font-size: 0.88rem; color: #64748b; }
    .pkg-divider { height: 1px; background: #e2e8f0; }
    .pkg-features { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 7px; }
    .pkg-features li { font-size: 0.88rem; color: #374151; }
    .pkg-btn { padding: 10px; border-radius: 8px; font-size: 0.95rem; font-weight: 500; cursor: pointer; border: 1.5px solid #e2e8f0; background: #f8fafc; color: #374151; }
    .pkg-btn-primary { background: #042C53 !important; color: white !important; border-color: #042C53 !important; }
    .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: white; border-radius: 16px; padding: 1.5rem; width: 440px; max-width: 90%; max-height: 90vh; overflow-y: auto; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.2rem; }
    .modal-header h3 { font-size: 1.1rem; font-weight: 600; color: #1a1a2e; }
    .modal-close { background: none; border: none; font-size: 1.1rem; cursor: pointer; color: #64748b; }
    .form-group { display: flex; flex-direction: column; gap: 5px; margin-bottom: 1rem; }
    .form-group label { font-size: 0.83rem; font-weight: 500; color: #374151; }
    .form-group input, .form-group select { padding: 9px 13px; border: 1.5px solid #e2e8f0; border-radius: 8px; font-size: 0.93rem; outline: none; }
    .modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 1rem; }
    .btn-cancel { padding: 9px 18px; border: 1.5px solid #e2e8f0; background: white; border-radius: 8px; cursor: pointer; }
    .btn-save { padding: 9px 18px; background: #042C53; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 500; }
  `]
})
export class DashboardComponent {
  currentPage = 'dashboard';
  showAddInventory = false;
  showEditStock = false;
  showAddHall = false;
  showEditHall = false;
  showAddPackage = false;
  showEditPackage = false;
  editingItem: any = {};
  editingItemIndex = -1;
  editingHall: any = {};
  editingHallIndex = -1;
  editingPkg: any = {};
  editingPkgIndex = -1;
  editingPkgFeatures = '';
  newItem = { name: '', category: 'Furniture', total: 0, available: 0, hall: '' };
  newHall = { name: '', capacity: 0, event: '', status: 'Available', occupancy: 0 };
  newPkg = { name: '', price: '', description: '', featuresText: '' };

  constructor(private authService: AuthService, private router: Router) {
    const url = this.router.url.replace('/', '');
    if (['inventory', 'packages', 'halls'].includes(url)) {
      this.currentPage = url;
    }
  }

  get userName(): string { const u = this.authService.currentUser; return u ? u.firstName + ' ' + u.lastName : ''; }
  get userRole(): string { return this.authService.currentUser?.role || ''; }
  get bookedHalls(): number { return this.halls.filter(h => h.status === 'Booked').length; }
  get lowStockCount(): number { return this.inventoryItems.filter(i => i.available === 0 || i.available <= i.total * 0.2).length; }

  logout(): void { this.authService.logout(); }
  go(page: string): void { this.router.navigate(['/' + page]); }

  getBadge(status: string): string {
    if (status === 'Booked') return 'status-badge badge-green';
    if (status === 'Available') return 'status-badge badge-red';
    return 'status-badge badge-amber';
  }

  getStockStatus(item: any): string {
    if (item.available === 0) return 'Out of stock';
    if (item.available <= item.total * 0.2) return 'Low stock';
    return 'In stock';
  }

  getStockClass(item: any): string {
    if (item.available === 0) return 'pill pill-out';
    if (item.available <= item.total * 0.2) return 'pill pill-low';
    return 'pill pill-ok';
  }

  addItem(): void {
    if (!this.newItem.name) return;
    this.inventoryItems.push({ ...this.newItem });
    this.newItem = { name: '', category: 'Furniture', total: 0, available: 0, hall: '' };
    this.showAddInventory = false;
  }

  editStock(i: number): void {
    this.editingItemIndex = i;
    this.editingItem = { ...this.inventoryItems[i] };
    this.showEditStock = true;
  }

  saveStock(): void {
    this.inventoryItems[this.editingItemIndex] = { ...this.editingItem };
    this.showEditStock = false;
  }

  deleteItem(i: number): void {
    if (confirm('Delete this item?')) this.inventoryItems.splice(i, 1);
  }

  addHall(): void {
    if (!this.newHall.name) return;
    this.halls.push({ ...this.newHall });
    this.newHall = { name: '', capacity: 0, event: '', status: 'Available', occupancy: 0 };
    this.showAddHall = false;
  }

  editHall(i: number): void {
    this.editingHallIndex = i;
    this.editingHall = { ...this.halls[i] };
    this.showEditHall = true;
  }

  saveHall(): void {
    this.halls[this.editingHallIndex] = { ...this.editingHall };
    this.showEditHall = false;
  }

  deleteHall(i: number): void {
    if (confirm('Delete this hall?')) this.halls.splice(i, 1);
  }

  addPackage(): void {
    if (!this.newPkg.name) return;
    this.packages.push({ tier: 'CUSTOM', name: this.newPkg.name, price: this.newPkg.price, description: this.newPkg.description, featured: false, features: this.newPkg.featuresText.split(',').map(f => f.trim()) });
    this.newPkg = { name: '', price: '', description: '', featuresText: '' };
    this.showAddPackage = false;
  }

  editPackage(i: number): void {
    this.editingPkgIndex = i;
    this.editingPkg = { ...this.packages[i] };
    this.editingPkgFeatures = this.packages[i].features.join(', ');
    this.showEditPackage = true;
  }

  savePackage(): void {
    this.packages[this.editingPkgIndex] = { ...this.editingPkg, features: this.editingPkgFeatures.split(',').map((f: string) => f.trim()) };
    this.showEditPackage = false;
  }

  deletePackage(i: number): void {
    if (confirm('Delete this package?')) this.packages.splice(i, 1);
  }

  halls = [
    { name: 'Grand Ballroom', capacity: 800, event: 'Reception — Patel family', status: 'Booked', occupancy: 90 },
    { name: 'Conference Hall A', capacity: 200, event: 'TechSummit 2026', status: 'Booked', occupancy: 70 },
    { name: 'Banquet Hall B', capacity: 400, event: 'Setup in progress', status: 'Partial', occupancy: 35 },
    { name: 'Terrace Garden', capacity: 300, event: 'No bookings today', status: 'Available', occupancy: 0 },
    { name: 'Seminar Room 1', capacity: 80, event: 'HRMS Training', status: 'Booked', occupancy: 80 },
    { name: 'VIP Lounge', capacity: 50, event: 'HVAC servicing', status: 'Maintenance', occupancy: 10 }
  ];

  inventoryItems = [
    { name: 'Round banquet table (6ft)', category: 'Furniture', total: 60, available: 48, hall: 'Grand Ballroom' },
    { name: 'Banquet chair', category: 'Furniture', total: 500, available: 320, hall: 'All halls' },
    { name: 'LED projector (4K)', category: 'AV Equipment', total: 8, available: 2, hall: 'Conference Hall A' },
    { name: 'Wireless mic set', category: 'AV Equipment', total: 12, available: 7, hall: 'All halls' },
    { name: 'Stage lighting rig', category: 'AV Equipment', total: 4, available: 0, hall: 'Grand Ballroom' },
    { name: 'Floral centerpiece', category: 'Decor', total: 80, available: 35, hall: 'Banquet Hall B' },
    { name: 'Chafing dish set', category: 'Catering', total: 30, available: 22, hall: 'All halls' }
  ];

  packages = [
    { tier: 'ESSENTIAL', name: 'Essential', price: '45,000', description: 'Perfect for small gatherings up to 100 guests', featured: false, features: ['Hall rental 6 hrs', 'Basic AV setup', '100 chairs and 10 tables', 'Parking 50 slots'] },
    { tier: 'PREMIUM', name: 'Premium', price: '1,20,000', description: 'Ideal for weddings and corporate events up to 400 guests', featured: true, features: ['Hall rental 12 hrs', 'Full AV and stage lighting', '400 chairs and 50 tables', 'Catering', 'Decor and floral', 'Parking 200 slots'] },
    { tier: 'ELITE', name: 'Elite', price: '2,50,000', description: 'Grand celebrations up to 800 guests full service', featured: false, features: ['Hall rental 24 hrs', 'Premium AV and live stream', '800 chairs and 100 tables', 'Multi-cuisine catering', 'Premium decor', 'Valet parking', 'Dedicated coordinator'] }
  ];
}