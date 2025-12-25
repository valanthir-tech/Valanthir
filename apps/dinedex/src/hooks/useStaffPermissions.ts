import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export interface Permission {
  module: string;
  actions: {
    view: boolean;
    create: boolean;
    edit: boolean;
    delete: boolean;
  };
}

export interface Role {
  id: string;
  name: string;
  description: string | null;
  color: string;
  permissions: Permission[];
  is_system: boolean;
  is_default: boolean;
}

export function useStaffPermissions(userId?: string) {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    async function fetchPermissions() {
      try {
        setLoading(true);
        setError(null);

        // Get staff record with role
        const { data: staffData, error: staffError } = await supabase
          .from('staff')
          .select('role_id, roles(*)')
          .eq('user_id', userId!)
          .single();

        if (staffError) throw staffError;
        if (!staffData) throw new Error('Staff record not found');

        const roleData = staffData.roles as unknown as Role;
        
        setRole(roleData);
        setPermissions(roleData.permissions || []);
      } catch (err) {
        console.error('Error fetching staff permissions:', err);
        setError(err instanceof Error ? err : new Error('Failed to fetch permissions'));
        setPermissions([]);
        setRole(null);
      } finally {
        setLoading(false);
      }
    }

    fetchPermissions();
  }, [userId]);

  /**
   * Check if user has a specific permission
   * @param module - Module name (e.g., 'orders', 'menu', 'tables')
   * @param action - Action type ('view', 'create', 'edit', 'delete')
   */
  const hasPermission = (module: string, action: 'view' | 'create' | 'edit' | 'delete'): boolean => {
    const permission = permissions.find(p => p.module.toLowerCase() === module.toLowerCase());
    return permission?.actions[action] || false;
  };

  /**
   * Check if user has view permission for a module
   */
  const canView = (module: string): boolean => {
    return hasPermission(module, 'view');
  };

  /**
   * Check if user has create permission for a module
   */
  const canCreate = (module: string): boolean => {
    return hasPermission(module, 'create');
  };

  /**
   * Check if user has edit permission for a module
   */
  const canEdit = (module: string): boolean => {
    return hasPermission(module, 'edit');
  };

  /**
   * Check if user has delete permission for a module
   */
  const canDelete = (module: string): boolean => {
    return hasPermission(module, 'delete');
  };

  /**
   * Check if user has any permission for a module
   */
  const hasAnyPermission = (module: string): boolean => {
    const permission = permissions.find(p => p.module.toLowerCase() === module.toLowerCase());
    if (!permission) return false;
    
    return Object.values(permission.actions).some(allowed => allowed);
  };

  /**
   * Check if user has all specified permissions
   */
  const hasAllPermissions = (checks: Array<{ module: string; action: 'view' | 'create' | 'edit' | 'delete' }>): boolean => {
    return checks.every(check => hasPermission(check.module, check.action));
  };

  /**
   * Get all modules the user has access to (at least view permission)
   */
  const getAccessibleModules = (): string[] => {
    return permissions
      .filter(p => p.actions.view)
      .map(p => p.module);
  };

  return {
    permissions,
    role,
    loading,
    error,
    hasPermission,
    canView,
    canCreate,
    canEdit,
    canDelete,
    hasAnyPermission,
    hasAllPermissions,
    getAccessibleModules,
  };
}
