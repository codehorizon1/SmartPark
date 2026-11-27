
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  ArrowRight,
  LogOut,
  UserRound,
  Wallet,
} from "lucide-react";

import CitySelector from "./CitySelector";
import authService from "../../../services/authService";

export default function Navbar({ city = "Chennai", onCityChange }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const isLoggedIn = authService.isLoggedIn();
  const user = isLoggedIn ? authService.getUser() : null;

  const displayName = user?.name || "My Account";
  const avatar = user?.avatar;

  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const showAvatar = Boolean(avatar) && !avatarFailed;

  const isBookingPage = location.pathname === "/booking";
  const isMyBookingsPage = location.pathname === "/my-bookings";
  const isWalletPage = location.pathname === "/wallet";

  const handleNavigation = (destination) => {
    setMenuOpen(false);

    if (destination === "explore") {
      navigate("/booking");
      return;
    }

    if (destination === "my-bookings") {
      navigate("/my-bookings");
      return;
    }

    if (destination === "wallet") {
      navigate("/wallet");
      return;
    }

    navigate(`/${destination === "home" ? "" : `#${destination}`}`);
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setMenuOpen(false);
      navigate("/", { replace: true });
    }
  };

  const navigation = [
    { label: "Explore", action: "explore" },
    { label: "How it works", action: "how-it-works" },
    { label: "About", action: "about" },
    ...(isLoggedIn
      ? [
          { label: "My Bookings", action: "my-bookings" },
          { label: "Wallet", action: "wallet" },
        ]
      : []),
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/90 backdrop-blur-xl">
      <nav className="relative mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="text-2xl font-bold tracking-tight text-[#101827]"
          aria-label="SmartPark home"
        >
          SmartPark<span className="text-blue-600">.</span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden items-center gap-7 text-sm font-medium text-gray-500 md:flex">
          {navigation.map((item) => {
            const isActive =
              (item.action === "explore" && isBookingPage) ||
              (item.action === "my-bookings" && isMyBookingsPage) ||
              (item.action === "wallet" && isWalletPage);

            return (
              <button
                key={item.action}
                type="button"
                onClick={() => handleNavigation(item.action)}
                className={`whitespace-nowrap transition-colors hover:text-blue-600 ${
                  isActive ? "text-blue-600" : ""
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* RIGHT ACTIONS */}
        <div className="flex items-center gap-3 sm:gap-4">
          <CitySelector city={city} onChange={onCityChange} />

          {isLoggedIn ? (
            <div className="hidden items-center gap-3 sm:flex">
              <div className="flex min-w-0 items-center gap-2">
                {showAvatar ? (
                  <img
                    src={avatar}
                    alt="Profile"
                    onError={() => setAvatarFailed(true)}
                    className="h-9 w-9 shrink-0 rounded-full border border-gray-200 object-cover"
                  />
                ) : (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700">
                    {initials || <UserRound size={18} />}
                  </div>
                )}

                <span className="max-w-32 truncate text-sm font-semibold text-[#101827]">
                  {displayName}
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="hidden rounded-full px-4 py-3 text-sm font-semibold text-[#101827] transition hover:bg-gray-100 sm:inline-flex"
              >
                Log in
              </button>

              <button
                type="button"
                onClick={() => navigate("/login")}
                className="hidden rounded-full bg-[#101827] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 sm:inline-flex"
              >
                Create account
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((previous) => !previous)}
            className="flex h-11 w-11 items-center justify-center rounded-full transition hover:bg-gray-100 md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* MOBILE NAVIGATION */}
        {menuOpen && (
          <div
            id="mobile-navigation"
            className="absolute left-0 right-0 top-full border-b border-gray-100 bg-white px-6 py-5 shadow-xl md:hidden"
          >
            <div className="flex flex-col">
              {navigation.map((item) => {
                const isActive =
                  (item.action === "explore" && isBookingPage) ||
                  (item.action === "my-bookings" && isMyBookingsPage) ||
                  (item.action === "wallet" && isWalletPage);

                return (
                  <button
                    key={item.action}
                    type="button"
                    onClick={() => handleNavigation(item.action)}
                    className={`flex items-center gap-3 border-b border-gray-100 py-4 text-left text-base font-medium transition hover:text-blue-600 ${
                      isActive ? "text-blue-600" : "text-gray-700"
                    }`}
                  >
                    {item.action === "wallet" && <Wallet size={18} />}
                    {item.label}
                  </button>
                );
              })}

              {isLoggedIn ? (
                <>
                  <div className="mt-5 flex items-center gap-3 rounded-xl bg-gray-50 p-4">
                    {showAvatar ? (
                      <img
                        src={avatar}
                        alt="Profile"
                        onError={() => setAvatarFailed(true)}
                        className="h-10 w-10 shrink-0 rounded-full border border-gray-200 object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                        {initials || <UserRound size={18} />}
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#101827]">
                        {displayName}
                      </p>
                      <p className="text-xs text-gray-500">
                        SmartPark account
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-4 flex items-center justify-center gap-2 rounded-full border border-red-200 px-6 py-3 font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/login");
                    }}
                    className="mt-4 rounded-full border border-gray-200 px-6 py-3 text-sm font-semibold text-[#101827]"
                  >
                    Log in
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/login");
                    }}
                    className="mt-3 flex items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-4 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    Create account
                    <ArrowRight size={17} />
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/booking");
                }}
                className="mt-3 rounded-full bg-gray-100 px-6 py-4 text-sm font-semibold text-[#101827]"
              >
                Find parking
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
