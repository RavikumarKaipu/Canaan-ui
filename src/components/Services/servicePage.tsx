import React, { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { API } from "../../api";
import { useNavigate } from "react-router-dom";
import { User } from "../types/User";

type Category = { id: number; name: string };
type SubCategory = { id: number; name: string };
type Service = {
  id: number;
  name: string;
  price: number;
  description: string;
  duration: number;
  images?: { url: string }[];
  category: Category;
  subCategory: SubCategory;
};

interface ServicePageProps{
  userId?: string | number;
  userData?: User | null;
}

const ServicesPage: React.FC<ServicePageProps> = ({userData}) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState<number | null>(null);
  const [cart, setCart] = useState<number[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const navigate = useNavigate();
  const userId = 1; // 🔹 Replace with logged-in user id

  useEffect(() => {
    axios.get(API.getServiceCategories()).then((res) => setCategories(res.data.data));
    axios.get(API.getCart(userId)).then((res) => setCart(res.data?.items?.map((i: any) => i.serviceId) || []));
    axios.get(API.getWishlist(userId)).then((res) => setWishlist(res.data?.items?.map((i: any) => i.serviceId) || []));
  }, []);

  const handleSelectCategory = async (categoryId: number) => {
    setSelectedCategory(categoryId);
    setSelectedSubCategory(null);
    setServices([]);
    const res = await axios.get(API.getServiceSubCategories(categoryId));
    setSubCategories(res.data);
  };

  const handleSelectSubCategory = async (subCategoryId: number) => {
    setSelectedSubCategory(subCategoryId);
    const res = await axios.get(API.getServiceBySubcategory());
    setServices(res.data);
  };

  const handleCartClick = async (service: Service) => {
    if (!userData) {
    // Not logged in → save redirect
    localStorage.setItem("redirectAfterLogin", "/cart");
    localStorage.setItem("pendingCartItem", JSON.stringify(service));
    navigate("/login");
    return;
  }

  if (cart.includes(service.id)) {
    navigate("/cart");
  } else {
    await axios.post(API.addToCart(), {
      userId: userData.id,
      serviceId: service.id,
      quantity: 1,
    });
    setCart((prev) => [...prev, service.id]);
    navigate("/cart");
  }
  };

  const handleWishlistClick = async (service: Service) => {
    if (wishlist.includes(service.id)) {
      await axios.delete(API.removeFromWishlist(), { data: { userId, serviceId: service.id } });
      setWishlist((prev) => prev.filter((w) => w !== service.id));
    } else {
      await axios.post(API.addToWishlist(), { userId, serviceId: service.id });
      setWishlist((prev) => [...prev, service.id]);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="container mx-auto flex flex-col md:flex-row gap-6 px-4">
        {/* Sidebar */}
        <div className="w-full md:w-1/4 bg-white rounded-2xl shadow p-6 space-y-6">
          <h2 className="text-lg font-semibold">Categories</h2>
          <ul className="space-y-2">
            {categories.map((cat) => (
              <li
                key={cat.id}
                className={`p-2 rounded-lg cursor-pointer ${
                  selectedCategory === cat.id ? "bg-blue-100 text-blue-600 font-semibold" : "hover:bg-gray-100"
                }`}
                onClick={() => handleSelectCategory(cat.id)}
              >
                {cat.name}
              </li>
            ))}
          </ul>

          {subCategories.length > 0 && (
            <>
              <h3 className="text-md font-semibold mt-4">Subcategories</h3>
              <ul className="space-y-2">
                {subCategories.map((sub) => (
                  <li
                    key={sub.id}
                    className={`p-2 rounded-lg cursor-pointer ${
                      selectedSubCategory === sub.id ? "bg-blue-600 text-white font-semibold" : "hover:bg-gray-100"
                    }`}
                    onClick={() => handleSelectSubCategory(sub.id)}
                  >
                    {sub.name}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* Services Grid */}
        <div className="w-full md:w-3/4 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => (
            <motion.div
              key={service.id}
              whileHover={{ scale: 1.03 }}
              className="bg-white rounded-2xl shadow-lg overflow-hidden cursor-pointer transition-transform duration-200"
              onClick={() => navigate(`/services/${service.id}`)}
            >
              <div className="relative">
                <img
                  src={service.images?.[0]?.url || "/placeholder.png"}
                  alt={service.name}
                  className="w-full h-56 object-cover"
                />
                <div className="absolute top-2 right-2 bg-white rounded-full p-1 shadow">
                  <span className="text-sm font-semibold text-gray-600">₹{service.price}</span>
                </div>
              </div>
              <div className="p-4 space-y-2">
                <h3 className="font-semibold text-lg line-clamp-1">{service.name}</h3>
                <p className="text-gray-500 text-sm line-clamp-2">{service.description}</p>
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCartClick(service);
                    }}
                    className={`px-3 py-1 rounded-lg text-white text-xs ${
                      cart.includes(service.id) ? "bg-green-600" : "bg-blue-600"
                    }`}
                  >
                    {cart.includes(service.id) ? "Go to Cart" : "Add to Cart"}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleWishlistClick(service);
                    }}
                    className={`px-3 py-1 rounded-lg text-white text-xs ${
                      wishlist.includes(service.id) ? "bg-pink-600" : "bg-gray-400"
                    }`}
                  >
                    {wishlist.includes(service.id) ? "In Wishlist" : "Wishlist"}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ServicesPage;
