
import "./App.css";
import { useState } from "react";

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
  LogOut
} from "lucide-react";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [currentView, setCurrentView] = useState("landing");
  const [currentUser, setCurrentUser] = useState(null);

  const handleLoginSuccess = (profile) => {
    setCurrentUser(profile);
    setCurrentView("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");

    setCurrentUser(null);
    setActivePage("Dashboard");
    setCurrentView("landing");
  };

  if (currentView === "landing") {
    return (
      <Landing onEnter={() => setCurrentView("auth")} />
    );
  }

  if (currentView === "auth") {
    return (
      <Auth onLoginSuccess={handleLoginSuccess} />
    );
  }

  return (
    <div className="app">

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
            <h2>{activePage}</h2>
            <p>Welcome back! Here's what's happening today.</p>
          </div>

          <div className="topbar-actions">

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
