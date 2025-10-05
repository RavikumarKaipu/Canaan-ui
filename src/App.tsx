import React, { useState, useEffect } from "react";
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import Cookies from "js-cookie";
import Home from "./components/Home";
import ProfileDetails from "./components/ProfileDetails";
import PetProfileForm from "./components/Pages/Profile";
import Footer from "./components/Footer";
import Login from "./components/Pages/Login";
import Signup from "./components/Pages/Signup";
import Navbar from "./components/Navbar";
import ForgotPassword from "./components/Pages/ForgotPassword";
import { User } from "./components/types/User";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import WishlistPage from "./components/Pages/whishlist";
import CartPage from "./components/Pages/cart";
import SettingsPage from "./components/Pages/setting";
import Admin from "./components/Admin";
import AdminRoute from "./components/Admin/adminRoute";
import ForgotUsername from "./components/Pages/ForgotUsername";
import PetCatalogPage from "./components/Pages/PetCatLog";
import ProductUploadForm from "./components/Admin/productUpload";
import ProductEdit from "./components/Admin/productUpload/ProductEdit";
import ServiceEdit from "./components/Admin/servicesUpload/ServiceEdit";
import UserEditPage from "./components/Admin/users/usersEdit";
import ServicesPage from "./components/Services/servicePage";
import ServiceDetailPage from "./components/Services/ServiceDetailPage";
import axios from "axios";
import { API } from "./api";

const App: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState<User | null>(null);


  useEffect(() => {
  if (isLoggedIn && userData) {
    const pendingItem = localStorage.getItem("pendingCartItem");
    if (pendingItem) {
      const service = JSON.parse(pendingItem);
      axios.post(API.addToCart(), {
        userId: userData.id,
        serviceId: service.id,
        quantity: 1,
      }).finally(() => {
        localStorage.removeItem("pendingCartItem");
      });
    }
  }
}, [isLoggedIn, userData]);


  // Load user data from cookies/localStorage on app start
useEffect(() => {
  const token = Cookies.get("token");
  const storedUser = localStorage.getItem("user");

  if (token && storedUser) {
    try {
      const parsedUser: User = JSON.parse(storedUser);
      setIsLoggedIn(true);
      setUserData(parsedUser);

      // 🔹 (Optional) Verify token with backend
      
        // .catch(() => {
        //   // If token invalid → logout
        //   handleLogout();
        // });
    } catch {
      handleLogout();
    }
  }
}, []);


 const handleLoginSuccess = (user: User, token: string) => {
  setIsLoggedIn(true);
  setUserData(user);

  Cookies.set("token", token, { expires: 7 });
  localStorage.setItem("user", JSON.stringify(user));

  // 🔹 Auto-complete pending cart action
  const pendingItem = localStorage.getItem("pendingCartItem");
  if (pendingItem) {
    const service = JSON.parse(pendingItem);
    axios.post(API.addToCart(), {
      userId: user.id,
      serviceId: service.id,
      quantity: 1,
    }).finally(() => {
      localStorage.removeItem("pendingCartItem");
    });
  }

  // 🔹 Redirect if user was sent to login from somewhere
  const redirectPath = localStorage.getItem("redirectAfterLogin");
  if (redirectPath) {
    navigate(redirectPath, { replace: true });
    localStorage.removeItem("redirectAfterLogin");
  } else {
    navigate("/");
  }
};


 const handleLogout = () => {
  setIsLoggedIn(false);
  setUserData(null);
  Cookies.remove("token");
  localStorage.removeItem("user");
  localStorage.removeItem("pendingCartItem");
  localStorage.removeItem("redirectAfterLogin");
  navigate("/login");
};

  const hideNavFooter =
    location.pathname === "/login" ||
    location.pathname === "/signup" ||
    location.pathname === "/forgot-password"||
    location.pathname==="/forgot-username";

  const pageVariants = {
    hidden: { opacity: 0, x: "-100%" },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: "100%" },
  };

  return (
    <>  
      {!hideNavFooter && <Navbar isLoggedIn={isLoggedIn} userData={userData} onLogout={handleLogout} />}

      <div className="min-h-screen w-full">
        <Routes>
          {/* <Route path="/admin" element={<AdminRoute user={userData}><Admin /></AdminRoute>} /> */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login onLoginSuccess={handleLoginSuccess} />} />
          <Route path="/signup" element={<Signup onSignupSuccess={setUserData} />} />
          <Route path='/service' element={<ServicesPage userData={userData}/>}/>
          <Route path="/services/:id" element={<ServiceDetailPage userId={userData?.id} userData={userData}/>} />
          <Route path="/cart" element={<CartPage userId={userData?.id} userData={userData}/>} />
          <Route path="/whishlist" element={<WishlistPage />} />
          <Route path="/setting"  element={<SettingsPage userData={userData}/>} />
          <Route path="/products" element={<PetCatalogPage />} />
          <Route path="/admin" element={<Admin/>}/>
          <Route path="/products/upload" element={<ProductUploadForm />} />
          <Route
            path="/forgot-password"
            element={<ForgotPassword onBack={() => navigate("/login")} />}
          />
          <Route path="/forgot-username" element={<ForgotUsername />} />
          <Route path="/products/edit/:id" element={<ProductEdit />} />
          <Route path="/services/edit/:id" element={<ServiceEdit />} />
          <Route path="/users/edit/:id" element={<UserEditPage />} />
          

          <Route
            path="/profile/:id"
            element={
              <motion.div
                className="min-h-screen w-full bg-gary-400 flex justify-center py-10 px-4"
                initial="hidden"
                animate="visible"
                exit="exit"
                variants={pageVariants}
                transition={{ duration: 0.6, ease: "easeInOut" }}
              >
                <motion.div
                  className="w-full max-w-6xl"
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                >
                  {userData ? (
                    <ProfileDetails userId={userData.id} />
                  ) : (
                    <Navigate to="/login" />
                  )}
                </motion.div>
              </motion.div>
            }
          />
          <Route
            path="/profile-form"
            element={
              <motion.div
                style={{ backgroundColor: "var(--blue)" }}
                className="min-h-screen w-full flex justify-center py-10 px-4"
                initial="hidden"
                animate="visible"
                exit="exit"
                variants={pageVariants}
                transition={{ duration: 0.6, ease: "easeInOut" }}
              >
                <motion.div
                  className="w-full max-w-6xl"
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                >
                  {userData ? (
                    <PetProfileForm user={userData as User & { id: string | number }} />
                  ) : (
                    <Navigate to="/login" />
                  )}
                </motion.div>
              </motion.div>
            }
          />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>

      {!hideNavFooter && <Footer />}

      {/* WhatsApp Floating Button */}
      <div className="fixed bottom-5 right-5 z-50">
        <a
          href="https://wa.me/919876543210"
          target="_blank"
          rel="noopener noreferrer"
          className="w-14 h-14 bg-green-500 hover:bg-green-600 text-white rounded-full flex items-center justify-center shadow-lg transition-transform transform hover:scale-110"
        >
          <WhatsAppIcon style={{ fontSize: 28 }} />
        </a>
      </div>
    </>
  );
};

export default App;
