import React, { useState, useEffect, ChangeEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { API } from "../../../api";

type Role = {
  id: number;
  name: string;
  slug: string;
};

export type SubCategory = {
  id: number;
  name: string;
  slug: string;
};

export type UserCategory = {
  id: number;
  name: string;
  slug: string;
  subCategories: SubCategory[];
};

export type Profile = {
  fullName?: string;
  phone?: string;
  address?: string;
};

export type User = {
  id: number;
  username: string;
  email: string;
  role?: Role | null;
  profile?: Profile;
  categoryId: number | null
subCategoryId: number | null
roleId: number | null

};

export default function UserEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [categories, setCategories] = useState<UserCategory[]>([]);
  const [subCats, setSubCats] = useState<SubCategory[]>([]);
  const [formData, setFormData] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch categories and user data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, userRes] = await Promise.all([
          axios.get(API.getUserCategories()),
          axios.get(API.getUser(Number(id))),
        ]);

        const cats: UserCategory[] = catRes.data.data || catRes.data;
        setCategories(cats);

        const user: User = userRes.data;

        // Initialize category/subcategory
        const initialCategoryId = user.categoryId || cats[0]?.id;
        const initialSubCats =
          cats.find((c) => c.id === initialCategoryId)?.subCategories || [];
        const initialSubCategoryId =
          user.subCategoryId || initialSubCats[0]?.id;

        setFormData({
          ...user,
          categoryId: initialCategoryId,
          subCategoryId: initialSubCategoryId,
        });
        setSubCats(initialSubCats);
      } catch (err) {
        console.error(err);
        alert("Failed to fetch user data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);
 

  // Update subcategories when category changes
  useEffect(() => {
    if (!formData) return;

    const newSubs =
      categories.find((c) => c.id === formData.categoryId)?.subCategories ||
      [];
    setSubCats(newSubs);

    // Reset subcategory if it's no longer valid
    if (!newSubs.find((s) => s.id === formData.subCategoryId)) {
      setFormData({ ...formData, subCategoryId: newSubs[0]?.id });
    }
  }, [formData?.categoryId, categories]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (!formData) return;
    const { name, value } = e.target;

    if (name === "categoryId" || name === "subCategoryId") {
      setFormData({ ...formData, [name]: Number(value) });
    } else if (name === "profileFullName") {
      setFormData({
        ...formData,
        profile: { ...formData.profile, fullName: value },
      });
    } else if (name === "phone") {
      setFormData({
        ...formData,
        profile: { ...formData.profile, phone: value },
      });
    } else if (name === "address") {
      setFormData({
        ...formData,
        profile: { ...formData.profile, address: value },
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSave = async () => {
    if (!formData) return;
    setSaving(true);
    try {
      const payload = {
       username: formData.username,
  email: formData.email,
  roleId: formData.role?.id ?? null,
  categoryId: formData.categoryId ?? null,
  subCategoryId: formData.subCategoryId ?? null,
  profile: formData.profile,
      };

      axios.put(API.updateUser(formData.id), payload);
      alert("✅ User updated successfully!");
      navigate("/admin");
    } catch (err) {
      console.error(err);
      alert("❌ Update failed!");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return <div className="p-6 text-center">Loading user data...</div>;
  if (!formData)
    return (
      <div className="p-6 text-red-600 text-center">User not found</div>
    );

  return (
    <div className="max-w-6xl mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
      {/* LEFT: Preview Card */}
      <div className="col-span-1 flex flex-col items-center bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
        <div className="w-24 h-24 flex items-center justify-center rounded-full bg-indigo-500 text-white text-4xl font-bold">
          {formData.username.charAt(0).toUpperCase()}
        </div>
        <h2 className="text-xl font-semibold mt-3">
          {formData.profile?.fullName || formData.username}
        </h2>
        <p className="text-sm text-gray-500">{formData.email}</p>
        <p className="text-sm text-gray-500 mt-2 text-center">
          <span className="font-semibold">
            {categories.find((c) => c.id === formData.categoryId)?.name ||
              "Unknown"}
          </span>{" "}
          •{" "}
          <span className="font-semibold">
            {subCats.find((s) => s.id === formData.subCategoryId)?.name ||
              "Unknown"}
          </span>
        </p>
      </div>

      {/* RIGHT: Edit Form */}
      <div className="col-span-2 bg-white p-6 rounded-lg shadow space-y-6">
        <h1 className="text-2xl font-bold border-b pb-2 mb-4">Edit User</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Full Name */}
          <div className="flex flex-col">
            <label className="font-medium mb-1">Full Name</label>
            <input
              name="profileFullName"
              value={formData.profile?.fullName || ""}
              onChange={handleChange}
              className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-300"
            />
          </div>

          {/* Email */}
          <div className="flex flex-col">
            <label className="font-medium mb-1">Email</label>
            <input
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-300"
            />
          </div>

          {/* Phone */}
          <div className="flex flex-col">
            <label className="font-medium mb-1">Phone</label>
            <input
              name="phone"
              value={formData.profile?.phone || ""}
              onChange={handleChange}
              className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-300"
            />
          </div>

          {/* Address */}
          <div className="flex flex-col">
            <label className="font-medium mb-1">Address</label>
            <input
              name="address"
              value={formData.profile?.address || ""}
              onChange={handleChange}
              className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-300"
            />
          </div>

          {/* Category */}
          <div className="flex flex-col">
            <label className="font-medium mb-1">Category</label>
            <select
              name="categoryId"
              value={formData.categoryId || ""}
              onChange={handleChange}
              className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-300"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Subcategory */}
          {subCats.length > 0 && (
            <div className="flex flex-col">
              <label className="font-medium mb-1">Subcategory</label>
              <select
                name="subCategoryId"
                value={formData.subCategoryId || ""}
                onChange={handleChange}
                className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-300"
              >
                {subCats.map((sc) => (
                  <option key={sc.id} value={sc.id}>
                    {sc.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-4 mt-4">
          <button
            onClick={() => navigate("/users")}
            className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:brightness-105 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:brightness-105 transition"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
