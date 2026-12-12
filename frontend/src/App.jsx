
import "./App.css";
import { useState, useEffect, useMemo } from "react";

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

const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api"
).replace(/\/$/, "");

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
  },
});

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [currentView, setCurrentView] = useState("checking");
  const [currentUser, setCurrentUser] = useState(null);

  // Dashboard utility panels
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Real records used by global search and notifications
  const [productsData, setProductsData] = useState([]);
  const [customersData, setCustomersData] = useState([]);
  const [ordersData, setOrdersData] = useState([]);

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

  // Load records for dashboard search and notifications
  const fetchDashboardData = async () => {
    const config = getAuthConfig();

    try {
      const [productsResult, customersResult, ordersResult] =
        await Promise.allSettled([
          fetch(`${API_URL}/products/`, config),
          fetch(`${API_URL}/customers/`, config),
          fetch(`${API_URL}/sales-orders/`, config),
        ]);

      const readResponse = async (result) => {
        if (result.status !== "fulfilled" || !result.value.ok) {
          return [];
        }

        try {
          const data = await result.value.json();
          return Array.isArray(data) ? data : [];
        } catch {
          return [];
        }
      };

      const [products, customers, orders] = await Promise.all([
        readResponse(productsResult),
        readResponse(customersResult),
        readResponse(ordersResult),
      ]);

      setProductsData(products);
      setCustomersData(customers);
      setOrdersData(orders);

    } catch (error) {
      console.error("Dashboard data loading error:", error);
    }
  };

  // Load dashboard data after login/session restoration
  useEffect(() => {
    if (currentView === "dashboard") {
      fetchDashboardData();
    }
  }, [currentView]);

  // Global search results
  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return [];

    const results = [];

    // Search products
    productsData.forEach((product) => {
      const searchableText = [
        product.name,
        product.product_id,
        product.category,
        product.price,
        product.stock,
      ].join(" ").toLowerCase();

      if (searchableText.includes(query)) {
        results.push({
          id: `product-${product.id}`,
          title: product.name,
          subtitle: `Product ID: ${product.product_id || product.id} · ${product.category || "Product"}`,
          page: "Products",
        });
      }
    });

    // Search customers
    customersData.forEach((customer) => {
      const searchableText = [
        customer.name,
        customer.customer_id,
        customer.phone,
        customer.location,
        customer.type,
      ].join(" ").toLowerCase();

      if (searchableText.includes(query)) {
        results.push({
          id: `customer-${customer.id}`,
          title: customer.name,
          subtitle: `${customer.customer_id || "Customer"} · ${customer.phone || ""}`,
          page: "Customers",
        });
      }
    });

    // Search sales orders
    ordersData.forEach((order) => {
      const searchableText = [
        order.order_id,
        order.customer_name,
        order.status,
        order.total_amount,
      ].join(" ").toLowerCase();

      if (searchableText.includes(query)) {
        results.push({
          id: `order-${order.id}`,
          title: order.order_id,
          subtitle: `${order.customer_name || "Customer"} · ${order.status || "Order"}`,
          page: "Sales Orders",
        });
      }
    });

    return results.slice(0, 20);
  }, [searchQuery, productsData, customersData, ordersData]);

  // Create notifications from actual database records
  const notifications = useMemo(() => {
    const alerts = [];

    // Out-of-stock and low-stock alerts
    productsData.forEach((product) => {
      const quantity = Number(product.stock ?? 0);

      if (quantity <= 0) {
        alerts.push({
          id: `stock-${product.id}`,
          title: "Product out of stock",
          message: `${product.name} is currently out of stock.`,
          time: "Inventory alert",
        });
      } else if (quantity <= 10) {
        alerts.push({
          id: `low-stock-${product.id}`,
          title: "Low stock warning",
          message: `${product.name} has only ${quantity} units remaining.`,
          time: "Inventory alert",
        });
      }
    });

    // Recent sales order alerts
    const recentOrders = [...ordersData]
      .sort((a, b) => {
        return (
          new Date(b.order_date || 0).getTime() -
          new Date(a.order_date || 0).getTime()
        );
      })
      .slice(0, 5);

    recentOrders.forEach((order) => {
      alerts.push({
        id: `order-${order.id}`,
        title: "Sales order recorded",
        message: `${order.order_id} · ${order.customer_name || "Customer"} · ${order.status || "Pending"}`,
        time: "Sales update",
      });
    });

    return alerts;
  }, [productsData, ordersData]);

  // Open global search
  const openSearch = () => {
    setSearchOpen(true);
    setNotificationsOpen(false);
    setSearchQuery("");
    fetchDashboardData();
  };

  // Open notifications
  const openNotifications = () => {
    setNotificationsOpen(true);
    setSearchOpen(false);
    fetchDashboardData();
  };

  // Navigate and close dashboard panels
  const handleNavigate = (page) => {
    setActivePage(page);
    setSearchOpen(false);
    setNotificationsOpen(false);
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

  // Handle successful login
  const handleLoginSuccess = (profile) => {
    setCurrentUser(profile);
    setActivePage("Dashboard");
    setCurrentView("dashboard");
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");

    setCurrentUser(null);
    setActivePage("Dashboard");
    setSearchOpen(false);
    setNotificationsOpen(false);
    setCurrentView("landing");
  };

  // Session checking screen
  if (currentView === "checking") {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        Checking your session...
      </div>
    );
  }

  // Landing page
  if (currentView === "landing") {
    return (
      <Landing
        onEnter={() => setCurrentView("auth")}
        darkMode={darkMode}
      />
    );
  }

  // Login and registration page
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
            onClick={() => handleNavigate("Dashboard")}
          >
            <LayoutDashboard size={19} />
            Dashboard
          </a>

          <a
            className={`nav-item ${activePage === "Products" ? "active" : ""}`}
            onClick={() => handleNavigate("Products")}
          >
            <Package size={19} />
            Products
          </a>

          <a
            className={`nav-item ${activePage === "Customers" ? "active" : ""}`}
            onClick={() => handleNavigate("Customers")}
          >
            <Users size={19} />
            Customers
          </a>

          <a
            className={`nav-item ${activePage === "Sales Orders" ? "active" : ""}`}
            onClick={() => handleNavigate("Sales Orders")}
          >
            <ShoppingCart size={19} />
            Sales Orders
          </a>

          <a
            className={`nav-item ${activePage === "Inventory" ? "active" : ""}`}
            onClick={() => handleNavigate("Inventory")}
          >
            <Warehouse size={19} />
            Inventory
          </a>

          <a
            className={`nav-item ${activePage === "Regions" ? "active" : ""}`}
            onClick={() => handleNavigate("Regions")}
          >
            <MapPin size={19} />
            Regions
          </a>

          <a
            className={`nav-item ${activePage === "Reports" ? "active" : ""}`}
            onClick={() => handleNavigate("Reports")}
          >
            <BarChart3 size={19} />
            Reports
          </a>
        </nav>

        {/* Sidebar Bottom */}
        <div className="sidebar-bottom">

          <a
            className={`nav-item ${activePage === "Settings" ? "active" : ""}`}
            onClick={() => handleNavigate("Settings")}
          >
            <SettingsIcon size={19} />
            Settings
          </a>

          {/* Logout Button */}
          <button
            type="button"
            className="nav-item sidebar-logout"
            onClick={handleLogout}
            title="Logout"
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>

          <p>ACME AgroTrack v1.0</p>

        </div>

      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Topbar */}
        <header className="topbar">

          <div className="topbar-welcome">
            {activePage === "Dashboard" && (
              <p>Welcome back! Here's what's happening today.</p>
            )}
          </div>

          <div className="topbar-actions">

            {/* Dashboard-only actions */}
            {activePage === "Dashboard" && (
              <>
                {/* Dark Mode Toggle */}
                <button
                  className="icon-button"
                  onClick={handleThemeToggle}
                  title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                  aria-label={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                >
                  {darkMode ? <Sun size={19} /> : <Moon size={19} />}
                </button>

                {/* Search */}
                <button
                  className={`icon-button ${searchOpen ? "active" : ""}`}
                  onClick={openSearch}
                  title="Search"
                  aria-label="Search"
                >
                  <Search size={19} />
                </button>

                {/* Notifications */}
                <button
                  className={`icon-button ${notificationsOpen ? "active" : ""}`}
                  onClick={openNotifications}
                  title="Notifications"
                  aria-label="Notifications"
                >
                  <Bell size={19} />
                </button>
              </>
            )}

            {/* User Profile */}
            <div className="profile">
              <div className="avatar">
                {currentUser?.username?.charAt(0).toUpperCase() || "U"}
              </div>

              <div>
                <strong>{currentUser?.username || "User"}</strong>
                <span>Administrator</span>
              </div>
            </div>

          </div>

        </header>

        {/* Dynamic Page Content */}
        {activePage === "Dashboard" ? (

          <Dashboard
            onNavigate={handleNavigate}
            searchOpen={searchOpen}
            onCloseSearch={() => setSearchOpen(false)}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            searchResults={searchResults}
            notificationsOpen={notificationsOpen}
            onCloseNotifications={() => setNotificationsOpen(false)}
            notifications={notifications}
          />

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
