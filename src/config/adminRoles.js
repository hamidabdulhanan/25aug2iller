// Single source of truth for "which staff roles can see this admin
// section" — used both to filter the sidebar nav (AdminLayout) and to
// actually block direct navigation to a URL the role isn't allowed to
// reach (RoleGate). null = every staff role (owner, manager, waiter,
// kitchen_staff, cashier, delivery_rider) can see it.
export const ADMIN_ROLES = {
  dashboard: ['owner', 'manager'],
  orders: null,
  menu: ['owner', 'manager'],
  categories: ['owner', 'manager'],
  tables: ['owner', 'manager', 'waiter'],
  riders: ['owner', 'manager'],
  team: ['owner', 'manager'],
  reviews: ['owner', 'manager'],
  messages: ['owner', 'manager'],
  employees: ['owner'],
  settings: ['owner'],
}
