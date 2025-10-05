import React, { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import clsx from "clsx";
import { Link } from "react-router-dom";
import { API } from "../../../api";

// ----- Types -----
export type ServiceCategory = {
  id: number;
  name: string;
  slug: string;
  subCategories: { id: number; name: string; slug: string }[];
};

export type Service = {
  id: number;
  name: string;
  price: number;
  currency: string;
  description?: string;
  stock?: number;
  categoryId: number;
  subCategoryId: number;
  category?: ServiceCategory;
  subCategory?: { id: number; name: string; slug: string };
  image?: string; // optional image for preview
};

// ----- Skeleton Card -----
const SkeletonCard = () => (
  <div className="animate-pulse border rounded-lg p-4 flex flex-col gap-2 bg-white shadow">
    <div className="h-32 bg-slate-200 rounded" />
    <div className="h-4 bg-slate-200 rounded w-3/4" />
    <div className="h-3 bg-slate-200 rounded w-1/2" />
    <div className="h-6 bg-slate-200 rounded w-1/4" />
  </div>
);

// ----- Service Card -----
const ServiceCard = React.memo(
  ({
    service,
    deletingId,
    onDelete,
  }: {
    service: Service;
    deletingId: number | null;
    onDelete: (id: number) => void;
  }) => (
    <div className="border rounded-lg shadow hover:shadow-lg transition flex flex-col md:flex-row gap-4 p-4 bg-white">
      <div className="w-full md:w-32 h-32 bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden">
        {service.image ? (
          <img
            src={service.image}
            alt={service.name}
            className="object-cover w-full h-full"
          />
        ) : (
          <span className="text-2xl font-bold text-slate-500">
            {service.name?.charAt(0).toUpperCase() || "?"}
          </span>
        )}
      </div>

      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="font-semibold text-lg truncate">{service.name}</div>
          <div className="text-sm text-slate-500 truncate">
            {service.category?.name || "Unknown"} •{" "}
            {service.subCategory?.name || "Unknown"}
          </div>
          {service.description && (
            <div className="text-sm text-slate-400 mt-1 line-clamp-2">
              {service.description}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-2 flex-wrap gap-2">
          <div className="text-sm font-medium text-indigo-600">
            {service.currency} {service.price.toFixed(2)}
            {service.stock !== undefined ? ` • Stock: ${service.stock}` : ""}
          </div>

          <div className="flex gap-2 flex-wrap">
            <Link
              to={`/services/edit/${service.id}`}
              className="px-3 py-1 rounded-lg border border-indigo-500 text-indigo-500 hover:bg-indigo-50 transition"
            >
              Edit
            </Link>
            <Link
              to={`/services/preview/${service.id}`}
              className="px-3 py-1 rounded-lg border border-green-500 text-green-500 hover:bg-green-50 transition"
            >
              Preview
            </Link>
            <button
              onClick={() => onDelete(service.id)}
              className={clsx(
                "px-3 py-1 rounded-lg border border-red-500 text-red-500 hover:bg-red-50 transition",
                deletingId === service.id ? "opacity-50 pointer-events-none" : ""
              )}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  )
);

// ----- ServicesTab -----
export default function ServicesTab() {
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [activeMain, setActiveMain] = useState<number | null>(null);
  const [activeSub, setActiveSub] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await axios.get(API.getServiceCategories());
      const data = res.data.data || res.data;
      setCategories(data);
      if (!activeMain && data.length > 0) {
        setActiveMain(data[0].id);
        if (data[0].subCategories.length > 0) {
          setActiveSub(data[0].subCategories[0].id);
        }
      }
    } catch (err) {
      console.error(err);
      setError("Failed to fetch categories");
    }
  }, [activeMain]);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: any = {};
      if (activeMain) params.categoryId = activeMain;
      if (activeSub) params.subCategoryId = activeSub;
      if (search) params.search = search;
      if (sortBy) params.sortBy = sortBy;
      if (sortOrder) params.sortOrder = sortOrder;

      const res = await axios.get(API.getServices(), { params });
      setServices(res.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch services");
    } finally {
      setLoading(false);
    }
  }, [activeMain, activeSub, search, sortBy, sortOrder]);

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this service?")) return;
    setDeletingId(id);
    try {
      await axios.delete(API.deleteService(id));
      setServices((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete service");
    } finally {
      setDeletingId(null);
    }
  };

 useEffect(() => {
  // Wrap async call inside a normal function
  const fetchData = async () => {
    await fetchServices();
  };
  fetchData();
}, [fetchServices]);

 useEffect(() => {
  const fetchData = async () => {
    await fetchCategories();
  };
  fetchData();
}, [fetchCategories]);


  const filteredServices = useMemo(() => {
    if (!search) return services;
    const q = search.trim().toLowerCase();
    return services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.category?.name.toLowerCase().includes(q) ||
        s.subCategory?.name.toLowerCase().includes(q)
    );
  }, [services, search]);

  return (
    <div className="space-y-4">
      {/* Search & Sort */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between p-4 bg-white rounded-lg shadow">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or category..."
          className="px-4 py-2 border rounded-lg shadow-sm w-full md:w-1/3 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
        <div className="flex gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 border rounded-lg"
          >
            <option value="createdAt">Newest</option>
            <option value="price">Price</option>
          </select>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as "asc" | "desc")}
            className="px-3 py-2 border rounded-lg"
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
          <button
            onClick={fetchServices}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition"
          >
            Refresh
          </button>
          <Link to="/services/upload">
            <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:brightness-105 transition">
              Add Service
            </button>
          </Link>
        </div>
      </div>

      {/* Categories */}
      <div className="flex overflow-x-auto gap-2 p-2 bg-slate-50 rounded-lg">
        {categories.map((main) => (
          <button
            key={main.id}
            onClick={() => {
              setActiveMain(main.id);
              setActiveSub(main.subCategories[0]?.id || null);
            }}
            className={clsx(
              "px-4 py-2 whitespace-nowrap rounded-lg border-b-2 -mb-px",
              activeMain === main.id
                ? "border-indigo-600 text-indigo-600 font-semibold"
                : "border-transparent text-slate-600 hover:text-slate-800"
            )}
          >
            {main.name}
          </button>
        ))}
      </div>

      {/* Subcategories */}
      {activeMain && (
        <div className="flex overflow-x-auto gap-2 p-2 bg-slate-100 rounded-lg">
          {categories
            .find((c) => c.id === activeMain)
            ?.subCategories.map((sub) => (
              <button
                key={sub.id}
                onClick={() => setActiveSub(sub.id)}
                className={clsx(
                  "px-4 py-2 whitespace-nowrap rounded-lg border-b-2 -mb-px text-sm",
                  activeSub === sub.id
                    ? "border-indigo-600 text-indigo-600 font-medium"
                    : "border-transparent text-slate-500 hover:text-slate-700"
                )}
              >
                {sub.name}
              </button>
            ))}
        </div>
      )}

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          : filteredServices.length === 0
          ? <div className="text-center col-span-full text-slate-500 py-10">No services found</div>
          : filteredServices.map((s) => (
              <ServiceCard
                key={s.id}
                service={s}
                deletingId={deletingId}
                onDelete={handleDelete}
              />
            ))}
      </div>
    </div>
  );
}
