
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
  },
});

function SalesOrders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [customerId, setCustomerId] = useState("");
  const [orderStatus, setOrderStatus] = useState("Pending");

  const [orderItems, setOrderItems] = useState([
    { productId: "", quantity: 1 },
  ]);

  const formatCurrency = (amount) =>
    `৳ ${Number(amount || 0).toLocaleString("en-BD")}`;

  const getErrorMessage = (err) => {
    const data = err.response?.data;

    if (data?.error) return data.error;

    if (data && typeof data === "object") {
      return JSON.stringify(data);
    }

    return err.message || "Something went wrong.";
  };

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        customerResponse,
        productResponse,
        orderResponse,
      ] = await Promise.all([
        axios.get(`${API_URL}/customers/`, getAuthConfig()),
        axios.get(`${API_URL}/products/`, getAuthConfig()),
        axios.get(`${API_URL}/sales-orders/`, getAuthConfig()),
      ]);

      setCustomers(customerResponse.data);
      setProducts(productResponse.data);
      setOrders(orderResponse.data);

    } catch (err) {
      console.error("Error loading sales orders:", err);
      setError(getErrorMessage(err));

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getTotal = (items) =>
    items.reduce((total, item) => {
      const product = products.find(
        (p) => String(p.id) === String(item.productId)
      );

      return (
        total +
        (product
          ? Number(product.price) * Number(item.quantity)
          : 0)
      );
    }, 0);

  const getTotalQuantity = (items) =>
    items.reduce(
      (total, item) => total + Number(item.quantity),
      0
    );

  const filteredOrders = orders.filter((order) =>
    `${order.order_id} ${order.customer_name} ${order.status}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const openAddForm = () => {
    setEditingId(null);
    setCustomerId("");
    setOrderStatus("Pending");
    setOrderItems([{ productId: "", quantity: 1 }]);
    setError("");
    setShowForm(true);
  };

  const addOrderItem = () => {
    setOrderItems((current) => [
      ...current,
      { productId: "", quantity: 1 },
    ]);
  };

  const updateOrderItem = (index, field, value) => {
    setOrderItems((current) =>
      current.map((item, i) =>
        i === index
          ? { ...item, [field]: value }
          : item
      )
    );
  };

  const removeOrderItem = (index) => {
    setOrderItems((current) =>
      current.filter((_, i) => i !== index)
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!customerId) {
      alert("Please select a customer.");
      return;
    }

    if (
      orderItems.length === 0 ||
      orderItems.some(
        (item) =>
          !item.productId ||
          !Number.isInteger(Number(item.quantity)) ||
          Number(item.quantity) < 1
      )
    ) {
      alert("Please select products and enter valid quantities.");
      return;
    }

    const selectedProductIds = orderItems.map(
      (item) => item.productId
    );

    if (
      new Set(selectedProductIds).size !==
      selectedProductIds.length
    ) {
      alert("Please select each product only once.");
      return;
    }

    const payload = {
      order_id: editingId
        ? orders.find((order) => order.id === editingId)?.order_id
        : `ORD-${Date.now()}`,

      customer: Number(customerId),
      status: orderStatus,

      items: orderItems.map((item) => ({
        product: Number(item.productId),
        quantity: Number(item.quantity),
      })),
    };

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await axios.patch(
          `${API_URL}/sales-orders/${editingId}/`,
          payload,
          getAuthConfig()
        );
      } else {
        await axios.post(
          `${API_URL}/sales-orders/`,
          payload,
          getAuthConfig()
        );
      }

      await loadData();

      setShowForm(false);
      setEditingId(null);

    } catch (err) {
      console.error("Error saving sales order:", err);
      setError(getErrorMessage(err));

    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (order) => {
    setEditingId(order.id);
    setCustomerId(String(order.customer));
    setOrderStatus(order.status);

    setOrderItems(
      order.items.map((item) => ({
        productId: String(item.product),
        quantity: item.quantity,
      }))
    );

    setError("");
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this order?")) {
      return;
    }

    try {
      setError("");

      await axios.delete(
        `${API_URL}/sales-orders/${id}/`,
        getAuthConfig()
      );

      await loadData();

    } catch (err) {
      console.error("Error deleting sales order:", err);
      setError(getErrorMessage(err));
    }
  };

  const getStatusCount = (status) =>
    orders.filter(
      (order) => order.status === status
    ).length;

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("en-GB");
  };

  return (
    <div className="products-page sales-orders-page">

      <style>{`
        /* Sales Orders Dark Mode */

        .app.dark-mode .sales-orders-page {
          color: #e5eee7;
        }

        .app.dark-mode .sales-orders-page .products-heading h1,
        .app.dark-mode .sales-orders-page .products-table-heading h3 {
          color: #e5eee7 !important;
        }

        .app.dark-mode .sales-orders-page .products-heading p,
        .app.dark-mode .sales-orders-page .products-table-heading p {
          color: #a5b5a9 !important;
        }

        /* Summary cards */

        .app.dark-mode .sales-orders-page .product-summary-card {
          background: #1d2c23 !important;
          border-color: #34483b !important;
          color: #e5eee7 !important;
        }

        .app.dark-mode .sales-orders-page .product-summary-card span {
          color: #a5b5a9 !important;
        }

        .app.dark-mode .sales-orders-page .product-summary-card h2 {
          color: #f0f7f1 !important;
        }

        /* Table panel */

        .app.dark-mode .sales-orders-page .products-table-panel {
          background: #1d2c23 !important;
          border-color: #34483b !important;
        }

        .app.dark-mode .sales-orders-page .products-table {
          color: #e5eee7 !important;
        }

        .app.dark-mode .sales-orders-page .products-table thead th {
          background: #263b2e !important;
          color: #c5d8ca !important;
          border-color: #34483b !important;
        }

        .app.dark-mode .sales-orders-page .products-table tbody td {
          color: #dce9df !important;
          border-color: #34483b !important;
        }

        /* Fix customer name visibility */

        .app.dark-mode .sales-orders-page .products-table td.product-name {
          color: #a9d9b5 !important;
          font-weight: 600;
        }

        /* Search field */

        .app.dark-mode .sales-orders-page .product-search {
          background: #142019 !important;
          border-color: #405647 !important;
          color: #c5d8ca !important;
        }

        .app.dark-mode .sales-orders-page .product-search input {
          background: transparent !important;
          background-color: transparent !important;
          color: #f0f7f1 !important;
          border: none !important;
          box-shadow: none !important;
          outline: none !important;
        }

        .app.dark-mode .sales-orders-page .product-search input::placeholder {
          color: #8fa397 !important;
          opacity: 1;
        }

        .app.dark-mode .sales-orders-page .product-search svg {
          color: #a5b5a9 !important;
        }

        /* Table action buttons */

        .app.dark-mode .sales-orders-page .product-actions button {
          background: #263b2e !important;
          color: #c5d8ca !important;
          border: 1px solid #405647 !important;
        }

        .app.dark-mode .sales-orders-page .product-actions button:hover {
          background: #34523e !important;
          color: #ffffff !important;
        }

        /* Modal */

        .app.dark-mode .sales-orders-page .product-modal {
          background: #1d2c23 !important;
          border: 1px solid #405647 !important;
          color: #e5eee7 !important;
        }

        .app.dark-mode .sales-orders-page .modal-heading h2,
        .app.dark-mode .sales-orders-page .modal-heading p,
        .app.dark-mode .sales-orders-page .product-modal label {
          color: #e5eee7 !important;
        }

        .app.dark-mode .sales-orders-page .product-modal input,
        .app.dark-mode .sales-orders-page .product-modal select {
          background: #142019 !important;
          color: #f0f7f1 !important;
          border: 1px solid #405647 !important;
        }

        .app.dark-mode .sales-orders-page .product-modal select option {
          background: #1d2c23;
          color: #f0f7f1;
        }

        .app.dark-mode .sales-orders-page .product-modal input::placeholder {
          color: #8fa397 !important;
        }

        .app.dark-mode .sales-orders-page .close-modal {
          color: #c5d8ca !important;
        }

        .app.dark-mode .sales-orders-page .order-total {
          background: #263b2e !important;
          color: #e5eee7 !important;
          border-color: #405647 !important;
        }

        .app.dark-mode .sales-orders-page .order-total strong {
          color: #a9d9b5 !important;
        }

        .app.dark-mode .sales-orders-page .order-items-heading label {
          color: #e5eee7 !important;
        }

        /* Error messages */

        .app.dark-mode .sales-orders-page .sales-error {
          background: #482626 !important;
          color: #ffaaaa !important;
        }
      `}</style>

      {/* Page Heading */}

      <div className="products-heading">
        <div>
          <h1>Sales Orders</h1>
          <p>Create and manage customer sales orders.</p>
        </div>

        <button
          className="add-product-btn"
          onClick={openAddForm}
          disabled={loading}
        >
          <Plus size={18} />
          Create Order
        </button>
      </div>

      {/* Summary Cards */}

      <div className="product-summary">
        <div className="product-summary-card">
          <span>Total Orders</span>
          <h2>{orders.length}</h2>
        </div>

        <div className="product-summary-card">
          <span>Pending</span>
          <h2>{getStatusCount("Pending")}</h2>
        </div>

        <div className="product-summary-card">
          <span>Processing</span>
          <h2>{getStatusCount("Processing")}</h2>
        </div>

        <div className="product-summary-card">
          <span>Delivered</span>
          <h2>{getStatusCount("Delivered")}</h2>
        </div>
      </div>

      {/* Error Message */}

      {error && (
        <div
          className="sales-error"
          style={{
            color: "#dc2626",
            background: "#fee2e2",
            padding: "12px 16px",
            borderRadius: "8px",
            marginBottom: "16px",
          }}
        >
          {error}
        </div>
      )}

      {/* Orders Table */}

      <div className="products-table-panel">
        <div className="products-table-heading">
          <div>
            <h3>Order List</h3>
            <p>View and manage your sales orders.</p>
          </div>

          <div className="product-search">
            <Search size={17} />

            <input
              placeholder="Search orders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrapper">
          <table className="products-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: "center", padding: "30px" }}>
                    Loading sales orders...
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.order_id}</td>

                    <td className="product-name">
                      {order.customer_name}
                    </td>

                    <td>{formatDate(order.order_date)}</td>

                    <td>{getTotalQuantity(order.items)}</td>

                    <td>{formatCurrency(order.total_amount)}</td>

                    <td>
                      <span className={`stock-status ${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                    </td>

                    <td>
                      <div className="product-actions">
                        <button
                          onClick={() => handleEdit(order)}
                          aria-label="Edit order"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleDelete(order.id)}
                          aria-label="Delete order"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}

              {!loading && filteredOrders.length === 0 && (
                <tr>
                  <td colSpan="7" style={{ textAlign: "center", padding: "30px" }}>
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Order Modal */}

      {showForm && (
        <div className="modal-overlay">
          <div className="product-modal sales-order-modal">
            <div className="modal-heading">
              <div>
                <h2>
                  {editingId ? "Edit Sales Order" : "Create New Order"}
                </h2>
                <p>Enter customer and order details.</p>
              </div>

              <button
                className="close-modal"
                onClick={() => setShowForm(false)}
                type="button"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Select Customer</label>

              <select
                required
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
              >
                <option value="">Choose a customer</option>

                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name}
                  </option>
                ))}
              </select>

              {customers.length === 0 && (
                <p style={{ color: "#dc2626", fontSize: "13px" }}>
                  No customers available. Please add a customer first.
                </p>
              )}

              <div className="order-items-heading">
                <label>Order Products</label>

                <button
                  type="button"
                  className="add-item-btn"
                  onClick={addOrderItem}
                >
                  <Plus size={15} />
                  Add Product
                </button>
              </div>

              {orderItems.map((item, index) => {
                const product = products.find(
                  (p) => String(p.id) === String(item.productId)
                );

                return (
                  <div className="order-item-row" key={index}>
                    <div className="order-item-fields">
                      <label>Product</label>

                      <select
                        required
                        value={item.productId}
                        onChange={(e) =>
                          updateOrderItem(index, "productId", e.target.value)
                        }
                      >
                        <option value="">Select product</option>

                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="order-item-fields">
                      <label>Quantity</label>

                      <input
                        required
                        type="number"
                        min="1"
                        step="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateOrderItem(index, "quantity", e.target.value)
                        }
                      />
                    </div>

                    <div className="order-item-fields">
                      <label>Unit Price</label>

                      <input
                        readOnly
                        value={
                          product ? formatCurrency(product.price) : ""
                        }
                        placeholder="Auto"
                      />
                    </div>

                    <button
                      type="button"
                      className="remove-item-btn"
                      onClick={() => removeOrderItem(index)}
                      disabled={orderItems.length === 1}
                      aria-label="Remove product"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                );
              })}

              {products.length === 0 && (
                <p style={{ color: "#dc2626", fontSize: "13px" }}>
                  No products available. Please add a product first.
                </p>
              )}

              <div className="order-total">
                <span>Order Total</span>
                <strong>{formatCurrency(getTotal(orderItems))}</strong>
              </div>

              <label>Order Status</label>

              <select
                value={orderStatus}
                onChange={(e) => setOrderStatus(e.target.value)}
              >
                <option>Pending</option>
                <option>Processing</option>
                <option>Delivered</option>
                <option>Cancelled</option>
              </select>

              {error && (
                <p style={{ color: "#dc2626", fontSize: "13px" }}>
                  {error}
                </p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-btn"
                  disabled={
                    saving ||
                    customers.length === 0 ||
                    products.length === 0
                  }
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Order"
                      : "Save Order"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default SalesOrders;
