import React, { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import clsx from "clsx";
import { useNavigate } from "react-router-dom";
import { API } from "../../../api";

// ----- Types -----
export type UserCategory = {
  id: number;
  name: string;
  slug: string;
  subCategories: { id: number; name: string; slug: string }[];
};

export type Profile = {
  fullName: string;
  phone?: string;
  address?: string;
};

export type User = {
  id: number;
  username: string;
  email: string;
  role: string;
  createdAt: string;
  updatedAt: string;
  profile?: Profile;
  categoryId: number;
  subCategoryId?: number;
};

// ----- Skeleton -----
const SkeletonCard = () => (
  <div className="animate-pulse border rounded-lg p-4 flex flex-col gap-2 bg-white shadow">
    <div className="h-12 w-12 rounded-full bg-slate-200" />
    <div className="h-4 bg-slate-200 rounded w-3/4" />
    <div className="h-3 bg-slate-200 rounded w-1/2" />
    <div className="h-6 bg-slate-200 rounded w-1/4" />
  </div>
);

// ----- User Card -----
const UserCard = React.memo(
  ({
    user,
    deletingId,
    onDelete,
    onEdit,
  }: {
    user: User;
    deletingId: number | null;
    onDelete: (id: number) => void;
    onEdit: (id: number) => void;
  }) => {
    return (
      <div className="border rounded-lg shadow hover:shadow-lg transition flex flex-col md:flex-row gap-4 p-4 bg-white">
        <div className="w-12 h-12 flex-shrink-0 rounded-full bg-indigo-400 flex items-center justify-center text-white font-bold">
          {user.username.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <div className="font-semibold text-lg truncate">
              {user.profile?.fullName || user.username}
            </div>
            <div className="text-sm text-slate-500 truncate">{user.email}</div>
            <div className="text-xs text-slate-400 mt-1">
              Joined: {new Date(user.createdAt).toLocaleDateString()}
            </div>
          </div>
          <div className="flex items-center justify-between mt-2 flex-wrap gap-2">
            <div className="text-sm font-medium text-indigo-600">
              {user.role}
            </div>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => onEdit(user.id)}
                className="px-3 py-1 rounded-lg border border-blue-500 text-blue-500 hover:bg-blue-50 transition"
              >
                Edit
              </button>
              <button
                onClick={() => onDelete(user.id)}
                className={clsx(
                  "px-3 py-1 rounded-lg border border-red-500 text-red-500 hover:bg-red-50 transition",
                  deletingId === user.id ? "opacity-50 pointer-events-none" : ""
                )}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

// ----- UsersTab -----
export default function UsersTab() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [categories, setCategories] = useState<UserCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [activeMain, setActiveMain] = useState<number | null>(null);
  const [activeSub, setActiveSub] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Fetch categories
  const fetchCategories = useCallback(async () => {
    try {
      const res = await axios.get(API.getUserCategories());
      console.log(res.data)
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

  // Fetch users
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(API.getUsers());
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete user
  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    setDeletingId(id);
    try {
      await axios.delete(API.deleteUser(id));
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete user");
    } finally {
      setDeletingId(null);
    }
  };

  // Navigate to edit page
  const handleEdit = (id: number) => {
    navigate(`/users/edit/${id}`);
  };

  useEffect(() => {
    fetchCategories();
    fetchUsers();
  }, [fetchCategories, fetchUsers]);

  // Filter + search + sort
  const filteredUsers = useMemo(() => {
    let items = users;

    // filter by category/subcategory
    if (activeMain) items = items.filter((u) => u.categoryId === activeMain);
    if (activeSub) items = items.filter((u) => u.subCategoryId === activeSub);

    // search
    const q = search.trim().toLowerCase();
    if (q) {
      items = items.filter(
        (u) =>
          u.username.toLowerCase().includes(q) ||
          (u.profile?.fullName || "").toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)
      );
    }

    // sort
    items = [...items].sort((a, b) => {
      let comp = 0;
      if (sortBy === "createdAt") {
        comp =
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (sortBy === "username") {
        comp = a.username.localeCompare(b.username);
      }
      if (sortBy === "role") {
        comp = a.role.localeCompare(b.role);
      }
      return sortOrder === "asc" ? comp : -comp;
    });

    return items;
  }, [users, activeMain, activeSub, search, sortBy, sortOrder]);

  return (
    <div className="space-y-4">
      {/* Search & Sort */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between p-4 bg-white rounded-lg shadow">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email or username..."
          className="px-4 py-2 border rounded-lg shadow-sm w-full md:w-1/3 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
        <div className="flex gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 border rounded-lg"
          >
            <option value="createdAt">Newest</option>
            <option value="username">Username</option>
            <option value="role">Role</option>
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
            onClick={fetchUsers}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition"
          >
            Refresh
          </button>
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

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          : filteredUsers.length === 0
          ? (
            <div className="text-center col-span-full text-slate-500 py-10">
              No users found
            </div>
          )
          : filteredUsers.map((u) => (
              <UserCard
                key={u.id}
                user={u}
                deletingId={deletingId}
                onDelete={handleDelete}
                onEdit={handleEdit}
              />
            ))}
      </div>
    </div>
  );
}
