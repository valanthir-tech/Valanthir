// ManageRestro IndexedDB - Offline Data Storage
const DB_NAME = 'ManageRestroDB';
const DB_VERSION = 1;

// Store names
const STORES = {
  ORDERS: 'orders',
  MENU: 'menu',
  INVENTORY: 'inventory',
  TABLES: 'tables',
  CUSTOMERS: 'customers',
  STAFF: 'staff',
  KOT: 'kot',
  PENDING_SYNC: 'pendingSync'
};

class ManageRestroOfflineDB {
  constructor() {
    this.db = null;
  }

  // Initialize database
  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Orders store
        if (!db.objectStoreNames.contains(STORES.ORDERS)) {
          const ordersStore = db.createObjectStore(STORES.ORDERS, { keyPath: 'id', autoIncrement: true });
          ordersStore.createIndex('status', 'status', { unique: false });
          ordersStore.createIndex('tableNumber', 'tableNumber', { unique: false });
          ordersStore.createIndex('createdAt', 'createdAt', { unique: false });
        }

        // Menu store
        if (!db.objectStoreNames.contains(STORES.MENU)) {
          const menuStore = db.createObjectStore(STORES.MENU, { keyPath: 'id', autoIncrement: true });
          menuStore.createIndex('category', 'category', { unique: false });
          menuStore.createIndex('available', 'available', { unique: false });
        }

        // Inventory store
        if (!db.objectStoreNames.contains(STORES.INVENTORY)) {
          const inventoryStore = db.createObjectStore(STORES.INVENTORY, { keyPath: 'id', autoIncrement: true });
          inventoryStore.createIndex('category', 'category', { unique: false });
          inventoryStore.createIndex('stock', 'stock', { unique: false });
        }

        // Tables store
        if (!db.objectStoreNames.contains(STORES.TABLES)) {
          const tablesStore = db.createObjectStore(STORES.TABLES, { keyPath: 'id', autoIncrement: true });
          tablesStore.createIndex('status', 'status', { unique: false });
          tablesStore.createIndex('capacity', 'capacity', { unique: false });
        }

        // Customers store
        if (!db.objectStoreNames.contains(STORES.CUSTOMERS)) {
          const customersStore = db.createObjectStore(STORES.CUSTOMERS, { keyPath: 'id', autoIncrement: true });
          customersStore.createIndex('phone', 'phone', { unique: true });
          customersStore.createIndex('email', 'email', { unique: false });
        }

        // Staff store
        if (!db.objectStoreNames.contains(STORES.STAFF)) {
          const staffStore = db.createObjectStore(STORES.STAFF, { keyPath: 'id', autoIncrement: true });
          staffStore.createIndex('role', 'role', { unique: false });
          staffStore.createIndex('department', 'department', { unique: false });
        }

        // KOT store
        if (!db.objectStoreNames.contains(STORES.KOT)) {
          const kotStore = db.createObjectStore(STORES.KOT, { keyPath: 'id', autoIncrement: true });
          kotStore.createIndex('orderId', 'orderId', { unique: false });
          kotStore.createIndex('status', 'status', { unique: false });
          kotStore.createIndex('createdAt', 'createdAt', { unique: false });
        }

