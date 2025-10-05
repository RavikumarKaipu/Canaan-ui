import React, { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import clsx from "clsx";
import { Link } from "react-router-dom";
import { API } from "../../../api";

// ----- Types -----
export type Category = {
  id: number;
  name: string;
  slug: string;
  subCategories: { id: number; name: string; slug: string }[];
};

export type Product = {
  id: number;
  name: string;
  price: number;
  currency: string;
  stock: number;
  brand?: string;
  image?: string;
  description?: string;
  subCategoryId: number;
  categories?: Category[];
  subCategory?: {
    id: number;
    name: string;
    slug: string;
    mainCategory: { id: number; name: string; slug: string };
  };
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

// ----- Product Card -----
const ProductCard = React.memo(
  ({
    product,
    deletingId,
    onDelete,
  }: {
    product: Product;
    deletingId: number | null;
    onDelete: (id: number) => void;
  }) => (
    <div className="border rounded-lg shadow hover:shadow-lg transition flex flex-col md:flex-row gap-4 p-4 bg-white">
      <div className="w-full md:w-32 h-32 bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="object-cover w-full h-full"
          />
        ) : (
          <span className="text-2xl font-bold text-slate-500">
            {product.name?.charAt(0).toUpperCase() || "P"}
          </span>
        )}
      </div>

      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="font-semibold text-lg truncate">{product.name}</div>
          <div className="text-sm text-slate-500 truncate">
            {product.subCategory?.mainCategory?.name || "Unknown"} •{" "}
            {product.subCategory?.name || "Unknown"}
            {product.brand ? ` • ${product.brand}` : ""}
          </div>
          {product.description && (
            <div className="text-sm text-slate-400 mt-1 line-clamp-2">
              {product.description}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-2 flex-wrap gap-2">
          <div className="text-sm font-medium text-indigo-600">
            {product.currency || "$"} {(Number(product.price) || 0).toFixed(2)}
            {" • "}Stock: {product.stock || 0}
          </div>

          <div className="flex gap-2 flex-wrap">
            <Link
              to={`/products/edit/${product.id}`}
              className="px-3 py-1 rounded-lg border border-indigo-500 text-indigo-500 hover:bg-indigo-50 transition"
            >
              Edit
            </Link>
            <button
              onClick={() => onDelete(product.id)}
              className={clsx(
                "px-3 py-1 rounded-lg border border-red-500 text-red-500 hover:bg-red-50 transition",
                deletingId === product.id ? "opacity-50 pointer-events-none" : ""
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

// ----- ProductsTab -----
export default function ProductsTab() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "price" | "stock">("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [activeMain, setActiveMain] = useState<number | null>(null);
  const [activeSub, setActiveSub] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // ----- Fetch Categories -----
  const fetchCategories = useCallback(async () => {
    try {
      const res = await axios.get(API.getProductCategories());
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

  // ----- Fetch Products -----
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(API.getProducts());
      setProducts(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  }, []);

  // ----- Delete Product -----
  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    setDeletingId(id);
    try {
      await axios.delete(API.deleteProduct(id));
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete product");
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, [fetchCategories, fetchProducts]);

  // ----- Filtered & Sorted Products -----
  const filteredProducts = useMemo(() => {
    let items = products;
    if (activeSub) items = items.filter((p) => p.subCategoryId === activeSub);

    const q = search.trim().toLowerCase();
    if (q) {
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subCategory?.name?.toLowerCase().includes(q) ||
          p.subCategory?.mainCategory?.name?.toLowerCase().includes(q) ||
          (p.brand?.toLowerCase().includes(q) ?? false)
      );
    }

    items = [...items].sort((a, b) => {
      let comp = 0;
      if (sortBy === "name") comp = (a.name || "").localeCompare(b.name || "");
      if (sortBy === "price") comp = Number(a.price || 0) - Number(b.price || 0);
      if (sortBy === "stock") comp = (a.stock || 0) - (b.stock || 0);
      return sortOrder === "asc" ? comp : -comp;
    });

    return items;
  }, [products, activeSub, search, sortBy, sortOrder]);

  return (
    <div className="space-y-4">
      {/* Search & Sort */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between p-4 bg-white rounded-lg shadow">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, category, or brand..."
          className="px-4 py-2 border rounded-lg shadow-sm w-full md:w-1/3 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
        <div className="flex gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 border rounded-lg"
          >
            <option value="name">Name</option>
            <option value="price">Price</option>
            <option value="stock">Stock</option>
          </select>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as "asc" | "desc")}
            className="px-3 py-2 border rounded-lg"
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
          <button
            onClick={fetchProducts}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition"
          >
            Refresh
          </button>
          <Link to="/products/upload">
            <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:brightness-105 transition">
              Add Product
            </button>
          </Link>
        </div>
      </div>

      {/* Main Categories */}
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

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          : filteredProducts.length === 0
          ? <div className="text-center col-span-full text-slate-500 py-10">No products found</div>
          : filteredProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                deletingId={deletingId}
                onDelete={handleDelete}
              />
            ))}
      </div>
    </div>
  );
}
