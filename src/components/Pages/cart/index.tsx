// src/pages/cart/CartPage.tsx
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { API } from "../../../api";
import {
  PlusIcon,
  MinusIcon,
  TrashIcon,
  ShoppingCartIcon,
  CalendarIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import axios from "axios";
import { User } from "../../types/User";

interface CartItem {
  id: number;
  quantity: number;
  product?: {
    id: number;
    name: string;
    description: string;
    price: number;
    images?: { url: string }[];
    attributes?: string[];
  };
  service?: {
    id: number;
    name: string;
    description: string;
    price: number;
    images?: { url: string }[];
    attributes?: string[];
  };
  date?: Date | null;
  timeSlot?: string;
}

interface CartPageProps{
  userId?: string | number;
  userData?:User | null;
}



const timeSlots = ["Morning (8AM-12PM)", "Afternoon (12PM-4PM)", "Evening (4PM-8PM)"];

const CartPage: React.FC<CartPageProps> = ({ userId, userData }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const navigate = useNavigate();


  // -----------------------------
  // Fetch Cart
  // -----------------------------
  const fetchCart = async () => {
    if (!userId) return;
     const uid = typeof userId === "string" ? parseInt(userId) : userId;
    try {
      const res = await axios.get(API.getCart(uid));
      const items: CartItem[] = res.data.items.map((item: any) => ({
        id: item.id,
        quantity: item.quantity,
        date: item.date ? new Date(item.date) : null,
        timeSlot: item.timeSlot || "",
        product: item.product
          ? {
              id: item.product.id,
              name: item.product.name,
              description: item.product.description,
              price: item.product.price,
              images: item.product.images,
              attributes: item.product.attributes,
            }
          : undefined,
        service: item.service
          ? {
              id: item.service.id,
              name: item.service.name,
              description: item.service.description,
              price: item.service.price,
              images: item.service.images,
              attributes: item.service.attributes,
            }
          : undefined,
      }));
      setCartItems(items);
      const totalCount = items.reduce((acc, item) => acc + item.quantity, 0);
      localStorage.setItem("cartCount", totalCount.toString());
    } catch (err) {
      console.error("Failed to fetch cart", err);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // -----------------------------
  // Cart Operations
  // -----------------------------
  const updateCartItem = async (itemId: number, updates: Partial<CartItem>) => {
    try {
      await axios.put(`${API.updateCartItem()}/${itemId}`, updates);
      fetchCart();
    } catch (err) {
      console.error("Failed to update cart item", err);
    }
  };

  const removeItem = async (itemId: number) => {
    try {
      await axios.delete(API.removeFromCart(itemId), { data: { userId } });
      fetchCart();
    } catch (err) {
      console.error("Failed to remove cart item", err);
    }
  };

  const increaseQty = (itemId: number) => {
    const currentQty = cartItems.find((i) => i.id === itemId)?.quantity || 1;
    updateCartItem(itemId, { quantity: currentQty + 1 });
  };

  const decreaseQty = (itemId: number) => {
    const currentQty = cartItems.find((i) => i.id === itemId)?.quantity || 1;
    if (currentQty > 1) updateCartItem(itemId, { quantity: currentQty - 1 });
  };

  const handleDateChange = (itemId: number, date: Date | null) =>
    updateCartItem(itemId, { date });

  const handleTimeChange = (itemId: number, timeSlot: string) =>
    updateCartItem(itemId, { timeSlot });

  // -----------------------------
  // Price Calculation
  // -----------------------------
  const subtotal = cartItems.reduce(
    (acc, item) => acc + ((item.product?.price || item.service?.price || 0) * item.quantity),
    0
  );
  const tax = subtotal * 0.05;
  const discount = subtotal > 1000 ? subtotal * 0.1 : 0;
  const total = subtotal + tax - discount;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="flex items-center justify-center py-8 border-b bg-white shadow-sm sticky top-0 z-10">
        <ShoppingCartIcon className="w-8 h-8 text-blue-600" />
        <h1 className="ml-3 text-2xl md:text-3xl font-extrabold text-gray-900">
          Your Cart
        </h1>
      </div>

      {/* Empty Cart */}
      {cartItems.length === 0 ? (
        <div className="text-center py-20 flex flex-col items-center gap-6">
          <motion.img
            src="/assets/empty.png"
            alt="Empty Cart"
            className="w-56 h-56 object-contain opacity-70"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5 }}
          />
          <p className="text-lg font-medium text-gray-600">Your cart is empty</p>
          <Link
            to="/services"
            className="px-6 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 shadow-md transition"
          >
            Browse Services
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 px-4 md:px-10 py-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-6">
            <AnimatePresence>
              {cartItems.map((item) => {
                const data = item.product || item.service!;
                const image = data.images?.[0]?.url || "/assets/default-cart.png";
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ type: "spring", stiffness: 100, damping: 20 }}
                    className="bg-white rounded-2xl shadow-md flex flex-col sm:flex-row p-5 gap-6"
                  >
                    {/* Image */}
                    <div className="w-full sm:w-40 flex-shrink-0">
                      <img
                        src={image}
                        alt={data.name}
                        className="w-full h-40 object-cover rounded-xl border"
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h2 className="text-lg md:text-xl font-semibold text-gray-900">
                          {data.name}
                        </h2>
                        <p className="text-gray-600 text-sm mt-1 line-clamp-2">
                          {data.description}
                        </p>

                        {/* Attributes */}
                        {data.attributes && data.attributes.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-2">
                            {data.attributes.map((attr, idx) => (
                              <span
                                key={idx}
                                className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium"
                              >
                                {attr}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Booking */}
                        <div className="flex flex-col sm:flex-row gap-3 mt-4 items-center">
                          <div className="flex items-center gap-2 w-full">
                            <CalendarIcon className="w-4 h-4 text-gray-500" />
                            <DatePicker
                              selected={item.date}
                              onChange={(date) => handleDateChange(item.id, date)}
                              minDate={new Date()}
                              placeholderText="Select Date"
                              className="border rounded-lg px-4 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div className="flex items-center gap-2 w-full">
                            <ClockIcon className="w-4 h-4 text-gray-500" />
                            <select
                              value={item.timeSlot}
                              onChange={(e) => handleTimeChange(item.id, e.target.value)}
                              className="border rounded-lg px-4 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="">Select Time Slot</option>
                              {timeSlots.map((slot, idx) => (
                                <option key={idx} value={slot}>
                                  {slot}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Quantity & Remove */}
                      <div className="flex justify-between items-center mt-4">
                        <div className="flex items-center bg-gray-100 px-3 py-1 rounded-full shadow-inner">
                          <button
                            onClick={() => decreaseQty(item.id)}
                            className="p-1 hover:bg-gray-200 rounded-full transition"
                          >
                            <MinusIcon className="w-4 h-4 text-gray-700" />
                          </button>
                          <span className="px-3 font-semibold text-gray-800">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => increaseQty(item.id)}
                            className="p-1 hover:bg-gray-200 rounded-full transition"
                          >
                            <PlusIcon className="w-4 h-4 text-gray-700" />
                          </button>
                        </div>
                        <span className="text-lg font-bold text-blue-600">
                          ${(data.price * item.quantity).toFixed(2)}
                        </span>
                        <motion.button
                          onClick={() => removeItem(item.id)}
                          className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <TrashIcon className="w-5 h-5" />
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Order Summary */}
          <motion.div
            className="bg-white rounded-2xl shadow-lg p-6 h-max sticky top-6"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Summary</h2>

            <div className="space-y-3 text-gray-700 mb-6">
              {cartItems.map((item) => {
                const data = item.product || item.service!;
                return (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span>
                      {data.name} × {item.quantity}
                    </span>
                    <span>${(data.price * item.quantity).toFixed(2)}</span>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between text-gray-700 mb-2">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-700 mb-2">
              <span>Tax (5%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-700 mb-2 font-semibold">
                <span>Discount</span>
                <span>- ${discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-blue-600 text-lg mb-6">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>

            <button
              onClick={() => navigate("/checkout")}
              disabled={cartItems.some((item) => !item.date || !item.timeSlot)}
              className={`w-full py-3 rounded-lg font-semibold shadow-lg text-white ${
                cartItems.some((item) => !item.date || !item.timeSlot)
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700 transition transform hover:-translate-y-0.5"
              }`}
            >
              {cartItems.some((item) => !item.date || !item.timeSlot)
                ? "Select Date & Time"
                : "Proceed to Checkout"}
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
