
import { useState } from "react";

import {
  TrendingUp,
  ShoppingCart,
  Users,
  Package,
  ArrowUpRight,
  AlertTriangle,
  Truck,
  ClipboardList,
  BarChart3
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

import "./Dashboard.css";

const salesData = [
  { month: "Jun", sales: 185000 },
  { month: "Jul", sales: 220000 },
  { month: "Aug", sales: 245000 },
  { month: "Sep", sales: 280000 },
  { month: "Oct", sales: 315000 },
  { month: "Nov", sales: 365000 }
];

const stockAlerts = [
  { name: "ACME Root Power", quantity: 12, level: "Low" },
  { name: "ACME Pest Control", quantity: 0, level: "Critical" },
  { name: "ACME Green Shield", quantity: 18, level: "Low" }
];

function Dashboard({
  onNavigate,
  searchOpen = false,
  onCloseSearch = () => {},
  searchQuery = "",
  onSearchQueryChange = () => {},
  searchResults = [],
  notificationsOpen = false,
  onCloseNotifications = () => {},
  notifications = []
}) {

  // Load actual sales orders from localStorage
  const [orders] = useState(() => {
    try {
      const savedOrders = localStorage.getItem("acme_sales_orders");
      return savedOrders ? JSON.parse(savedOrders) : [];
    } catch {
      return [];
    }
  });

  // Calculate actual sales and order count
  const totalSales = orders.reduce(
    (total, order) => total + Number(order.total || 0),
    0
  );

  const totalOrders = orders.length;

  // Format currency
  const formatCurrency = (amount) =>
    `৳${Number(amount || 0).toLocaleString("en-BD")}`;

  // Get the latest four orders
  const recentOrders = [...orders]
    .reverse()
    .slice(0, 4);

  const stats = [
    {
      title: "Total Sales",
      value: formatCurrency(totalSales),
      note: "Based on saved sales orders",
      icon: TrendingUp,
      color: "green"
    },
    {
      title: "Total Orders",
      value: totalOrders.toLocaleString("en-BD"),
      note: "All recorded sales orders",
      icon: ShoppingCart,
      color: "orange"
    },
    {
      title: "Total Customers",
      value: "156",
      note: "Demo customer data",
      icon: Users,
      color: "blue"
    },
    {
      title: "Products in Stock",
      value: "1,240",
      note: "Demo inventory data",
      icon: Package,
      color: "purple"
    }
  ];

  return (
    <>
      {/* Search Panel */}
      {searchOpen && (
        <div className="dash-overlay" onClick={onCloseSearch}>
          <section
            className="dash-utility-panel dash-search-panel"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Search records"
          >
            <div className="dash-utility-heading">
              <div>
                <h3>Search ACME AgroTrack</h3>
                <p>Search products, customers, and sales orders.</p>
              </div>

              <button
                type="button"
                onClick={onCloseSearch}
                aria-label="Close search"
              >
                ×
              </button>
            </div>

            <input
              className="dash-search-input"
              type="search"
              placeholder="Search by name, ID, or customer..."
              autoFocus
              value={searchQuery}
              onChange={(event) => onSearchQueryChange(event.target.value)}
            />

            <div className="dash-search-results">
              {searchResults.length > 0 ? (
                searchResults.map((result, index) => (
                  <button
                    type="button"
                    className="dash-search-result"
                    key={result.id || `${result.page}-${index}`}
                    onClick={() => {
                      onNavigate(result.page);
                      onCloseSearch();
                    }}
                  >
                    <span>
                      <strong>{result.title}</strong>
                      <small>{result.subtitle || result.page}</small>
                    </span>

                    <small>{result.page}</small>
                  </button>
                ))
              ) : (
                <p className="dash-empty-message">
                  Start typing to search your records.
                </p>
              )}
            </div>
          </section>
        </div>
      )}

      {/* Notifications Panel */}
      {notificationsOpen && (
        <div className="dash-overlay" onClick={onCloseNotifications}>
          <section
            className="dash-utility-panel dash-notifications-panel"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Notifications"
          >
            <div className="dash-utility-heading">
              <div>
                <h3>Notifications</h3>
                <p>Important updates from your business.</p>
              </div>

              <button
                type="button"
                onClick={onCloseNotifications}
                aria-label="Close notifications"
              >
                ×
              </button>
            </div>

            <div className="dash-notification-list">
              {notifications.length > 0 ? (
                notifications.map((notification, index) => (
                  <div
                    className="dash-notification-item"
                    key={notification.id || index}
                  >
                    <span className="dash-notification-dot" />

                    <div>
                      <strong>{notification.title}</strong>
                      <p>{notification.message}</p>

                      {notification.time && (
                        <small>{notification.time}</small>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="dash-empty-message">
                  No new notifications right now.
                </p>
              )}
            </div>
          </section>
        </div>
      )}

      {/* Main Dashboard */}
      <section className="dash-page">

        {/* Welcome Banner */}
        <div className="dash-hero">
          <div className="dash-hero-content">

            <h1>Welcome to ACME AgroTrack</h1>

            <p>
              Your business, connected and under control.
              Manage sales, inventory and distribution with confidence.
            </p>

            <button onClick={() => onNavigate("Reports")}>
              Explore Reports <ArrowUpRight size={17} />
            </button>

          </div>
        </div>

        {/* Page Heading */}
        <div className="dash-heading">
          <div>
            <h2>Business Overview</h2>
            <p>Here's what's happening with your business today.</p>
          </div>

          <span className="dash-date">November 2026</span>
        </div>

        {/* Statistics */}
        <div className="dash-stats-grid">

          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div className="dash-stat-card" key={item.title}>

                <div className={`dash-stat-icon ${item.color}`}>
                  <Icon size={22} />
                </div>

                <div>
                  <span>{item.title}</span>
                  <h3>{item.value}</h3>

                  <small>{item.note}</small>
                </div>

              </div>
            );
          })}

        </div>

        {/* Charts and Activity */}
        <div className="dash-middle-grid">

          {/* Sales Performance */}
          <div className="dash-panel dash-sales-panel">

            <div className="dash-panel-heading">
              <div>
                <h3>
                  <BarChart3 size={19} />
                  Sales Performance
                </h3>

                <p>Monthly sales overview</p>
              </div>

              <span className="dash-chart-label">
                Last 6 months
              </span>
            </div>

            <div className="dash-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesData}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e8eee7"
                  />

                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) => `${value / 1000}k`}
                  />

                  <Tooltip
                    formatter={(value) =>
                      `৳${value.toLocaleString()}`
                    }
                  />

                  <Bar
                    dataKey="sales"
                    fill="#527c5d"
                    radius={[7, 7, 0, 0]}
                  />

                </BarChart>
              </ResponsiveContainer>
            </div>

          </div>

          {/* Recent Activity */}
          <div className="dash-panel dash-activity-panel">

            <div className="dash-panel-heading">
              <div>
                <h3>
                  <ClipboardList size={19} />
                  Recent Activity
                </h3>

                <p>Latest business updates</p>
              </div>
            </div>

            <div className="dash-activity-list">

              <div className="dash-activity-item">
                <div className="dash-activity-icon green">
                  <ShoppingCart size={18} />
                </div>

                <div>
                  <strong>Sales orders recorded</strong>
                  <p>{totalOrders} total orders</p>
                </div>

                <small>Orders</small>
              </div>

              <div className="dash-activity-item">
                <div className="dash-activity-icon blue">
                  <Users size={18} />
                </div>

                <div>
                  <strong>Customer management</strong>
                  <p>Customer records available</p>
                </div>

                <small>Customers</small>
              </div>

              <div className="dash-activity-item">
                <div className="dash-activity-icon orange">
                  <Truck size={18} />
                </div>

                <div>
                  <strong>Inventory management</strong>
                  <p>Monitor product stock levels</p>
                </div>

                <small>Inventory</small>
              </div>

            </div>
          </div>

        </div>

        {/* Orders and Alerts */}
        <div className="dash-bottom-grid">

          {/* Recent Orders */}
          <div className="dash-panel dash-orders-panel">

            <div className="dash-panel-heading">
              <div>
                <h3>
                  <ShoppingCart size={19} />
                  Recent Orders
                </h3>

                <p>Latest sales order records</p>
              </div>

              <button onClick={() => onNavigate("Sales Orders")}>
                View All <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="dash-table-wrapper">

              <table className="dash-table">

                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>

                  {recentOrders.map((order) => (
                    <tr key={order.id}>

                      <td>{order.id}</td>
                      <td>{order.customerName}</td>
                      <td>{formatCurrency(order.total)}</td>

                      <td>
                        <span
                          className={`dash-status ${String(order.status || "").toLowerCase()}`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td>{order.date}</td>

                    </tr>
                  ))}

                  {recentOrders.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        style={{
                          textAlign: "center",
                          padding: "30px"
                        }}
                      >
                        No sales orders yet.
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>

            </div>
          </div>

          {/* Low Stock Alerts */}
          <div className="dash-panel dash-alert-panel">

            <div className="dash-panel-heading">
              <div>
                <h3>
                  <AlertTriangle size={19} />
                  Low Stock Alerts
                </h3>

                <p>Products that need attention</p>
              </div>

              <button onClick={() => onNavigate("Inventory")}>
                View All <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="dash-alert-list">

              {stockAlerts.map((item) => (
                <div className="dash-alert-item" key={item.name}>

                  <div className="dash-alert-icon">
                    <Package size={19} />
                  </div>

                  <div className="dash-alert-info">
                    <strong>{item.name}</strong>

                    <span>
                      {item.quantity === 0
                        ? "Out of stock"
                        : `Only ${item.quantity} units left`}
                    </span>
                  </div>

                  <span
                    className={`dash-alert-badge ${item.level.toLowerCase()}`}
                  >
                    {item.level}
                  </span>

                </div>
              ))}

            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="dash-footer-note">
          ACME AgroTrack · Demo dashboard data
        </div>

      </section>
    </>
  );
}

export default Dashboard;
