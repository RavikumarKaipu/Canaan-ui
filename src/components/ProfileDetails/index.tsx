import React, { useState, useEffect, ChangeEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Edit, Save } from "lucide-react";
import { API } from "../../api";
import axios from "axios";
import { useParams } from "react-router-dom";

// Interfaces
interface Pet {
  id?: number | string;
  name?: string;
  breed?: string;
  birthday?: string;
  color?: string;
  favFood?: string;
  favActivity?: string;
  gender?: string;
  spayed?: string;
  weight?: string;
  photo?: string;
}

interface User {
  id?: string | number;
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
  pet?: Pet;
}

type Section = "profile" | "orders" | "addresses" | "wishlist" | "password";

interface ProfileDetailsProps {
  userId?: string | number;
}

const ProfileDetails: React.FC<ProfileDetailsProps> = ({ userId }) => {
  const [activeSection, setActiveSection] = useState<Section>("profile");
  const [editingSection, setEditingSection] = useState<"user" | "pet" | null>(
    null
  );
  const [user, setUser] = useState<User | null>(null);
  const [userForm, setUserForm] = useState<Partial<User>>({});
  const [petForm, setPetForm] = useState<Partial<Pet>>({});
  const [loading, setLoading] = useState(true);
  const [showImageModal, setShowImageModal] = useState(false);

  const params = useParams();
  const finalUserId = userId || params.id;
  const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

  // Pet photo logic
  const getPetPhoto = () => {
    if (petForm.photo) {
      return petForm.photo.startsWith("http")
        ? petForm.photo
        : `${BASE_URL}/uploads/${petForm.photo}`;
    } else if (user?.pet?.photo) {
      return user.pet.photo.startsWith("http")
        ? user.pet.photo
        : `${BASE_URL}/uploads/${user.pet.photo}`;
    }
    return "/assets/default-pet.png";
  };

  // Fetch user data
  useEffect(() => {
    const fetchUser = async () => {
      if (!finalUserId) return;
      try {
        setLoading(true);
        const res = await axios.get(API.getProfile(finalUserId));
        const data = res.data;
        const userData: User = {
          id: data.user?.id,
          fullName: data.user.profile?.fullName || "",
          email: data.user?.email || "",
          phone: data.user.profile?.phone || "",
          address: data.user.profile?.address || "",
          pet: data.user.pets?.[0] || {},
        };
        setUser(userData);
        setUserForm({
          fullName: userData.fullName,
          email: userData.email,
          phone: userData.phone,
          address: userData.address,
        });
        setPetForm(userData.pet || {});
      } catch (err) {
        console.error("Error fetching user:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [finalUserId]);

  // Helpers
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setPetForm({ ...petForm, photo: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (section: "user" | "pet") => {
    const dataToUpdate = section === "user" ? userForm : petForm;
    try {
      const res = await axios.put(API.updateProfile(), {
        email: user?.email,
        section,
        data: dataToUpdate,
        petId: section === "pet" ? user?.pet?.id : undefined,
      });
      if (res.status !== 200) throw new Error("Update failed");
      if (section === "user") setUser({ ...user, ...userForm });
      else setUser({ ...user, pet: { ...user?.pet, ...petForm } });
      setEditingSection(null);
      alert("Updated successfully!");
    } catch (err) {
      console.error("Error updating profile:", err);
      alert("Failed to update data.");
    }
  };

  const renderFormField = (
    label: string,
    value: string | undefined,
    onChange: (val: string) => void,
    readOnly: boolean = false
  ) => (
    <div className="mb-4 flex flex-col md:flex-row items-start md:items-center">
      <span className="w-32 font-semibold text-gray-700">{label}:</span>
      <input
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        readOnly={readOnly}
        className={`mt-1 md:mt-0 md:ml-4 px-3 py-2 rounded border w-full ${
          readOnly ? "bg-gray-100 cursor-not-allowed" : "bg-white"
        } shadow-sm focus:ring-2 focus:ring-[#2874f0] focus:outline-none`}
      />
    </div>
  );

  if (loading) return <p className="text-center mt-20">Loading user data...</p>;
  if (!user) return <p className="text-center mt-20">No user data found.</p>;

  const panelVariants = {
    enter: { opacity: 0, y: 20 },
    center: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  };

  // Sidebar options
  const sidebarOptions: { label: string; value: Section }[] = [
    { label: "Profile", value: "profile" },
    { label: "My Orders", value: "orders" },
    { label: "Addresses", value: "addresses" },
    { label: "Wishlist", value: "wishlist" },
    { label: "Change Password", value: "password" },
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <aside className="hidden md:block w-64 bg-gary-100 shadow-md p-6 space-y-6">
        <h2 className="text-xl font-bold text-[#2874f0]">My Account</h2>
        <nav className="flex flex-col space-y-4 text-gray-700">
          {sidebarOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setActiveSection(opt.value)}
              className={`text-left ${
                activeSection === opt.value
                  ? "text-[#2874f0] font-semibold"
                  : "hover:text-[#2874f0]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 space-y-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            variants={panelVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.4 }}
            className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-300"
          >
            {/* Section Switch */}
            {activeSection === "profile" && (
              <>
                {/* User Section */}
                <div className="mb-8">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-[#2874f0]">
                      User Information
                    </h2>
                    {editingSection === "user" ? (
                      <button
                        onClick={() => handleSave("user")}
                        className="text-[#2874f0] hover:text-blue-700"
                      >
                        <Save size={22} />
                      </button>
                    ) : (
                      <button
                        onClick={() => setEditingSection("user")}
                        className="text-[#2874f0] hover:text-blue-700"
                      >
                        <Edit size={22} />
                      </button>
                    )}
                  </div>

                  {editingSection === "user" ? (
                    <>
                      {renderFormField(
                        "User ID",
                        String(user.id),
                        () => {},
                        true
                      )}
                      {renderFormField("Name", userForm.fullName, (val) =>
                        setUserForm({ ...userForm, fullName: val })
                      )}
                      {renderFormField("Email", userForm.email, (val) =>
                        setUserForm({ ...userForm, email: val })
                      )}
                      {renderFormField("Phone", userForm.phone, (val) =>
                        setUserForm({ ...userForm, phone: val })
                      )}
                      {renderFormField("Address", userForm.address, (val) =>
                        setUserForm({ ...userForm, address: val })
                      )}
                    </>
                  ) : (
                    <div className="space-y-2 text-gray-800">
                      <p>
                        <strong>User ID:</strong> {user.id}
                      </p>
                      <p>
                        <strong>Name:</strong> {user.fullName}
                      </p>
                      <p>
                        <strong>Email:</strong> {user.email}
                      </p>
                      <p>
                        <strong>Phone:</strong> {user.phone}
                      </p>
                      <p>
                        <strong>Address:</strong> {user.address}
                      </p>
                    </div>
                  )}
                </div>

                {/* Pet Section */}
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-[#2874f0]">
                      Pet Information
                    </h2>
                    {editingSection === "pet" ? (
                      <button
                        onClick={() => handleSave("pet")}
                        className="text-[#2874f0] hover:text-blue-700"
                      >
                        <Save size={22} />
                      </button>
                    ) : (
                      <button
                        onClick={() => setEditingSection("pet")}
                        className="text-[#2874f0] hover:text-blue-700"
                      >
                        <Edit size={22} />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col items-center">
                    <motion.img
                      src={getPetPhoto()}
                      alt="Pet"
                      className="w-48 h-48 object-cover rounded-lg shadow-md mb-6 cursor-pointer"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.5 }}
                      onClick={() => setShowImageModal(true)}
                    />
                    {editingSection === "pet" && (
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="mb-6"
                      />
                    )}

                    {showImageModal && (
                      <div
                        className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50"
                        onClick={() => setShowImageModal(false)}
                      >
                        <img
                          src={getPetPhoto()}
                          alt="Full Pet"
                          className="max-h-[90vh] max-w-[90vw] rounded-xl"
                        />
                      </div>
                    )}

                    {editingSection === "pet" ? (
                      <div className="w-full space-y-3">
                        {Object.entries(petForm).map(([key, value]) =>
                          key !== "id" && key !== "userId" && key !== "photo" ? (
                            <div
                              key={key}
                              className="flex flex-col md:flex-row items-start md:items-center"
                            >
                              <span className="w-32 font-semibold text-gray-700">
                                {key.charAt(0).toUpperCase() + key.slice(1)}:
                              </span>
                              <input
                                value={
                                  key === "birthday"
                                    ? formatDate(String(value))
                                    : value || ""
                                }
                                onChange={(e) =>
                                  setPetForm({
                                    ...petForm,
                                    [key]: e.target.value,
                                  })
                                }
                                className="mt-1 md:mt-0 md:ml-4 px-3 py-2 rounded border w-full bg-white shadow-sm focus:ring-2 focus:ring-[#2874f0] focus:outline-none"
                              />
                            </div>
                          ) : null
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2 text-gray-800 w-full">
                        {user.pet &&
  Object.entries(user.pet).map(([key, value]) => {
    if (key === "id" || key === "photo" || key === "userId") return null;

    // If value is object, show JSON string or skip
    const displayValue =
      typeof value === "object" && value !== null
        ? JSON.stringify(value)
        : key === "birthday"
        ? formatDate(value as string)
        : value || "N/A";

    return (
      <p key={key}>
        <strong>{key.charAt(0).toUpperCase() + key.slice(1)}:</strong>{" "}
        {displayValue}
      </p>
    );
  })}

                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {activeSection === "orders" && (
              <div>
                <h2 className="text-xl font-bold text-[#2874f0] mb-4">
                  My Orders
                </h2>
                <p className="text-gray-600">No orders found.</p>
              </div>
            )}

            {activeSection === "addresses" && (
              <div>
                <h2 className="text-xl font-bold text-[#2874f0] mb-4">
                  Saved Addresses
                </h2>
                <p className="text-gray-600">No addresses saved yet.</p>
              </div>
            )}

            {activeSection === "wishlist" && (
              <div>
                <h2 className="text-xl font-bold text-[#2874f0] mb-4">
                  Wishlist
                </h2>
                <p className="text-gray-600">Your wishlist is empty.</p>
              </div>
            )}

            {activeSection === "password" && (
              <div>
                <h2 className="text-xl font-bold text-[#2874f0] mb-4">
                  Change Password
                </h2>
                <form className="space-y-4">
                  <input
                    type="password"
                    placeholder="Current Password"
                    className="w-full border rounded px-3 py-2"
                  />
                  <input
                    type="password"
                    placeholder="New Password"
                    className="w-full border rounded px-3 py-2"
                  />
                  <input
                    type="password"
                    placeholder="Confirm New Password"
                    className="w-full border rounded px-3 py-2"
                  />
                  <button className="bg-[#2874f0] text-white px-4 py-2 rounded hover:bg-blue-700">
                    Update Password
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

export default ProfileDetails;