        // Pending sync store
        if (!db.objectStoreNames.contains(STORES.PENDING_SYNC)) {
          const syncStore = db.createObjectStore(STORES.PENDING_SYNC, { keyPath: 'id', autoIncrement: true });
          syncStore.createIndex('type', 'type', { unique: false });
          syncStore.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
    });
  }

  // Generic CRUD operations
  async add(storeName, data) {
    const transaction = this.db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    return new Promise((resolve, reject) => {
      const request = store.add(data);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async get(storeName, id) {
    const transaction = this.db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    return new Promise((resolve, reject) => {
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getAll(storeName) {
    const transaction = this.db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async update(storeName, data) {
    const transaction = this.db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    return new Promise((resolve, reject) => {
      const request = store.put(data);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async delete(storeName, id) {
    const transaction = this.db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    return new Promise((resolve, reject) => {
      const request = store.delete(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Orders operations
  async addOrder(order) {
    const orderData = {
      ...order,
      createdAt: new Date().toISOString(),
      syncStatus: 'pending'
    };
    const id = await this.add(STORES.ORDERS, orderData);
    
    // Add to pending sync
    await this.addPendingSync({
      type: 'order',
      action: 'create',
      data: orderData,
      timestamp: Date.now()
    });
    
    return id;
  }

  async getOrders() {
    return this.getAll(STORES.ORDERS);
  }

  async getOrdersByStatus(status) {
    const transaction = this.db.transaction([STORES.ORDERS], 'readonly');
    const store = transaction.objectStore(STORES.ORDERS);
    const index = store.index('status');
    return new Promise((resolve, reject) => {
      const request = index.getAll(status);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Menu operations
  async syncMenu(menuItems) {
    const transaction = this.db.transaction([STORES.MENU], 'readwrite');
    const store = transaction.objectStore(STORES.MENU);
    
    // Clear existing
    await new Promise((resolve, reject) => {
      const clearRequest = store.clear();
      clearRequest.onsuccess = () => resolve();
      clearRequest.onerror = () => reject(clearRequest.error);
    });
    
    // Add new items
    for (const item of menuItems) {
      await this.add(STORES.MENU, item);
    }
  }

  async getMenu() {
    return this.getAll(STORES.MENU);
  }

  async getMenuByCategory(category) {
    const transaction = this.db.transaction([STORES.MENU], 'readonly');
    const store = transaction.objectStore(STORES.MENU);
    const index = store.index('category');
    return new Promise((resolve, reject) => {
      const request = index.getAll(category);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Inventory operations
  async syncInventory(items) {
    const transaction = this.db.transaction([STORES.INVENTORY], 'readwrite');
    const store = transaction.objectStore(STORES.INVENTORY);
    
    await new Promise((resolve, reject) => {
      const clearRequest = store.clear();
      clearRequest.onsuccess = () => resolve();
      clearRequest.onerror = () => reject(clearRequest.error);
    });
    
    for (const item of items) {
      await this.add(STORES.INVENTORY, item);
    }
  }

  async getInventory() {
    return this.getAll(STORES.INVENTORY);
  }

  async getLowStockItems(threshold = 10) {
    const allItems = await this.getInventory();
    return allItems.filter(item => item.stock <= threshold);
  }

  // Tables operations
  async syncTables(tables) {
    const transaction = this.db.transaction([STORES.TABLES], 'readwrite');
    const store = transaction.objectStore(STORES.TABLES);
    
    await new Promise((resolve, reject) => {
      const clearRequest = store.clear();
      clearRequest.onsuccess = () => resolve();
      clearRequest.onerror = () => reject(clearRequest.error);
    });
    
    for (const table of tables) {
      await this.add(STORES.TABLES, table);
    }
  }

  async getTables() {
    return this.getAll(STORES.TABLES);
  }

  async updateTableStatus(tableId, status) {
    const table = await this.get(STORES.TABLES, tableId);
    if (table) {
      table.status = status;
      await this.update(STORES.TABLES, table);
      
      // Add to pending sync
      await this.addPendingSync({
        type: 'table',
        action: 'update',
        data: { id: tableId, status },
        timestamp: Date.now()
      });
    }
  }

  // KOT operations
  async addKOT(kot) {
    const kotData = {
      ...kot,
      createdAt: new Date().toISOString(),
      syncStatus: 'pending'
    };
    const id = await this.add(STORES.KOT, kotData);
    
    await this.addPendingSync({
      type: 'kot',
      action: 'create',
      data: kotData,
      timestamp: Date.now()
    });
    
    return id;
  }

  async getKOTByOrderId(orderId) {
    const transaction = this.db.transaction([STORES.KOT], 'readonly');
    const store = transaction.objectStore(STORES.KOT);
    const index = store.index('orderId');
    return new Promise((resolve, reject) => {
      const request = index.getAll(orderId);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Pending sync operations
  async addPendingSync(syncData) {
    return this.add(STORES.PENDING_SYNC, syncData);
  }

  async getPendingSync() {
    return this.getAll(STORES.PENDING_SYNC);
  }

  async clearPendingSync() {
    const transaction = this.db.transaction([STORES.PENDING_SYNC], 'readwrite');
    const store = transaction.objectStore(STORES.PENDING_SYNC);
    return new Promise((resolve, reject) => {
      const request = store.clear();
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // Utility functions
  async isOnline() {
    return navigator.onLine;
  }

  async getStats() {
    const orders = await this.getOrders();
    const menu = await this.getMenu();
    const inventory = await this.getInventory();
    const tables = await this.getTables();
    const pendingSync = await this.getPendingSync();

    return {
      totalOrders: orders.length,
      pendingOrders: orders.filter(o => o.status === 'pending').length,
      totalMenuItems: menu.length,
      totalInventoryItems: inventory.length,
      lowStockItems: await this.getLowStockItems(),
      totalTables: tables.length,
      occupiedTables: tables.filter(t => t.status === 'occupied').length,
      pendingSyncCount: pendingSync.length
    };
  }
}

// Export singleton instance
const offlineDB = new ManageRestroOfflineDB();
export default offlineDB;
