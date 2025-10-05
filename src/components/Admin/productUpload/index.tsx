import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { API } from "../../../api";

type ProductType = "PRODUCT" | "SERVICE";
type Currency = "INR" | "USD" | "EUR";
type ProductStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

type Category = { id: number; name: string; slug: string };
type SubCategory = { id: number; name: string; slug: string; categoryId: number };

type ProductForm = {
  title: string;
  description?: string;
  type?: ProductType; // PRODUCT or SERVICE
  price: string;
  currency: Currency;
  stock: number;
  status: ProductStatus;
  brand?: string;

  // Service-specific fields
  serviceName?: string;
  serviceDuration?: number;
  serviceProvider?: string;
  serviceLocation?: string;
  servicePricingMode?: "perHour" | "perSession" | "perDay" | "perVisit";

  images: { id: number; file?: File; url: string; altText?: string; position: number }[];
  categoryId?: number;
  subCategoryId?: number;
};

const DEFAULT: ProductForm = {
  title: "",
  type: undefined,
  price: "",
  currency: "INR",
  stock: 0,
  status: "DRAFT",
  brand: "",
  images: [],
};

export default function ProductUpload() {
  const [form, setForm] = useState<ProductForm>(DEFAULT);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const [mainCategories, setMainCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);

  // Fetch main categories
  useEffect(() => {
    const fetchMainCategories = async () => {
      try {
        const res = await axios.get(API.getCategories());
        setMainCategories(res.data);
      } catch (err) {
        console.error("Failed to fetch main categories", err);
      }
    };
    fetchMainCategories();
  }, []);

  // Fetch subcategories on category change
  useEffect(() => {
    if (!form.categoryId) {
      setSubCategories([]);
      return;
    }
    const fetchSubCategories = async () => {
      try {
        const res = await axios.get(API.getServiceSubCategories(1));
        setSubCategories(res.data.data || res.data);
      } catch (err) {
        console.error("Failed to fetch subcategories", err);
      }
    };
    fetchSubCategories();
  }, [form.categoryId]);

  const handleChange = (key: keyof ProductForm, value: any) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // Reset fields when type changes
  const handleTypeChange = (type: ProductType) => {
    setForm((prev) => ({
      ...DEFAULT,
      type,
      images: prev.images, // keep images if needed
    }));
    setErrors({});
    setSubCategories([]);
  };

  const handleImageFiles = (files: FileList | null) => {
    if (!files) return;
    const arr = Array.from(files).slice(0, 6);
    const newImgs = arr.map((f, i) => ({
      id: Date.now() + i,
      url: URL.createObjectURL(f),
      altText: f.name,
      file: f,
      position: i,
    }));
    setForm((s) => ({ ...s, images: [...s.images, ...newImgs].slice(0, 8) }));
  };

  const removeImage = (id: number) => {
    setForm((s) => ({ ...s, images: s.images.filter((x) => x.id !== id) }));
  };

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.type) e.type = "Please select Product or Service";
    if (!form.title || form.title.trim().length < 3)
      e.title = "Title is required (min 3 chars)";
    if (!form.price || Number.isNaN(Number(form.price))) e.price = "Valid price required";

    if (form.type === "PRODUCT") {
      if (!form.categoryId) e.categoryId = "Please select a main category";
      if (!form.subCategoryId) e.subCategoryId = "Please select a subcategory";
      if (form.stock < 0) e.stock = "Stock cannot be negative";
    } else if (form.type === "SERVICE") {
      if (!form.serviceDuration) e.serviceDuration = "Service duration required";
      if (!form.serviceProvider) e.serviceProvider = "Service provider required";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    if (!validate()) return;
    setUploading(true);
    setSuccessMsg("");

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k !== "images" && v !== undefined && v !== null)
          formData.append(k, String(v));
      });
      form.images.forEach((img) => {
        if (img.file) formData.append("images", img.file);
      });

      const res = await axios.post(API.addProduct(), formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSuccessMsg(`"${res.data.title}" added successfully!`);
      setForm(DEFAULT);
      setSubCategories([]);
    } catch (err: any) {
      console.error("Add Product Error:", err);
      alert(err?.response?.data?.message || "Failed to add product/service");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <motion.h1
        animate={{ y: 0, opacity: 1 }}
        initial={{ y: -8, opacity: 0 }}
        className="text-3xl font-bold mb-6"
      >
        🛒 Upload Product / Service
      </motion.h1>

      <div className="bg-white rounded-2xl shadow p-6 space-y-6">
        {/* Type Dropdown */}
        <div>
          <label className="text-sm font-medium">Select Type</label>
          <select
            value={form.type || ""}
            onChange={(e) => handleTypeChange(e.target.value as ProductType)}
            className="w-full rounded-md border px-3 py-2 mt-1"
          >
            <option value="">-- Select Type --</option>
            <option value="PRODUCT">Product</option>
            <option value="SERVICE">Service</option>
          </select>
          {errors.type && <p className="text-red-500 text-sm">{errors.type}</p>}
        </div>

        {form.type && (
          <>
            {/* Title */}
            <div>
              <label className="text-sm font-medium">Title</label>
              <input
                value={form.title}
                onChange={(e) => handleChange("title", e.target.value)}
                className="w-full rounded-md border px-3 py-2 mt-1"
              />
              {errors.title && <p className="text-red-500 text-sm">{errors.title}</p>}
            </div>

            {/* Price and Currency */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Price</label>
                <input
                  value={form.price}
                  onChange={(e) => handleChange("price", e.target.value)}
                  className="w-full rounded-md border px-3 py-2 mt-1"
                />
                {errors.price && <p className="text-red-500 text-sm">{errors.price}</p>}
              </div>
              <div>
                <label className="text-sm font-medium">Currency</label>
                <select
                  value={form.currency}
                  onChange={(e) => handleChange("currency", e.target.value)}
                  className="w-full rounded-md border px-3 py-2 mt-1"
                >
                  <option value="INR">INR</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
              </div>
            </div>

            {/* Product Fields */}
            {form.type === "PRODUCT" && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Stock</label>
                    <input
                      type="number"
                      value={form.stock}
                      onChange={(e) => handleChange("stock", Number(e.target.value))}
                      className="w-full rounded-md border px-3 py-2 mt-1"
                    />
                    {errors.stock && (
                      <p className="text-red-500 text-sm">{errors.stock}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium">Brand</label>
                    <input
                      value={form.brand}
                      onChange={(e) => handleChange("brand", e.target.value)}
                      className="w-full rounded-md border px-3 py-2 mt-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Category</label>
                    <select
                      value={form.categoryId || ""}
                      onChange={(e) =>
                        handleChange("categoryId", Number(e.target.value))
                      }
                      className="w-full rounded-md border px-3 py-2 mt-1"
                    >
                      <option value="">-- Select Category --</option>
                      {mainCategories.map((mc) => (
                        <option key={mc.id} value={mc.id}>
                          {mc.name}
                        </option>
                      ))}
                    </select>
                    {errors.categoryId && (
                      <p className="text-red-500 text-sm">{errors.categoryId}</p>
                    )}
                  </div>
                  {subCategories.length > 0 && (
                    <div>
                      <label className="text-sm font-medium">Subcategory</label>
                      <select
                        value={form.subCategoryId || ""}
                        onChange={(e) =>
                          handleChange("subCategoryId", Number(e.target.value))
                        }
                        className="w-full rounded-md border px-3 py-2 mt-1"
                      >
                        <option value="">-- Select Subcategory --</option>
                        {subCategories.map((sc) => (
                          <option key={sc.id} value={sc.id}>
                            {sc.name}
                          </option>
                        ))}
                      </select>
                      {errors.subCategoryId && (
                        <p className="text-red-500 text-sm">{errors.subCategoryId}</p>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Service Fields */}
            {form.type === "SERVICE" && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Duration (hours)</label>
                  <input
                    type="number"
                    value={form.serviceDuration || ""}
                    onChange={(e) =>
                      handleChange("serviceDuration", Number(e.target.value))
                    }
                    className="w-full rounded-md border px-3 py-2 mt-1"
                  />
                  {errors.serviceDuration && (
                    <p className="text-red-500 text-sm">{errors.serviceDuration}</p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium">Service Provider</label>
                  <input
                    value={form.serviceProvider || ""}
                    onChange={(e) => handleChange("serviceProvider", e.target.value)}
                    className="w-full rounded-md border px-3 py-2 mt-1"
                  />
                  {errors.serviceProvider && (
                    <p className="text-red-500 text-sm">{errors.serviceProvider}</p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium">Location</label>
                  <input
                    value={form.serviceLocation || ""}
                    onChange={(e) => handleChange("serviceLocation", e.target.value)}
                    className="w-full rounded-md border px-3 py-2 mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Pricing Mode</label>
                  <select
                    value={form.servicePricingMode || "perHour"}
                    onChange={(e) =>
                      handleChange(
                        "servicePricingMode",
                        e.target.value as ProductForm["servicePricingMode"]
                      )
                    }
                    className="w-full rounded-md border px-3 py-2 mt-1"
                  >
                    <option value="perHour">Per Hour</option>
                    <option value="perSession">Per Session</option>
                    <option value="perDay">Per Day</option>
                    <option value="perVisit">Per Visit</option>
                  </select>
                </div>
              </div>
            )}

            {/* Images */}
            <div>
              <label className="text-sm font-medium">Images</label>
              <input
                ref={imageInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => handleImageFiles(e.target.files)}
                className="w-full mt-1"
              />
              <div className="flex gap-2 mt-2 flex-wrap">
                {form.images.map((img) => (
                  <div key={img.id} className="relative">
                    <img
                      src={img.url}
                      alt={img.altText}
                      className="h-20 w-20 object-cover rounded"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(img.id)}
                      className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-5 h-5 text-xs"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={submit}
              disabled={uploading}
              className="mt-4 px-6 py-2 rounded-lg bg-indigo-600 text-white shadow hover:brightness-95"
            >
              {uploading ? "Saving..." : "Save"}
            </button>
            {successMsg && <p className="text-green-600 mt-2">{successMsg}</p>}
          </>
        )}
      </div>
    </div>
  );
}
