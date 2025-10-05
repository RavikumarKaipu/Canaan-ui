import React, { useState, useEffect, ChangeEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { API } from "../../../api";
import { Service, ServiceCategory } from "./serviceTab";

export default function ServiceEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [service, setService] = useState<Service | null>(null);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [image, setImage] = useState<string>("");

  // Fetch service & categories
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, srvRes] = await Promise.all([
          axios.get(API.getServiceCategories()),
          axios.get(API.getService(Number(id))),
        ]);
        const cats: ServiceCategory[] = catRes.data.data || catRes.data;
        setCategories(cats);
        setService(srvRes.data);
        setImage(srvRes.data.image || "");
      } catch (err) {
        console.error(err);
        alert("Failed to fetch service data.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleUpdate = async () => {
    if (!service) return;
    setSaving(true);
    try {
      await axios.put(API.updateService(service.id), { ...service, image });
      alert("✅ Service updated!");
      navigate("/services");
    } catch (err) {
      console.error(err);
      alert("❌ Update failed!");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!service) return;
    if (!window.confirm("Are you sure you want to delete this service?")) return;
    try {
      await axios.delete(API.deleteService(service.id));
      alert("🗑️ Service deleted!");
      navigate("/services");
    } catch (err) {
      console.error(err);
      alert("❌ Delete failed!");
    }
  };

  if (loading) return <div className="p-6 text-center">Loading...</div>;
  if (!service) return <div className="p-6 text-red-600 text-center">Service not found</div>;

  return (
    <div className="max-w-6xl mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
      {/* Live Preview */}
      <div className="col-span-1 flex flex-col items-center bg-gray-50 p-4 rounded-lg shadow space-y-4">
        <div className="w-full h-64 bg-gray-100 rounded shadow overflow-hidden flex items-center justify-center">
          {image ? (
            <img src={image} alt={service.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-3xl font-bold text-gray-400">{service.name.charAt(0)}</span>
          )}
        </div>
        <h2 className="text-xl font-semibold">{service.name}</h2>
        <p className="text-lg font-bold text-green-600">
          {service.currency} {service.price.toFixed(2)}
        </p>
        {service.stock !== undefined && <p className="text-sm text-gray-500">Stock: {service.stock}</p>}
        <p className="text-gray-700 text-sm">{service.description || "No description"}</p>
        <p className="text-sm text-gray-500">
          {service.category?.name || "Unknown"} • {service.subCategory?.name || "Unknown"}
        </p>
      </div>

      {/* Editable Form */}
      <div className="col-span-2 space-y-6">
        <h1 className="text-2xl font-bold border-b pb-2 mb-4">Edit Service</h1>

        <div className="flex flex-col">
          <label className="font-medium mb-1">Service Name</label>
          <input
            value={service.name}
            onChange={(e) => setService({ ...service, name: e.target.value })}
            className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-300"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col">
            <label className="font-medium mb-1">Price</label>
            <input
              type="number"
              value={service.price}
              onChange={(e) => setService({ ...service, price: Number(e.target.value) })}
              className="border px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-300"
            />
          </div>
          <div className="flex flex-col">
            <label className="font-medium mb-1">Stock</label>
            <input
              type="number"
              value={service.stock || 0}
              onChange={(e) => setService({ ...service, stock: Number(e.target.value) })}
              className="border px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-300"
            />
          </div>
        </div>

        <div className="flex flex-col">
          <label className="font-medium mb-1">Description</label>
          <textarea
            value={service.description || ""}
            onChange={(e) => setService({ ...service, description: e.target.value })}
            className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-300"
          />
        </div>

        <div className="flex flex-col">
          <label className="font-medium mb-1">Image</label>
          <input type="file" onChange={handleFileChange} />
        </div>

        <div className="flex justify-end gap-4 mt-4">
          <button
            onClick={handleDelete}
            className="px-6 py-2 bg-red-600 text-white rounded-lg hover:brightness-105 transition"
          >
            Delete
          </button>
          <button
            onClick={handleUpdate}
            disabled={saving}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:brightness-105 transition"
          >
            {saving ? "Saving..." : "Update"}
          </button>
        </div>
      </div>
    </div>
  );
}
