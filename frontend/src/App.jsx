
import "./App.css";
import { useState, useEffect } from "react";

import Dashboard from "./Dashboard";
import Products from "./Products";
import Customers from "./Customers";
import SalesOrders from "./SalesOrders";
import Inventory from "./Inventory";
import Regions from "./Regions";
import Reports from "./Reports";
import Settings from "./Settings";
import Landing from "./Landing";
import Auth from "./Auth";

import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  Warehouse,
  MapPin,
  BarChart3,
  Settings as SettingsIcon,
  Bell,
  Search,
  LogOut,
  Sun,
  Moon
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [currentView, setCurrentView] = useState("checking");
  const [currentUser, setCurrentUser] = useState(null);

  // Restore saved theme preference
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("acme_dark_mode") === "true"
  );

  // Toggle and save theme
  const handleThemeToggle = () => {
    setDarkMode((previousMode) => {
      const newMode = !previousMode;
      localStorage.setItem("acme_dark_mode", String(newMode));
      return newMode;
    });
  };

  // Restore login session after refreshing the browser
  useEffect(() => {
    const restoreSession = async () => {
      const accessToken = localStorage.getItem("accessToken");
      const refreshToken = localStorage.getItem("refreshToken");

      if (!accessToken || !refreshToken) {
        setCurrentView("landing");
        return;
      }

      try {
        let token = accessToken;

        let profileResponse = await fetch(`${API_URL}/profile/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!profileResponse.ok) {
          const refreshResponse = await fetch(`${API_URL}/token/refresh/`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              refresh: refreshToken,
            }),
          });

          if (!refreshResponse.ok) {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("refreshToken");
            setCurrentView("landing");
            return;
          }

          const refreshData = await refreshResponse.json();

          token = refreshData.access;
          localStorage.setItem("accessToken", token);

          profileResponse = await fetch(`${API_URL}/profile/`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
        }

        if (!profileResponse.ok) {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          setCurrentView("landing");
          return;
        }

        const profile = await profileResponse.json();

        setCurrentUser(profile);
        setCurrentView("dashboard");

      } catch (error) {
        console.error("Session restoration error:", error);
        setCurrentView("landing");
      }
    };

    restoreSession();
  }, []);

  const handleLoginSuccess = (profile) => {
    setCurrentUser(profile);
    setActivePage("Dashboard");
    setCurrentView("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");

    setCurrentUser(null);
    setActivePage("Dashboard");
    setCurrentView("landing");
  };

  if (currentView === "checking") {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        Checking your session...
      </div>
    );
  }

  if (currentView === "landing") {
    return (
      <Landing
        onEnter={() => setCurrentView("auth")}
        darkMode={darkMode}
      />
    );
  }

  if (currentView === "auth") {
    return (
      <Auth
  onLoginSuccess={handleLoginSuccess}
  darkMode={darkMode}
/>
    );
  }

  return (
    <div className={`app ${darkMode ? "dark-mode" : "light-mode"}`}>

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">A</div>
          <div>
            <h2>ACME</h2>
            <span>AgroTrack</span>
          </div>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav>
          <a
            className={`nav-item ${activePage === "Dashboard" ? "active" : ""}`}
            onClick={() => setActivePage("Dashboard")}
          >
            <LayoutDashboard size={19} />
            Dashboard
          </a>

          <a
            className={`nav-item ${activePage === "Products" ? "active" : ""}`}
            onClick={() => setActivePage("Products")}
          >
            <Package size={19} />
            Products
          </a>

          <a
            className={`nav-item ${activePage === "Customers" ? "active" : ""}`}
            onClick={() => setActivePage("Customers")}
          >
            <Users size={19} />
            Customers
          </a>

          <a
            className={`nav-item ${activePage === "Sales Orders" ? "active" : ""}`}
            onClick={() => setActivePage("Sales Orders")}
          >
            <ShoppingCart size={19} />
            Sales Orders
          </a>

          <a
            className={`nav-item ${activePage === "Inventory" ? "active" : ""}`}
            onClick={() => setActivePage("Inventory")}
          >
            <Warehouse size={19} />
            Inventory
          </a>

          <a
            className={`nav-item ${activePage === "Regions" ? "active" : ""}`}
            onClick={() => setActivePage("Regions")}
          >
            <MapPin size={19} />
            Regions
          </a>

          <a
            className={`nav-item ${activePage === "Reports" ? "active" : ""}`}
            onClick={() => setActivePage("Reports")}
          >
            <BarChart3 size={19} />
            Reports
          </a>
        </nav>

        {/* Sidebar Bottom */}
        <div className="sidebar-bottom">

          <a
            className={`nav-item ${activePage === "Settings" ? "active" : ""}`}
            onClick={() => setActivePage("Settings")}
          >
            <SettingsIcon size={19} />
            Settings
          </a>

          <p>ACME AgroTrack v1.0</p>

        </div>

      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Topbar */}
        <header className="topbar">

          <div>
            
            <p>Welcome back! Here's what's happening today.</p>
          </div>

          <div className="topbar-actions">

          {activePage === "Dashboard" && (
  <button
    className="icon-button"
    onClick={handleThemeToggle}
    title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
    aria-label={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
  >
    {darkMode ? <Sun size={19} /> : <Moon size={19} />}
  </button>
)}

            <button className="icon-button">
              <Search size={19} />
            </button>

            <button className="icon-button">
              <Bell size={19} />
            </button>

            <div className="profile">
              <div className="avatar">
                {currentUser?.username?.charAt(0).toUpperCase() || "U"}
              </div>

              <div>
                <strong>{currentUser?.username || "User"}</strong>
                <span>Administrator</span>
              </div>

              <button
                className="icon-button"
                onClick={handleLogout}
                title="Log out"
                aria-label="Log out"
              >
                <LogOut size={19} />
              </button>
            </div>

          </div>

        </header>

        {/* Dynamic Page Content */}
        {activePage === "Dashboard" ? (

          <Dashboard onNavigate={setActivePage} />

        ) : activePage === "Products" ? (

          <Products />

        ) : activePage === "Customers" ? (

          <Customers />

        ) : activePage === "Sales Orders" ? (

          <SalesOrders />

        ) : activePage === "Inventory" ? (

          <Inventory />

        ) : activePage === "Regions" ? (

          <Regions />

        ) : activePage === "Reports" ? (

          <Reports />

        ) : activePage === "Settings" ? (

          <Settings />

        ) : (

          <section className="dashboard-body">
            <div className="page-heading">
              <div>
                <h1>{activePage}</h1>
                <p>This module is under development.</p>
              </div>
            </div>

            <div className="panel">
              <h3>{activePage} Management</h3>
              <p>
                We will build this module in the upcoming development steps.
              </p>
            </div>
          </section>

        )}

      </main>

    </div>
  );
}

export default App;
