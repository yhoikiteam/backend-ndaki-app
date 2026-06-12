import { useEffect, useState } from "react";
import { User } from "@/src/types/dashboard";

export function useUsersCRUD() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Modal states
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Form states
  const [editFormData, setEditFormData] = useState({
    role: "user",
    status: "active",
  });
  const [addFormData, setAddFormData] = useState({
    full_name: "",
    email: "",
    role: "user",
    grade: "Pemula",
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const defaultUsers: User[] = [
    {
      id: "usr-01",
      full_name: "Ahmad Sanny",
      email: "operator.basecamp@ndaki.id",
      role: "admin",
      grade: "Suhu",
      verified: true,
      created_at: "2026-05-01T08:00:00.000Z",
      status: "active",
    },
    {
      id: "usr-02",
      full_name: "Farhan Wijaya",
      email: "farhan.ranger@ndaki.id",
      role: "operator",
      grade: "Senior",
      verified: true,
      created_at: "2026-05-05T09:30:00.000Z",
      status: "active",
    },
    {
      id: "usr-03",
      full_name: "Rian Hidayat",
      email: "pendaki.tangguh@gmail.com",
      role: "user",
      grade: "Menengah",
      verified: true,
      created_at: "2026-05-10T14:20:00.000Z",
      status: "active",
    },
    {
      id: "usr-04",
      full_name: "Aditya Pratama",
      email: "adit.explorer@yahoo.com",
      role: "user",
      grade: "Pemula",
      verified: false,
      created_at: "2026-05-12T11:15:00.000Z",
      status: "blocked",
    },
    {
      id: "usr-05",
      full_name: "Larasati Putri",
      email: "laras.gunung@gmail.com",
      role: "user",
      grade: "Pemula",
      verified: true,
      created_at: "2026-05-15T16:45:00.000Z",
      status: "active",
    }
  ];

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/users");
      const contentType = res.headers.get("content-type");
      if (res.ok && contentType && contentType.includes("application/json")) {
        const data = await res.json();
        if (data.success) {
          setUsers(data.users || defaultUsers);
          return;
        }
      }
      setUsers((prev) => prev.length > 0 ? prev : defaultUsers);
    } catch (err) {
      console.warn("Using offline user database fallback:", err);
      setUsers((prev) => prev.length > 0 ? prev : defaultUsers);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenEditModal = (user: User) => {
    setSelectedUser(user);
    setEditFormData({
      role: user.role,
      status: user.status,
    });
    setFormErrors({});
    setIsEditModalOpen(true);
  };

  const handleOpenAddModal = () => {
    setAddFormData({
      full_name: "",
      email: "",
      role: "user",
      grade: "Pemula",
    });
    setFormErrors({});
    setIsAddModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
      setIsSubmitting(true);
      try {
        const res = await fetch(`/api/users/${selectedUser.id}/status`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editFormData),
        });

        const contentType = res.headers.get("content-type");
        if (res.ok && contentType && contentType.includes("application/json")) {
          const data = await res.json();
          if (data.success) {
            // Success
          }
        }
      } catch (err) {
        console.warn("Offline status update triggered:", err);
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.id === selectedUser.id
            ? { ...u, role: editFormData.role, status: editFormData.status }
            : u
        )
      );
      setIsEditModalOpen(false);
    } catch (err) {
      setFormErrors({ api: "Failed to update user status" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (!addFormData.full_name.trim()) errors.full_name = "Full name is required";
    if (!addFormData.email.trim() || !addFormData.email.includes("@")) {
      errors.email = "Valid email is required";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      setIsSubmitting(true);
      try {
        const res = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(addFormData),
        });

        const contentType = res.headers.get("content-type");
        if (res.ok && contentType && contentType.includes("application/json")) {
          const data = await res.json();
          if (data.success) {
            // Success
          }
        }
      } catch (err) {
        console.warn("Offline user registration fallback triggered:", err);
      }

      const newUserId = "usr-" + Math.random().toString(36).substring(2, 9);
      const newUser: User = {
        id: newUserId,
        full_name: addFormData.full_name,
        email: addFormData.email,
        role: addFormData.role,
        grade: addFormData.grade,
        verified: true,
        created_at: new Date().toISOString(),
        status: "active",
      };
      setUsers((prev) => [newUser, ...prev]);
      setIsAddModalOpen(false);
    } catch (err) {
      setFormErrors({ api: "Failed to create user" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.full_name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.id.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "ALL" || u.role.toUpperCase() === roleFilter.toUpperCase();
    const matchesStatus = statusFilter === "ALL" || u.status.toUpperCase() === statusFilter.toUpperCase();
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Calculate statistics
  const totalUsersCount = users.length;
  const adminCount = users.filter((u) => u.role === "admin").length;
  const operatorCount = users.filter((u) => u.role === "operator").length;
  const blockedCount = users.filter((u) => u.status === "blocked").length;

  return {
    users: filteredUsers,
    allUsers: users,
    loading,
    search,
    setSearch,
    roleFilter,
    setRoleFilter,
    statusFilter,
    setStatusFilter,
    isEditModalOpen,
    setIsEditModalOpen,
    isAddModalOpen,
    setIsAddModalOpen,
    selectedUser,
    editFormData,
    setEditFormData,
    addFormData,
    setAddFormData,
    formErrors,
    isSubmitting,
    handleOpenEditModal,
    handleOpenAddModal,
    handleEditSubmit,
    handleAddSubmit,
    totalUsersCount,
    adminCount,
    operatorCount,
    blockedCount,
  };
}
