import React, { useEffect, useState, ChangeEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { API } from "../../../api";
import { Product } from "./ProductsTab";

type Attribute = { key: string; value: string };
type Category = { id: number; name: string; slug: string };

export default function ProductEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [images, setImages] = useState<string[]>([]);
  const [attributes, setAttributes] = useState<Attribute[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // Fetch product
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await axios.get<Product>(API.getProduct(Number(id)));
        console.log("edit",res)
        const prod = res.data;
        setProduct(prod);
        setImages(prod.image ? [prod.image] : []);
        setAttributes(
          prod.categories?.map((c: Category) => ({ key: "Category", value: c.name })) || []
        );
        setCategories(prod.categories || []);
      } catch (err) {
        console.error(err);
        alert("Failed to load product");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  // Handle file upload and convert to base64
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const updatedImages = [...images];
      updatedImages[index] = reader.result as string;
      setImages(updatedImages);
    };
    reader.readAsDataURL(file);
  };

  const addImage = () => setImages([...images, ""]);
  const removeImage = (index: number) => setImages(images.filter((_, i) => i !== index));

  const handleUpdate = async () => {
    if (!product) return;
    setSaving(true);
    try {
      const updatedProduct = {
        ...product,
        image: images[0] || "",
        categories: attributes
          .filter(a => a.key === "Category")
          .map(a => ({ id: 0, name: a.value, slug: a.value.toLowerCase() })),
      };
      await axios.put(API.updateProduct(product.id), updatedProduct);
      alert("✅ Product updated successfully!");
      navigate("/products");
    } catch (err) {
      console.error(err);
      alert("❌ Failed to update product");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!product) return;
    if (!window.confirm("⚠️ Are you sure you want to delete this product?")) return;
    try {
      await axios.delete(API.deleteProduct(product.id));
      alert("🗑️ Product deleted successfully!");
      navigate("/products");
    } catch (err) {
      console.error(err);
      alert("❌ Failed to delete product");
    }
  };

  if (loading) return <div className="p-6 text-center">Loading...</div>;
  if (!product) return <div className="p-6 text-red-600 text-center">Product not found</div>;

  return (
    <div className="max-w-7xl mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
      {/* -------------------- Live Preview -------------------- */}
      <div className="col-span-1 flex flex-col items-center bg-gray-50 p-4 rounded-lg shadow space-y-4">
        <div className="w-full h-64 bg-gray-100 rounded shadow overflow-hidden flex items-center justify-center">
          {images[0] ? (
            <img src={images[0]} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-3xl font-bold text-gray-400">{product.name.charAt(0)}</span>
          )}
        </div>
        <h2 className="text-xl font-semibold">{product.name}</h2>
        <p className="text-gray-600">{product.brand || "N/A"}</p>
        <p className="text-lg font-bold text-green-600">{product.currency} {product.price}</p>
        <p className="text-sm text-gray-500">Stock: {product.stock}</p>
        <p className="text-gray-700 text-sm">{product.description || "No description"}</p>
        <div className="flex flex-wrap gap-2">
          {attributes.map((attr, i) => (
            <span key={i} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
              {attr.key}: {attr.value}
            </span>
          ))}
        </div>
      </div>

      {/* -------------------- Editable Form -------------------- */}
      <div className="col-span-2 space-y-6">
        <h1 className="text-2xl font-bold border-b pb-2 mb-4">Edit Product</h1>

        {/* name */}
        <div className="flex flex-col">
          <label className="font-medium mb-1">Product name</label>
          <input
            className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-300"
            value={product.name}
            onChange={(e) => setProduct({ ...product, name: e.target.value })}
            placeholder="Enter product title"
          />
        </div>

        {/* Brand */}
        <div className="flex flex-col">
          <label className="font-medium mb-1">Brand</label>
          <input
            className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-300"
            value={product.brand || ""}
            onChange={(e) => setProduct({ ...product, brand: e.target.value })}
            placeholder="Enter brand name"
          />
        </div>

        {/* Price & Stock */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col">
            <label className="font-medium mb-1">Price</label>
            <input
              type="number"
              className="border px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-300"
              value={product.price}
              onChange={(e) => setProduct({ ...product, price: Number(e.target.value) })}
              placeholder="Enter price"
            />
          </div>
          <div className="flex flex-col">
            <label className="font-medium mb-1">Stock</label>
            <input
              type="number"
              className="border px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-300"
              value={product.stock}
              onChange={(e) => setProduct({ ...product, stock: Number(e.target.value) })}
              placeholder="Enter stock quantity"
            />
          </div>
        </div>

        {/* Description */}
        <div className="flex flex-col">
          <label className="font-medium mb-1">Description</label>
          <textarea
            className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-300"
            value={product.description || ""}
            onChange={(e) => setProduct({ ...product, description: e.target.value })}
            placeholder="Enter product description"
          />
        </div>

        {/* Dynamic Images */}
        <div className="flex flex-col">
          <label className="font-medium mb-1">Images</label>
          {images.map((img, i) => (
            <div key={i} className="flex items-center gap-2 mb-2">
              <input type="file" onChange={(e) => handleFileChange(e, i)} className="flex-1" />
              {img && <img src={img} alt={`preview-${i}`} className="w-16 h-16 object-cover rounded" />}
              <button onClick={() => removeImage(i)} className="px-3 py-1 bg-red-500 text-white rounded">Remove</button>
            </div>
          ))}
          <button onClick={addImage} className="px-4 py-2 bg-green-600 text-white rounded">Add Image</button>
        </div>

        {/* Dynamic Attributes */}
        <div className="flex flex-col">
          <label className="font-medium mb-1">Attributes</label>
          {attributes.map((attr, i) => (
            <div key={i} className="flex gap-2 mb-2">
              <input
                className="border px-3 py-2 rounded flex-1"
                value={attr.key}
                onChange={(e) => setAttributes(attributes.map((a, idx) => idx === i ? { ...a, key: e.target.value } : a))}
                placeholder="Attribute name"
              />
              <input
                className="border px-3 py-2 rounded flex-1"
                value={attr.value}
                onChange={(e) => setAttributes(attributes.map((a, idx) => idx === i ? { ...a, value: e.target.value } : a))}
                placeholder="Attribute value"
              />
              <button onClick={() => setAttributes(attributes.filter((_, idx) => idx !== i))} className="px-3 py-1 bg-red-500 text-white rounded">Remove</button>
            </div>
          ))}
          <button onClick={() => setAttributes([...attributes, { key: "", value: "" }])} className="px-4 py-2 bg-green-600 text-white rounded">Add Attribute</button>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-4 mt-4">
          <button onClick={handleDelete} className="px-6 py-2 bg-red-600 text-white rounded-lg hover:brightness-110 transition">Delete</button>
          <button onClick={handleUpdate} disabled={saving} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:brightness-110 transition">{saving ? "Saving..." : "Update"}</button>
        </div>
      </div>
    </div>
  );
}
