import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, Search, Filter, Plus, ChevronRight, Shield,
  Mail, Phone, Calendar, Edit, Trash2, MoreVertical,
  UserPlus, Key, Ban, CheckCircle, AlertCircle,
  Download, Upload, Settings, User, Activity, X
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { useToast } from '@/hooks/useToast';
import { formatDate } from '@/lib/utils';
import { UserRole } from '@/types';

interface SystemUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: 'active' | 'inactive' | 'suspended';
  avatar: string;
  department?: string;
  specialization?: string;
  joinedDate: Date;
  lastActive: Date;
  permissions: string[];
  verificationStatus: 'verified' | 'pending' | 'rejected';
}

export const UserManagement: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole | 'all'>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'active' | 'inactive' | 'suspended'>('all');
  const [selectedUser, setSelectedUser] = useState<SystemUser | null>(null);
  const [showAddUser, setShowAddUser] = useState(false);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const { toast } = useToast();

  // Mock data
  const users: SystemUser[] = [
    {
      id: '1',
      name: 'Dr. Sarah Chen',
      email: 'sarah.chen@sanjeeva.ai',
      phone: '+1 234-567-8901',
      role: 'doctor',
      status: 'active',
      avatar: 'https://ui-avatars.com/api/?name=Sarah+Chen&background=14b8a6&color=fff',
      department: 'Cardiology',
      specialization: 'Heart Surgery',
      joinedDate: new Date('2023-01-15'),
      lastActive: new Date('2024-02-15'),
      permissions: ['patient_view', 'patient_edit', 'prescription_write', 'appointment_manage'],
      verificationStatus: 'verified',
    },
    {
      id: '2',
      name: 'John Doe',
      email: 'john.doe@example.com',
      phone: '+1 234-567-8902',
      role: 'patient',
      status: 'active',
      avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=3b82f6&color=fff',
      joinedDate: new Date('2023-06-20'),
      lastActive: new Date('2024-02-14'),
      permissions: ['profile_edit', 'appointment_book', 'records_view'],
      verificationStatus: 'verified',
    },
    {
      id: '3',
      name: 'Admin User',
      email: 'admin@sanjeeva.ai',
      phone: '+1 234-567-8903',
      role: 'admin',
      status: 'active',
      avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=f59e0b&color=fff',
      joinedDate: new Date('2022-12-01'),
      lastActive: new Date('2024-02-15'),
      permissions: ['all'],
      verificationStatus: 'verified',
    },
    {
      id: '4',
      name: 'Dr. Michael Ross',
      email: 'michael.ross@sanjeeva.ai',
      phone: '+1 234-567-8904',
      role: 'doctor',
      status: 'inactive',
      avatar: 'https://ui-avatars.com/api/?name=Michael+Ross&background=fb923c&color=fff',
      department: 'General Medicine',
      joinedDate: new Date('2023-03-10'),
      lastActive: new Date('2024-01-30'),
      permissions: ['patient_view', 'appointment_manage'],
      verificationStatus: 'pending',
    },
    {
      id: '5',
      name: 'Emily Johnson',
      email: 'emily.j@example.com',
      phone: '+1 234-567-8905',
      role: 'patient',
      status: 'suspended',
      avatar: 'https://ui-avatars.com/api/?name=Emily+Johnson&background=ec4899&color=fff',
      joinedDate: new Date('2023-09-15'),
      lastActive: new Date('2024-02-01'),
      permissions: ['profile_edit'],
      verificationStatus: 'rejected',
    },
  ];

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = selectedRole === 'all' || user.role === selectedRole;
    const matchesStatus = selectedStatus === 'all' || user.status === selectedStatus;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300';
      case 'doctor': return 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300';
      case 'patient': return 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-500/20 dark:text-gray-300';
    }
  };

  const getStatusColor = (status: SystemUser['status']) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300';
      case 'inactive': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300';
      case 'suspended': return 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-500/20 dark:text-gray-300';
    }
  };

  const handleEditUser = (user: SystemUser) => {
    setSelectedUser(user);
    toast.info('Edit User', `Opening editor for ${user.name}`);
  };

  const handleDeleteUser = (userId: string) => {
    toast.warning('Delete User', 'Are you sure you want to delete this user?');
  };

  const handleSuspendUser = (userId: string) => {
    toast.warning('Suspend User', 'This user will be suspended immediately');
  };

  const handleResetPassword = (userId: string) => {
    toast.success('Password Reset', 'Password reset link sent to user email');
  };

  const handleBulkAction = (action: string) => {
    toast.info('Bulk Action', `Performing ${action} on ${selectedUsers.length} users`);
    setSelectedUsers([]);
    setShowBulkActions(false);
  };

  const toggleUserSelection = (userId: string) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface">
      {/* Header */}
      <div className="bg-surface dark:bg-surface-100 border-b border-surface-200 dark:border-surface-700 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-text-primary">User Management</h1>
              <p className="text-text-secondary mt-1">Manage system users and permissions</p>
            </div>
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                icon={<Upload className="h-5 w-5" />}
              >
                Import Users
              </Button>
              <Button 
                variant="outline" 
                icon={<Download className="h-5 w-5" />}
              >
                Export
              </Button>
              <Button 
                variant="primary" 
                icon={<UserPlus className="h-5 w-5" />}
                onClick={() => setShowAddUser(true)}
              >
                Add User
              </Button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="mt-6 flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search users by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input pl-10"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-tertiary" />
            </div>
            
            <div className="flex gap-2">
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as any)}
                className="input"
              >
                <option value="all">All Roles</option>
                <option value="admin">Admin</option>
                <option value="doctor">Doctor</option>
                <option value="patient">Patient</option>
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as any)}
                className="input"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </select>

              <Button variant="outline" icon={<Filter className="h-5 w-5" />}>
                More Filters
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-5 gap-4">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-text-primary">{users.length}</p>
                  <p className="text-sm text-text-secondary">Total Users</p>
                </div>
                <Users className="h-8 w-8 text-brand" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-text-primary">
                    {users.filter(u => u.status === 'active').length}
                  </p>
                  <p className="text-sm text-text-secondary">Active</p>
                </div>
                <CheckCircle className="h-8 w-8 text-status-success" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-text-primary">
                    {users.filter(u => u.role === 'doctor').length}
                  </p>
                  <p className="text-sm text-text-secondary">Doctors</p>
                </div>
                <Shield className="h-8 w-8 text-status-info" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-text-primary">
                    {users.filter(u => u.role === 'patient').length}
                  </p>
                  <p className="text-sm text-text-secondary">Patients</p>
                </div>
                <User className="h-8 w-8 text-accent" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-text-primary">
                    {users.filter(u => u.verificationStatus === 'pending').length}
                  </p>
                  <p className="text-sm text-text-secondary">Pending</p>
                </div>
                <AlertCircle className="h-8 w-8 text-status-warning" />
              </div>
            </Card>
          </div>

          {/* Bulk Actions */}
          {selectedUsers.length > 0 && (
            <div className="mt-4 p-3 bg-brand/10 rounded-lg flex items-center justify-between">
              <span className="text-sm font-medium text-text-primary">
                {selectedUsers.length} users selected
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleBulkAction('activate')}>
                  Activate
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleBulkAction('suspend')}>
                  Suspend
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleBulkAction('delete')}>
                  Delete
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setSelectedUsers([])}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Users Table */}
      <div className="max-w-7xl mx-auto p-6">
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-surface-50 dark:bg-surface-200 border-b border-surface-200 dark:border-surface-700">
                <tr>
                  <th className="px-6 py-4 text-left">
                    <input
                      type="checkbox"
                      className="rounded border-surface-300"
                      checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedUsers(filteredUsers.map(u => u.id));
                        } else {
                          setSelectedUsers([]);
                        }
                      }}
                    />
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-text-secondary">User</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-text-secondary">Role</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-text-secondary">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-text-secondary">Joined</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-text-secondary">Last Active</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-text-secondary">Verification</th>
                  <th className="px-6 py-4 text-right text-sm font-medium text-text-secondary">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-200 dark:divide-surface-700">
                {filteredUsers.map((user) => (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-surface-50 dark:hover:bg-surface-200/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        className="rounded border-surface-300"
                        checked={selectedUsers.includes(user.id)}
                        onChange={() => toggleUserSelection(user.id)}
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={user.avatar}
                          name={user.name}
                          size="md"
                        />
                        <div>
                          <p className="font-medium text-text-primary">{user.name}</p>
                          <p className="text-sm text-text-secondary">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge className={getRoleColor(user.role)}>
                        {user.role}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge className={getStatusColor(user.status)}>
                        {user.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-text-secondary">
                      {formatDate(user.joinedDate)}
                    </td>
                    <td className="px-6 py-4 text-sm text-text-secondary">
                      {formatDate(user.lastActive)}
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        variant={
                          user.verificationStatus === 'verified' ? 'success' :
                          user.verificationStatus === 'pending' ? 'warning' : 'error'
                        }
                        size="sm"
                      >
                        {user.verificationStatus}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEditUser(user)}
                          className="p-2 hover:bg-surface-100 dark:hover:bg-surface-300 rounded-lg transition-colors"
                        >
                          <Edit className="h-4 w-4 text-text-secondary" />
                        </button>
                        <button
                          onClick={() => handleResetPassword(user.id)}
                          className="p-2 hover:bg-surface-100 dark:hover:bg-surface-300 rounded-lg transition-colors"
                        >
                          <Key className="h-4 w-4 text-text-secondary" />
                        </button>
                        <button
                          onClick={() => handleSuspendUser(user.id)}
                          className="p-2 hover:bg-surface-100 dark:hover:bg-surface-300 rounded-lg transition-colors"
                        >
                          <Ban className="h-4 w-4 text-text-secondary" />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="p-2 hover:bg-surface-100 dark:hover:bg-surface-300 rounded-lg transition-colors"
                        >
                          <Trash2 className="h-4 w-4 text-status-error" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-surface-200 dark:border-surface-700 flex items-center justify-between">
            <p className="text-sm text-text-secondary">
              Showing 1 to {filteredUsers.length} of {users.length} users
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled>
                Previous
              </Button>
              <Button variant="outline" size="sm">
                Next
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Add User Modal */}
      {showAddUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-surface dark:bg-surface-100 rounded-2xl p-6 max-w-md w-full"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-text-primary">Add New User</h2>
              <button
                onClick={() => setShowAddUser(false)}
                className="p-2 hover:bg-surface-100 dark:hover:bg-surface-200 rounded-lg transition-colors"
              >
                <X className="h-5 w-5 text-text-secondary" />
              </button>
            </div>

            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Full Name
                </label>
                <input type="text" className="input" placeholder="Enter user name" />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Email
                </label>
                <input type="email" className="input" placeholder="user@example.com" />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Phone
                </label>
                <input type="tel" className="input" placeholder="+1 234-567-8900" />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Role
                </label>
                <select className="input">
                  <option value="patient">Patient</option>
                  <option value="doctor">Doctor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Department (for doctors)
                </label>
                <input type="text" className="input" placeholder="e.g., Cardiology" />
              </div>

              <div className="flex items-center gap-2">
                <input type="checkbox" id="send-invite" className="rounded border-surface-300" />
                <label htmlFor="send-invite" className="text-sm text-text-secondary">
                  Send invitation email to user
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => setShowAddUser(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => {
                    setShowAddUser(false);
                    toast.success('User Added', 'New user created and invitation sent');
                  }}
                >
                  Add User
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Edit User Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-surface dark:bg-surface-100 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-text-primary">Edit User</h2>
              <button
                onClick={() => setSelectedUser(null)}
                className="p-2 hover:bg-surface-100 dark:hover:bg-surface-200 rounded-lg transition-colors"
              >
                <X className="h-5 w-5 text-text-secondary" />
              </button>
            </div>

            <div className="flex items-center gap-4 mb-6">
              <Avatar
                src={selectedUser.avatar}
                name={selectedUser.name}
                size="xl"
              />
              <div>
                <h3 className="text-lg font-semibold text-text-primary">{selectedUser.name}</h3>
                <p className="text-text-secondary">{selectedUser.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Status
                </label>
                <select className="input" defaultValue={selectedUser.status}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Verification
                </label>
                <select className="input" defaultValue={selectedUser.verificationStatus}>
                  <option value="verified">Verified</option>
                  <option value="pending">Pending</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-medium text-text-primary mb-3">Permissions</h4>
              <div className="grid grid-cols-2 gap-3">
                {['View Patients', 'Edit Patients', 'Write Prescriptions', 'Manage Appointments', 'View Reports', 'System Settings'].map((permission) => (
                  <label key={permission} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      className="rounded border-surface-300"
                      defaultChecked={Math.random() > 0.5}
                    />
                    <span className="text-sm text-text-secondary">{permission}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                fullWidth
                onClick={() => setSelectedUser(null)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                fullWidth
                onClick={() => {
                  setSelectedUser(null);
                  toast.success('User Updated', 'User details have been updated');
                }}
              >
                Save Changes
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
