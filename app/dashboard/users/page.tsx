"use client";

import React from "react";
import { BracketCard } from "@/src/components/ui/tactical/BracketCard";
import { TacticalTable, TacticalTableRow, TacticalTableCell, TacticalBadge } from "@/src/components/ui/tactical/TacticalTable";
import { TacticalModal } from "@/src/components/ui/tactical/TacticalModal";
import { TacticalInput, TacticalSelect } from "@/src/components/ui/tactical/TacticalInput";
import { useUsersCRUD } from "@/src/hooks/useUsersCRUD";

export default function UsersCRUD() {
  const {
    users,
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
  } = useUsersCRUD();

  return (
    <div className="space-y-8">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-outline-variant/15 pb-6">
        <div>
          <span className="text-[10px] font-mono text-gps-lime uppercase tracking-[0.25em] font-bold block mb-1">
            Personnel & Licensing Control
          </span>
          <h2 className="text-3xl font-bold font-space-grotesk tracking-tight text-white">
            OPERATOR & USER DATABASE
          </h2>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="px-5 py-3 bg-gps-lime text-black hover:bg-gps-lime/95 font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(204,255,0,0.15)] hover:shadow-[0_0_25px_rgba(204,255,0,0.25)] transition-all duration-200"
        >
          <span className="material-symbols-outlined text-sm font-bold">person_add</span>
          Register Personnel
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <BracketCard title="TOTAL REGISTRY">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono text-white">
              {loading ? "--" : totalUsersCount}
            </span>
            <span className="text-[10px] font-mono text-on-surface-variant">PERSONS</span>
          </div>
        </BracketCard>

        <BracketCard title="ADMINISTRATORS">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono text-gps-lime">
              {loading ? "--" : adminCount}
            </span>
            <span className="text-[10px] font-mono text-gps-lime/75">SYS_OPS</span>
          </div>
        </BracketCard>

        <BracketCard title="FIELD OPERATORS">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono text-glacier-blue">
              {loading ? "--" : operatorCount}
            </span>
            <span className="text-[10px] font-mono text-glacier-blue/75">BASECAMP</span>
          </div>
        </BracketCard>

        <BracketCard title="CONTAINMENT / BLOCKED">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono text-orange-safety">
              {loading ? "--" : blockedCount}
            </span>
            <span className="text-[10px] font-mono text-orange-safety/75">SUSPENDED</span>
          </div>
        </BracketCard>
      </div>

      {/* Filters Search panel */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 bg-surface-container/30 border border-outline-variant/10 p-5">
        <div className="md:col-span-2">
          <TacticalInput
            label="Search Personnel"
            placeholder="ENTER FULL NAME, EMAIL OR ID CODE..."
            prefixIcon="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div>
          <TacticalSelect
            label="Role Specification"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            options={[
              { value: "ALL", label: "ALL ROLES" },
              { value: "ADMIN", label: "ADMIN" },
              { value: "OPERATOR", label: "OPERATOR" },
              { value: "USER", label: "HIKER / USER" },
            ]}
          />
        </div>
        <div>
          <TacticalSelect
            label="Status Network"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: "ALL", label: "ALL STATUSES" },
              { value: "ACTIVE", label: "ACTIVE" },
              { value: "BLOCKED", label: "BLOCKED / CONTAINED" },
            ]}
          />
        </div>
      </div>

      {/* Main Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-8 h-8 border-2 border-gps-lime/10 border-t-gps-lime rounded-full animate-spin" />
          <span className="text-[10px] font-mono uppercase tracking-widest text-gps-lime animate-pulse">
            Retrieving Personnel Log Files...
          </span>
        </div>
      ) : (
        <TacticalTable
          headers={["ID Code", "Full Name", "Email Identity", "Role", "Hiking Rank", "Status", "Verification", "Registered", "Aksi"]}
          title={`Personnel Registries (${users.length} Logged)`}
        >
          {users.length > 0 ? (
            users.map((u) => (
              <TacticalTableRow key={u.id}>
                <TacticalTableCell className="font-bold text-gps-lime tracking-widest select-all">
                  {u.id}
                </TacticalTableCell>
                <TacticalTableCell className="font-space-grotesk font-bold text-sm">
                  {u.full_name}
                </TacticalTableCell>
                <TacticalTableCell className="font-mono text-on-surface-variant text-[11px]">
                  {u.email}
                </TacticalTableCell>
                <TacticalTableCell>
                  <span className={`px-2 py-0.5 text-[9px] font-mono font-bold uppercase rounded border ${
                    u.role === "admin" 
                      ? "bg-gps-lime/5 text-gps-lime border-gps-lime/25"
                      : u.role === "operator"
                      ? "bg-glacier-blue/5 text-glacier-blue border-glacier-blue/25"
                      : "bg-surface-variant text-on-surface-variant border-outline-variant/25"
                  }`}>
                    {u.role}
                  </span>
                </TacticalTableCell>
                <TacticalTableCell className="font-bold font-mono text-[10px] text-white">
                  {u.grade}
                </TacticalTableCell>
                <TacticalTableCell>
                  <TacticalBadge 
                    status={u.status === "active" ? "active" : "failed"} 
                    label={u.status === "active" ? "ACTIVE" : "BLOCKED"} 
                  />
                </TacticalTableCell>
                <TacticalTableCell>
                  {u.verified ? (
                    <span className="text-[10px] font-mono text-gps-lime flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs font-bold">check_circle</span>
                      VERIFIED
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono text-on-surface-variant/60 flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">pending</span>
                      UNVERIFIED
                    </span>
                  )}
                </TacticalTableCell>
                <TacticalTableCell className="text-[10px] font-mono text-on-surface-variant">
                  {new Date(u.created_at).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                  })}
                </TacticalTableCell>
                <TacticalTableCell>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEditModal(u)}
                      className="p-1.5 hover:text-gps-lime text-on-surface-variant transition-colors cursor-pointer"
                      title="Modify role or status"
                    >
                      <span className="material-symbols-outlined text-sm">settings_accessibility</span>
                    </button>
                  </div>
                </TacticalTableCell>
              </TacticalTableRow>
            ))
          ) : (
            <TacticalTableRow>
              <TacticalTableCell colSpan={9} className="text-center py-10 text-on-surface-variant font-mono uppercase">
                NO PERSONNEL RECORDS MATCHING FILTER CRITERIA
              </TacticalTableCell>
            </TacticalTableRow>
          )}
        </TacticalTable>
      )}

      {/* Edit Operator/User Modal */}
      <TacticalModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="MODIFY PERSONNEL CLASSIFICATION"
        subtitle={`ID Registry: ${selectedUser?.id}`}
        maxWidth="md"
      >
        <form onSubmit={handleEditSubmit} className="space-y-6">
          {formErrors.api && (
            <div className="bg-orange-safety/10 border border-orange-safety/30 p-3 font-mono text-[10px] text-orange-safety uppercase tracking-wider">
              [SYSTEM ERROR] {formErrors.api}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-mono text-on-surface-variant/80 uppercase tracking-widest block mb-2 font-bold">
                Personnel Designation / Role
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: "user", label: "User / Hiker", desc: "Standard public hiker privileges" },
                  { value: "operator", label: "Operator", desc: "Manage Basecamp operations & alerts" },
                  { value: "admin", label: "Administrator", desc: "Full tactical console privileges" }
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setEditFormData({ ...editFormData, role: option.value })}
                    className={`p-3 text-left border rounded-sm font-mono cursor-pointer transition-all duration-150 ${
                      editFormData.role === option.value
                        ? "bg-gps-lime/10 border-gps-lime text-white"
                        : "bg-surface-container-high/30 border-outline-variant/20 text-on-surface-variant/80 hover:border-outline-variant/50"
                    }`}
                  >
                    <div className="text-[11px] font-bold uppercase">{option.label}</div>
                    <div className="text-[9px] text-on-surface-variant/75 mt-1">{option.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <label className="text-[10px] font-mono text-on-surface-variant/80 uppercase tracking-widest block mb-2 font-bold">
                Access Authorization Status
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: "active", label: "AUTHORIZED ACTIVE", desc: "Allow complete node authorization", color: "border-gps-lime/30 text-gps-lime bg-gps-lime/5" },
                  { value: "blocked", label: "CONTAINED (BLOCKED)", desc: "Revoke auth tokens, terminate session", color: "border-orange-safety/30 text-orange-safety bg-orange-safety/5" }
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setEditFormData({ ...editFormData, status: option.value })}
                    className={`p-3 text-left border rounded-sm font-mono cursor-pointer transition-all duration-150 ${
                      editFormData.status === option.value
                        ? `border-white text-white ${option.value === "active" ? "bg-gps-lime/15" : "bg-orange-safety/15"}`
                        : "bg-surface-container-high/30 border-outline-variant/20 text-on-surface-variant/80 hover:border-outline-variant/50"
                    }`}
                  >
                    <div className="text-[11px] font-bold uppercase">{option.label}</div>
                    <div className="text-[9px] text-on-surface-variant/75 mt-1">{option.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-6 border-t border-outline-variant/15">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-5 py-3 border border-outline-variant/35 text-on-surface-variant hover:text-white font-mono font-bold text-xs uppercase tracking-wider cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-3 bg-gps-lime text-black hover:bg-gps-lime/95 disabled:opacity-50 font-mono font-bold text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_10px_rgba(204,255,0,0.1)]"
            >
              {isSubmitting ? "Updating..." : "Commit Authorization Changes"}
            </button>
          </div>
        </form>
      </TacticalModal>

      {/* Add Operator/User Modal */}
      <TacticalModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="DEPLOY NEW PERSONNEL REGISTRY"
        subtitle="Secure Basecamp Access Module"
        maxWidth="lg"
      >
        <form onSubmit={handleAddSubmit} className="space-y-6">
          {formErrors.api && (
            <div className="bg-orange-safety/10 border border-orange-safety/30 p-3 font-mono text-[10px] text-orange-safety uppercase tracking-wider">
              [SYSTEM ERROR] {formErrors.api}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <TacticalInput
              label="Full Name"
              placeholder="e.g. Ahmad Sanny"
              value={addFormData.full_name}
              onChange={(e) => setAddFormData({ ...addFormData, full_name: e.target.value })}
              error={formErrors.full_name}
            />

            <TacticalInput
              label="Email Identity"
              placeholder="e.g. email@domain.com"
              type="email"
              value={addFormData.email}
              onChange={(e) => setAddFormData({ ...addFormData, email: e.target.value })}
              error={formErrors.email}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-[10px] font-mono text-on-surface-variant/80 uppercase tracking-widest block mb-2 font-bold">
                Standard Role
              </label>
              <select
                value={addFormData.role}
                onChange={(e) => setAddFormData({ ...addFormData, role: e.target.value })}
                className="w-full bg-surface-container-high border border-outline-variant/35 rounded-sm px-4 py-3 font-mono text-xs text-white focus:outline-none focus:border-gps-lime"
              >
                <option value="user">USER / HIKER</option>
                <option value="operator">BASECAMP OPERATOR</option>
                <option value="admin">ADMIN REGISTRY</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-mono text-on-surface-variant/80 uppercase tracking-widest block mb-2 font-bold">
                Hiking Grade Rank
              </label>
              <select
                value={addFormData.grade}
                onChange={(e) => setAddFormData({ ...addFormData, grade: e.target.value })}
                className="w-full bg-surface-container-high border border-outline-variant/35 rounded-sm px-4 py-3 font-mono text-xs text-white focus:outline-none focus:border-gps-lime"
              >
                <option value="Pemula">PEMULA (NOVICE HIKER)</option>
                <option value="Pendaki Madya">PENDAKI MADYA (INTERMEDIATE)</option>
                <option value="Pendaki Ahli">PENDAKI AHLI (VETERAN)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-6 border-t border-outline-variant/15">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-5 py-3 border border-outline-variant/35 text-on-surface-variant hover:text-white font-mono font-bold text-xs uppercase tracking-wider cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-3 bg-gps-lime text-black hover:bg-gps-lime/95 disabled:opacity-50 font-mono font-bold text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_10px_rgba(204,255,0,0.1)]"
            >
              {isSubmitting ? "Registering..." : "Sync Personnel Registry"}
            </button>
          </div>
        </form>
      </TacticalModal>
    </div>
  );
}

