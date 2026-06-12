import { useEffect, useState } from "react";
import { Mountain } from "@/src/types/dashboard";

export function useMountainsCRUD() {
  const [mountains, setMountains] = useState<Mountain[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [provinceFilter, setProvinceFilter] = useState("ALL");
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"add" | "edit">("add");
  const [selectedMountain, setSelectedMountain] = useState<Mountain | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    elevation: "",
    province: "",
    hiking_status: "buka",
    is_active: true,
    image_url: "",
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const defaultMountains: Mountain[] = [
    {
      id: "mt-1",
      code: "SEM-3676",
      name: "Gunung Semeru",
      slug: "gunung-semeru",
      image_url: "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?w=800&auto=format&fit=crop",
      elevation: 3676,
      province: "Jawa Timur",
      hiking_status: "tutup",
      is_active: true,
    },
    {
      id: "mt-2",
      code: "RIN-3726",
      name: "Gunung Rinjani",
      slug: "gunung-rinjani",
      image_url: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&auto=format&fit=crop",
      elevation: 3726,
      province: "Nusa Tenggara Barat",
      hiking_status: "buka",
      is_active: true,
    },
    {
      id: "mt-3",
      code: "KER-3805",
      name: "Gunung Kerinci",
      slug: "gunung-kerinci",
      image_url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop",
      elevation: 3805,
      province: "Jambi",
      hiking_status: "buka",
      is_active: true,
    },
    {
      id: "mt-4",
      code: "MER-2930",
      name: "Gunung Merapi",
      slug: "gunung-merapi",
      image_url: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=800&auto=format&fit=crop",
      elevation: 2930,
      province: "Jawa Tengah",
      hiking_status: "waspada",
      is_active: true,
    }
  ];

  const fetchMountains = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/mountains?all=true");
      const contentType = res.headers.get("content-type");
      if (res.ok && contentType && contentType.includes("application/json")) {
        const data = await res.json();
        if (data.success) {
          setMountains(data.mountains || defaultMountains);
          return;
        }
      }
      setMountains((prev) => prev.length > 0 ? prev : defaultMountains);
    } catch (err) {
      console.warn("Using offline mountain database fallback:", err);
      setMountains((prev) => prev.length > 0 ? prev : defaultMountains);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMountains();
  }, []);

  const provinces = ["ALL", ...Array.from(new Set(mountains.map((m) => m.province)))];

  const handleOpenAddModal = () => {
    setModalType("add");
    setSelectedMountain(null);
    setFormData({
      name: "",
      elevation: "",
      province: "",
      hiking_status: "buka",
      is_active: true,
      image_url: "",
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (mountain: Mountain) => {
    setModalType("edit");
    setSelectedMountain(mountain);
    setFormData({
      name: mountain.name,
      elevation: String(mountain.elevation),
      province: mountain.province,
      hiking_status: mountain.hiking_status,
      is_active: mountain.is_active,
      image_url: mountain.image_url || "",
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = "Mountain Name is required";
    if (!formData.elevation.trim() || isNaN(Number(formData.elevation))) {
      errors.elevation = "Valid elevation in mdpl is required";
    }
    if (!formData.province.trim()) errors.province = "Province is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setIsSubmitting(true);
      const url = modalType === "add" ? "/api/mountains" : `/api/mountains/${selectedMountain?.id}`;
      const method = modalType === "add" ? "POST" : "PUT";

      try {
        const res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });

        const contentType = res.headers.get("content-type");
        if (res.ok && contentType && contentType.includes("application/json")) {
          const data = await res.json();
          if (data.success) {
            // successful upload/sync
          }
        }
      } catch (err) {
        console.warn("Offline mountain deployment triggered:", err);
      }

      if (modalType === "add") {
        const newId = "mt-" + Math.random().toString(36).substring(2, 9);
        const nameCode = formData.name.substring(0, 3).toUpperCase() + "-" + formData.elevation;
        const newMountain: Mountain = {
          id: newId,
          code: nameCode,
          name: formData.name,
          slug: formData.name.toLowerCase().replace(/\s+/g, "-"),
          image_url: formData.image_url || "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop",
          elevation: Number(formData.elevation),
          province: formData.province,
          hiking_status: formData.hiking_status,
          is_active: formData.is_active,
        };
        setMountains((prev) => [newMountain, ...prev]);
      } else if (selectedMountain) {
        setMountains((prev) =>
          prev.map((m) =>
            m.id === selectedMountain.id
              ? {
                  ...m,
                  name: formData.name,
                  elevation: Number(formData.elevation),
                  province: formData.province,
                  hiking_status: formData.hiking_status,
                  is_active: formData.is_active,
                  image_url: formData.image_url,
                }
              : m
          )
        );
      }

      setIsModalOpen(false);
    } catch (err) {
      setFormErrors({ api: "Failed to connect to Basecamp server" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`[PROTOCOL WARNING] Are you absolutely sure you want to terminate mountain node "${name}"?`)) {
      return;
    }

    try {
      setLoading(true);
      try {
        const res = await fetch(`/api/mountains/${id}`, { method: "DELETE" });
        const contentType = res.headers.get("content-type");
        if (res.ok && contentType && contentType.includes("application/json")) {
          await res.json();
        }
      } catch (err) {
        console.warn("Offline delete triggered:", err);
      }
      setMountains((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredMountains = mountains.filter((m) => {
    const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase()) || 
                          m.code.toLowerCase().includes(search.toLowerCase()) ||
                          m.province.toLowerCase().includes(search.toLowerCase());
    const matchesProvince = provinceFilter === "ALL" || m.province === provinceFilter;
    return matchesSearch && matchesProvince;
  });

  return {
    mountains: filteredMountains,
    allMountains: mountains,
    loading,
    search,
    setSearch,
    provinceFilter,
    setProvinceFilter,
    provinces,
    isModalOpen,
    setIsModalOpen,
    modalType,
    selectedMountain,
    formData,
    setFormData,
    formErrors,
    isSubmitting,
    handleOpenAddModal,
    handleOpenEditModal,
    handleSubmit,
    handleDelete,
  };
}
