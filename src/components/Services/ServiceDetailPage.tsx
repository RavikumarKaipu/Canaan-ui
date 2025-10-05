import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { API } from "../../api";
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
  attributes: { includes?: string[]; serviceType?: string };
};

interface ServiceDetailPageProps {
  userId?: string | number;
  userData: User | null;  
}


const ServiceDetailPage: React.FC<ServiceDetailPageProps> = ({ userId, userData }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [service, setService] = useState<Service | null>(null);
  const [cart, setCart] = useState<number[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [selectedImage, setSelectedImage] = useState<number>(0);
  const [relatedServices, setRelatedServices] = useState<Service[]>([]);


  useEffect(() => {
    const fetchService = async () => {
      try {
        const res = await axios.get<Service>(API.getServiceById(id!));
        setService(res.data);
        fetchRelatedServices(res.data.category.id, res.data.id);
      } catch (err) {
        console.error(err);
      }
    };

    const fetchRelatedServices = async (categoryId: number, serviceId: number) => {
      try {
        const res = await axios.get<Service[]>(API.getServices());
        setRelatedServices(res.data.filter((s) => s.id !== serviceId));
      } catch (err) {
        console.error(err);
      }
    };

    const fetchCart = async () => {
      
       if (!userId) return;
  const uid = typeof userId === "string" ? parseInt(userId) : userId;
  const res = await axios.get(API.getCart(uid));
  setCart(res.data?.items?.map((i: any) => i.productId || i.serviceId) || []);
    };

    const fetchWishlist = async () => {
        if (!userId) return;
      const res = await axios.get(API.getWishlist(userId));
      setWishlist(res.data?.items?.map((i: any) => i.productId || i.serviceId) || []);
    };

    fetchService();
    fetchCart();
    fetchWishlist();
  }, [id]);

 const handleCartClick = async (s: Service) => {
  if (!userData) {
    localStorage.setItem("redirectAfterLogin", `/services/${s.id}`);
    localStorage.setItem("pendingCartItem", JSON.stringify(s));
    navigate("/login");
    return;
  }

  if (cart.includes(s.id)) {
    navigate("/cart");
  } else {
    await axios.post(API.addToCart(), {
      userId: userData.id, 
      serviceId: s.id,
      quantity: 1,
    });
    setCart((prev) => [...prev, s.id]);
  }
};


  const handleWishlistClick = async (s: Service) => {
    if (wishlist.includes(s.id)) {
      await axios.delete(API.removeFromWishlist(), { data: { userId, serviceId: s.id } });
      setWishlist((prev) => prev.filter((w) => w !== s.id));
    } else {
      await axios.post(API.addToWishlist(), { userId, serviceId: s.id });
      setWishlist((prev) => [...prev, s.id]);
    }
  };

  if (!service) return <p className="text-center mt-20 text-lg">Loading service details...</p>;

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="container mx-auto flex flex-col lg:flex-row gap-8 px-4">
        {/* Images & Carousel */}
        <div className="w-full lg:w-1/2">
          <div className="relative rounded-xl overflow-hidden shadow-lg">
            <img
              src={service.images?.[selectedImage]?.url || "/placeholder.png"}
              alt={service.name}
              className="w-full h-96 object-cover"
            />
            {service.images?.length! > 1 && (
              <>
                <button
                  onClick={() => setSelectedImage((prev) => (prev === 0 ? service.images!.length - 1 : prev - 1))}
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-white p-2 rounded-full shadow hover:bg-gray-100"
                >
                  ◀
                </button>
                <button
                  onClick={() => setSelectedImage((prev) => (prev === service.images!.length - 1 ? 0 : prev + 1))}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-white p-2 rounded-full shadow hover:bg-gray-100"
                >
                  ▶
                </button>
              </>
            )}
          </div>
          <div className="flex gap-2 mt-4 overflow-x-auto">
            {service.images?.map((img, i) => (
              <img
                key={i}
                src={img.url}
                alt={`${service.name}-${i}`}
                className={`w-24 h-24 object-cover rounded-lg cursor-pointer border-2 transition-all ${
                  selectedImage === i ? "border-blue-600 scale-105" : "border-gray-200"
                }`}
                onClick={() => setSelectedImage(i)}
              />
            ))}
          </div>
        </div>

        {/* Details */}
        <div className="w-full lg:w-1/2 bg-white p-6 rounded-2xl shadow-lg flex flex-col justify-between">
          <div className="space-y-4">
            <h1 className="text-3xl font-bold">{service.name}</h1>
            <p className="text-gray-700">{service.description}</p>
            <p className="text-2xl font-bold text-blue-600">₹{service.price}</p>
          </div>

          <div className="flex gap-4 mt-6 flex-wrap sticky bottom-0 bg-white pt-4">
            <button
              onClick={() => handleCartClick(service)}
              className={`px-6 py-3 rounded-lg text-white flex-1 ${
                cart.includes(service.id) ? "bg-green-600" : "bg-blue-600"
              }`}
            >
              {cart.includes(service.id) ? "Go to Cart" : "Add to Cart"}
            </button>
            <button
              onClick={() => handleWishlistClick(service)}
              className={`px-6 py-3 rounded-lg text-white flex-1 ${
                wishlist.includes(service.id) ? "bg-pink-600" : "bg-gray-400"
              }`}
            >
              {wishlist.includes(service.id) ? "In Wishlist" : "Wishlist"}
            </button>
          </div>

          <button onClick={() => navigate(-1)} className="mt-4 px-4 py-2 border rounded-lg hover:bg-gray-100">
            ← Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetailPage;
