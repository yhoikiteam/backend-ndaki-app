"use client";

import React from "react";
import { TacticalTable, TacticalTableRow, TacticalTableCell, TacticalBadge } from "@/src/components/ui/tactical/TacticalTable";
import { TacticalModal } from "@/src/components/ui/tactical/TacticalModal";
import { TacticalInput, TacticalSelect, ToggleSwitch } from "@/src/components/ui/tactical/TacticalInput";
import { useMountainsCRUD } from "@/src/hooks/useMountainsCRUD";

export default function MountainsCRUD() {
  const {
    mountains,
    loading,
    search,
    setSearch,
    provinceFilter,
    setProvinceFilter,
    provinces,
    isModalOpen,
    setIsModalOpen,
    modalType,
    formData,
    setFormData,
    formErrors,
    isSubmitting,
    handleOpenAddModal,
    handleOpenEditModal,
    handleSubmit,
    handleDelete,
  } = useMountainsCRUD();

  return (
    <div className="space-y-8">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-outline-variant/15 pb-6">
        <div>
          <span className="text-[10px] font-mono text-gps-lime uppercase tracking-[0.25em] font-bold block mb-1">
            Node Database Operations
          </span>
          <h2 className="text-3xl font-bold font-space-grotesk tracking-tight text-white">
            MOUNTAIN DEPLOYMENT
          </h2>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="px-5 py-3 bg-gps-lime text-black hover:bg-gps-lime/95 font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(204,255,0,0.15)] hover:shadow-[0_0_25px_rgba(204,255,0,0.25)] transition-all duration-200"
        >
          <span className="material-symbols-outlined text-sm font-bold">add</span>
          Deploy New Peak
        </button>
      </div>

      {/* Filters Search panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-surface-container/30 border border-outline-variant/10 p-5">
        <div className="md:col-span-2">
          <TacticalInput
            label="Search Mountain"
            placeholder="ENTER NODE NAME OR TELEMETRY CODE..."
            prefixIcon="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div>
          <TacticalSelect
            label="Filter by Province"
            value={provinceFilter}
            onChange={(e) => setProvinceFilter(e.target.value)}
            options={provinces.map((prov) => ({ value: prov, label: prov }))}
          />
        </div>
      </div>

      {/* Main Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-8 h-8 border-2 border-gps-lime/10 border-t-gps-lime rounded-full animate-spin" />
          <span className="text-[10px] font-mono uppercase tracking-widest text-gps-lime animate-pulse">
            Syncing Peak Databases...
          </span>
        </div>
      ) : (
        <TacticalTable
          headers={["Code", "Peak Name", "Elevation (MDPL)", "Location", "Hiking Status", "Visibility", "Aksi"]}
          title={`Active Mountains Telemetry (${mountains.length} Nodes)`}
        >
          {mountains.length > 0 ? (
            mountains.map((m) => (
              <TacticalTableRow key={m.id}>
                <TacticalTableCell className="font-bold text-gps-lime tracking-widest select-all">
                  {m.code}
                </TacticalTableCell>
                <TacticalTableCell className="font-space-grotesk font-bold text-sm">
                  {m.name}
                </TacticalTableCell>
                <TacticalTableCell className="font-bold text-white">
                  {m.elevation.toLocaleString()} mdpl
                </TacticalTableCell>
                <TacticalTableCell>{m.province}</TacticalTableCell>
                <TacticalTableCell>
                  <TacticalBadge status={m.hiking_status} label={m.hiking_status === "buka" ? "Buka" : "Tutup"} />
                </TacticalTableCell>
                <TacticalTableCell>
                  <TacticalBadge status={m.is_active ? "active" : "ended"} label={m.is_active ? "Active" : "Archived"} />
                </TacticalTableCell>
                <TacticalTableCell>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEditModal(m)}
                      className="p-1.5 hover:text-gps-lime text-on-surface-variant transition-colors cursor-pointer"
                      title="Edit node information"
                    >
                      <span className="material-symbols-outlined text-sm">edit</span>
                    </button>
                    <button
                      onClick={() => handleDelete(m.id, m.name)}
                      className="p-1.5 hover:text-orange-safety text-on-surface-variant transition-colors cursor-pointer"
                      title="Terminate node"
                    >
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  </div>
                </TacticalTableCell>
              </TacticalTableRow>
            ))
          ) : (
            <TacticalTableRow>
              <TacticalTableCell colSpan={7} className="text-center py-10 text-on-surface-variant font-mono uppercase">
                NO MOUNTAIN NODES ACTIVE ON THIS LATITUDE / LOG FILTER
              </TacticalTableCell>
            </TacticalTableRow>
          )}
        </TacticalTable>
      )}

      {/* CRUD Modal Form */}
      <TacticalModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalType === "add" ? "DEPLOY NEW MOUNTAIN NODE" : "EDIT MOUNTAIN NODE SPECIFICATIONS"}
        subtitle="System Registry Module"
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {formErrors.api && (
            <div className="bg-orange-safety/10 border border-orange-safety/30 p-3 font-mono text-[10px] text-orange-safety uppercase tracking-wider">
              [CRITICAL ERROR] {formErrors.api}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <TacticalInput
              label="Mountain Name"
              placeholder="e.g. Semeru, Rinjani"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              error={formErrors.name}
            />

            <TacticalInput
              label="Elevation (MDPL)"
              placeholder="e.g. 3676"
              type="number"
              value={formData.elevation}
              onChange={(e) => setFormData({ ...formData, elevation: e.target.value })}
              error={formErrors.elevation}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <TacticalInput
              label="Province / Location"
              placeholder="e.g. Jawa Timur"
              value={formData.province}
              onChange={(e) => setFormData({ ...formData, province: e.target.value })}
              error={formErrors.province}
            />

            <TacticalSelect
              label="Hiking Status"
              value={formData.hiking_status}
              onChange={(e) => setFormData({ ...formData, hiking_status: e.target.value })}
              options={[
                { value: "buka", label: "BUKA (SYSTEM ACTIVE)" },
                { value: "tutup", label: "TUTUP (MAINTENANCE/WARNING)" },
              ]}
            />
          </div>

          <TacticalInput
            label="Mountain Image URL"
            placeholder="https://..."
            value={formData.image_url}
            onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
            error={formErrors.image_url}
          />

          <ToggleSwitch
            label="Registry Visibility"
            description={formData.is_active ? "NODE BROADCAST ACTIVE ON PUBLIC NETWORK" : "NODE ARCHIVED / OFFLINE"}
            checked={formData.is_active}
            onChange={(checked) => setFormData({ ...formData, is_active: checked })}
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant/15">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-5 py-3 border border-outline-variant/35 text-on-surface-variant hover:text-white font-mono font-bold text-xs uppercase tracking-wider cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-3 bg-gps-lime text-black hover:bg-gps-lime/95 disabled:opacity-50 font-mono font-bold text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_10px_rgba(204,255,0,0.1)]"
            >
              {isSubmitting ? "Syncing..." : modalType === "add" ? "Commit Deploy" : "Apply Mod"}
            </button>
          </div>
        </form>
      </TacticalModal>
    </div>
  );
}
