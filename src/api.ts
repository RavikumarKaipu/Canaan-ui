

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

export const API = {
  //types
  getTypes:()=>`${BASE_URL}/types`,


  //users
  getUsers:()=>`${BASE_URL}/api/users`,
  getUser:(id:number)=>`${BASE_URL}/api/users/${id}`,
  saveUser:(userId:string | number)=>`${BASE_URL}/api/users/${userId}`,
  deleteUser:(userId:string | number)=>`${BASE_URL}/api/users/${userId}`,
  updateUserRole: (userId: number | string) => `${BASE_URL}/api/users/${userId}/role`,
  getUserCategories:()=>`${BASE_URL}/categories/users`,

  //user roles
  getRoles:()=>`${BASE_URL}/roles`,
  getUserRole:(id:number)=>`${BASE_URL}/api/users/role/${id}`,
  updateUser:(id:number)=>`${BASE_URL}/api/users/${id}`,


  //DOG SERVICES
  getDogServices:()=>`${BASE_URL}/api/dog-services`,

  //profile
  getProfile: (id: string | number) => `${BASE_URL}/api/profile/save/${id}`,
  updateProfile: () => `${BASE_URL}/api/profile/update`,
  saveProfile: () => `${BASE_URL}/api/profile/save`,

  //products
  getProducts: () => `${BASE_URL}/products`,            // GET all products
  addProduct: () => `${BASE_URL}/products/`, 
  getProduct:(id:number)=>`${BASE_URL}/products/${id}`,           // POST new product
  updateProduct: (id: number) => `${BASE_URL}/products/${id}`, // PUT update product
  deleteProduct: (id: number) => `${BASE_URL}/products/${id}`,
  getProductsBySubcategory:(id:number)=>`${BASE_URL}/subcategories/prodcuts/${id}`,

  //product categories
  getProductCategories: () => `${BASE_URL}/categories/products`,
  addProductCategory: () => `${BASE_URL}/products/categories`,
  deleteProductCategory: (id: number) => `${BASE_URL}/products/categories/${id}`,
  updateProductCategory: (id: number) => `${BASE_URL}/products/categor  ies/${id}`,
  // ---------------------------
  // GENERAL CATEGORIES (PRODUCT / SERVICE)
  // ---------------------------
  getCategories: () => `${BASE_URL}/categories`,             // GET all categories
  addCategory: () => `${BASE_URL}/categories`,               // POST new category
  deleteCategory: (id: number) => `${BASE_URL}/categories/${id}`,
  updateCategory: (id: number) => `${BASE_URL}/categories/${id}`,

  // ---------------------------
  // SUBCATEGORIES
  // ---------------------------
  getSubCategories: () => `${BASE_URL}/subcategories`,       // GET all subcategories
  getSubCategoriesByCategory: (categoryId: number) => `${BASE_URL}/subcategories/${categoryId}`,
  addSubCategory: () => `${BASE_URL}/subcategories`,
  deleteSubCategory: (id: number) => `${BASE_URL}/subcategories/${id}`,

  // ---------------------------
  // SERVICES
  // ---------------------------
  getServices: () => `${BASE_URL}/services`,  
  getServiceById:(id:any)=>`${BASE_URL}/services/${id}`,               
  addService: () => `${BASE_URL}/services`,                  
  getService: (id: number) => `${BASE_URL}/services/${id}`,  
  updateService: (id: number) => `${BASE_URL}/services/${id}`,
  deleteService: (id: number) => `${BASE_URL}/services/${id}`,

  // ---------------------------
  // SERVICE CATEGORIES
  // ---------------------------
  getServiceCategories: () => `${BASE_URL}/categories/services`,
  addServiceCategory: () => `${BASE_URL}/services/categories`,
  deleteServiceCategory: (id: number) => `${BASE_URL}/services/categories/${id}`,
  updateServiceCategory: (id: number) => `${BASE_URL}/services/categories/${id}`,

  // ---------------------------
  // SERVICE SUBCATEGORIES
  // ---------------------------
  getServiceSubCategories: (mainCategoryId: number) =>
    `${BASE_URL}/services/subcategories/${mainCategoryId}`,
  getServiceBySubcategory:()=>`${BASE_URL}/services`,
  

  // Auth
  login: () => `${BASE_URL}/api/auth/login`,
  signup: () => `${BASE_URL}/api/auth/signup`,
  forgotUsername: () => `${BASE_URL}/api/auth/forgot-username`,


  // OTP / Forgot Password
  verifyEmail: () => `${BASE_URL}/api/otp/verify-email`,
  sendOtp: () => `${BASE_URL}/api/otp/send-otp`,
  verifyOtp: () => `${BASE_URL}/api/otp/verify-otp`,
  updatePassword: () => `${BASE_URL}/api/otp/update-password`,


   // -----------------------------
  // Cart
  // -----------------------------
  getCart: (userId: number) => `${BASE_URL}/cart/${userId}`,
  addToCart: () => `${BASE_URL}/cart/add`,
   removeFromCart: (itemId: number) => `${BASE_URL}/cart/remove/${itemId}`,
  updateCartItem: () => `${BASE_URL}/cart/update`,

  // -----------------------------
  // Wishlist
  // -----------------------------
  getWishlist: (userId: string | number) => `${BASE_URL}/wishlist/${userId}`,
  addToWishlist: () => `${BASE_URL}/wishlist/add`,
  removeFromWishlist: () => `${BASE_URL}/wishlist/remove`,

  // -----------------------------
  // Optional: Orders
  // -----------------------------
  getOrders: (userId: string | number) => `${BASE_URL}/users/${userId}/orders`,
  placeOrder: () => `${BASE_URL}/orders`,

};
