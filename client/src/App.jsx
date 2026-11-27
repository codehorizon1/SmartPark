
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState } from "react";


import HomePage from "./features/city-discovery/pages/HomePage";
import Navbar from "./features/city-discovery/components/Navbar";
import { ParkingDiscovery } from "./features/parking-facilities";
import LoginPage from "./features/auth/pages/LoginPage";
import MyBookingsPage from "./features/bookings/pages/MyBookingsPage";
import WalletPage from "./wallet/pages/WalletPage";

import authService from "./services/authService";

function ProtectedRoute({ children }) {
  return authService.isLoggedIn()
    ? children
    : <Navigate to="/login" replace />;
}

function BookingPage() {
  const [city, setCity] = useState("Chennai");

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-[#101827]">
      <Navbar city={city} onCityChange={setCity} />

      <main>
        <ParkingDiscovery city={city} />
      </main>

      <footer className="border-t border-gray-200 bg-white px-6 py-6 text-center text-sm text-gray-500">
        © 2026 SmartPark. Designed for smarter mobility.
      </footer>
    </div>
  );
}

function MyBookingsPageLayout() {
  const [city, setCity] = useState("Chennai");

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-[#101827]">
      <Navbar city={city} onCityChange={setCity} />

      <main>
        <MyBookingsPage />
      </main>

      <footer className="border-t border-gray-200 bg-white px-6 py-6 text-center text-sm text-gray-500">
        © 2026 SmartPark. Designed for smarter mobility.
      </footer>
    </div>
  );
}

function WalletPageLayout() {
  const [city, setCity] = useState("Chennai");

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-[#101827]">
      <Navbar city={city} onCityChange={setCity} />

      <main>
        <WalletPage />
      </main>

      <footer className="border-t border-gray-200 bg-white px-6 py-6 text-center text-sm text-gray-500">
        © 2026 SmartPark. Designed for smarter mobility.
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/booking" element={<BookingPage />} />

        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute>
              <MyBookingsPageLayout />
            </ProtectedRoute>
          }
        />

        <Route
          path="/wallet"
          element={
            <ProtectedRoute>
              <WalletPageLayout />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
