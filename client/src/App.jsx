import React, { useEffect, useState, Suspense, lazy } from "react";
import { Routes, Route, Outlet, Link, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import SkeletonLoader from "./components/SkeletonLoader";
import ErrorBoundary from "./components/ErrorBoundary";
import ProtectedRoute from "./components/ProtectedRoutes";

// Small, first-screen pages: loaded normally (no extra chunk request on first visit)
import Home from "./Pages/Home";
import Signin from "./Pages/Auth/Signin";
import Signup from "./Pages/Auth/Signup";

// Heavier or rarely visited pages: lazy loaded
const ParkingSpots = lazy(() => import("./Pages/parkings/Parking_Spots"));
const ParkingSlots = lazy(() => import("./Pages/parkings/parking_slots"));
const ParkingHistory = lazy(() => import("./Pages/parkings/parkhistoy"));
const Profile = lazy(() => import("./Pages/Profile/Profile"));
const EditProfile = lazy(() => import("./Pages/Profile/editprofile"));
const Bookings = lazy(() => import("./Pages/Bookings/Booking"));
const DoBookings = lazy(() => import("./Pages/Bookings/dobooking"));
const UploadParkingSpots = lazy(
  () => import("./Pages/Parking_Service/upload_parking"),
);
const UploadParkingLocations = lazy(
  () => import("./Pages/Parking_Service/uploadparkinglocations"),
);
const ShowParkings = lazy(() => import("./Pages/Parking_Service/showparkings"));
const SearchParkings = lazy(
  () => import("./Pages/Parking_Service/showparkingsbylocation"),
);
const Shownearbyparkings = lazy(
  () => import("./Pages/Parking_Service/shownearbyparkings"),
);
const Verify = lazy(() => import("./Pages/Parking_Service/verify"));
const Admin = lazy(() => import("./Pages/Admin/Admin"));
const SystemArchitecture = lazy(
  () => import("./Pages/Architecture/SystemArchitecture"),
);
const PaymentsPage = lazy(() => import("./Pages/Paments/Payments"));

const NotFound = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-gray-800 dark:text-gray-100">
    <h1 className="text-4xl font-bold">404</h1>
    <p>This page doesn&apos;t exist.</p>
    <Link to="/" className="text-blue-600 dark:text-blue-400 underline">
      Go to home
    </Link>
  </div>
);

function MainLayout() {
  const { pathname } = useLocation();

  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />

      <main>
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<SkeletonLoader />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>

      <Footer />
    </>
  );
}

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/signin" element={<Signin />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/parking-spots" element={<ParkingSpots />} />
        <Route path="/parking-slots" element={<ParkingSlots />} />
        <Route path="/park-history" element={<ParkingHistory />} />
        <Route path="/show-parkings" element={<ShowParkings />} />
        <Route path="/arch" element={<SystemArchitecture />} />
        <Route path="/searchParking" element={<SearchParkings />} />

        {/* Protected Routes - Any Authenticated User */}
        <Route
          path="/verify"
          element={
            <ProtectedRoute allowedRoles={["admin", "parking_owner"]}>
              <Verify />
            </ProtectedRoute>
          }
        />
        <Route
          path="/show-parkings-nearby"
          element={
            <ProtectedRoute allowedRoles={["admin", "user", "parking_owner"]}>
              <Shownearbyparkings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRoles={["admin", "user", "parking_owner"]}>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/edit-profile"
          element={
            <ProtectedRoute allowedRoles={["admin", "user", "parking_owner"]}>
              <EditProfile />
            </ProtectedRoute>
          }
        />

        {/* Protected Routes - User Only */}
        <Route
          path="/booking"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <Bookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/do-booking"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <DoBookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mybookings"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <Bookings />
            </ProtectedRoute>
          }
        />

        {/* Protected Routes - Parking Owner and Admin */}
        <Route
          path="/upload-parking-location"
          element={
            <ProtectedRoute allowedRoles={["parking_owner", "admin"]}>
              <UploadParkingLocations />
            </ProtectedRoute>
          }
        />
        <Route
          path="/upload-parking-slots"
          element={
            <ProtectedRoute allowedRoles={["parking_owner", "admin"]}>
              <UploadParkingSpots />
            </ProtectedRoute>
          }
        />
        <Route
          path="/payments"
          element={
            <ProtectedRoute allowedRoles={["parking_owner", "admin"]}>
              <PaymentsPage />
            </ProtectedRoute>
          }
        />

        {/* Protected Routes - Admin Only */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Admin />
            </ProtectedRoute>
          }
        />

        {/* Anything else */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
