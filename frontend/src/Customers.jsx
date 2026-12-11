
import { useState, useEffect } from "react";
import axios from "axios";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X
} from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api"}/customers/`;

// Attach JWT access token to authenticated API requests
const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
  },
});

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    name: "",
    type: "Dealer",
    phone: "",
    location: "",
  });

  // Fetch customers from Django API
  const fetchCustomers = async () => {
    try {
      const response = await axios.get(API_URL, getAuthConfig());
      setCustomers(response.data);
    } catch (error) {
      console.error(
        "Error fetching customers:",
        error.response?.data || error
      );

      alert(
        "Could not load customers. Please check your login and backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Search customers
  const filteredCustomers = customers.filter((customer) =>
    `${customer.customer_id} ${customer.name} ${customer.phone} ${customer.location} ${customer.type}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  // Open Add Customer form
  const openAddForm = () => {
    setEditingId(null);

    setFormData({
      name: "",
      type: "Dealer",
      phone: "",
      location: "",
    });

    setShowForm(true);
  };

  // Add or Update Customer
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.phone.trim() ||
      !formData.location.trim()
    ) {
      alert("Please complete all fields.");
      return;
    }

    try {
      const customerData = {
        ...formData,
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        location: formData.location.trim(),
      };

      if (editingId) {
        // Update customer
        await axios.patch(
          `${API_URL}${editingId}/`,
          customerData,
          getAuthConfig()
        );

        alert("Customer updated successfully!");
      } else {
        // Generate the next Customer ID
        const nextNumber =
          customers.reduce((max, customer) => {
            const number = parseInt(
              customer.customer_id.replace("CUS-", ""),
              10
            );

            return Math.max(max, number || 0);
          }, 0) + 1;

        const newCustomerData = {
          ...customerData,
          customer_id: `CUS-${String(nextNumber).padStart(3, "0")}`,
        };

        // Save new customer
        await axios.post(
          API_URL,
          newCustomerData,
          getAuthConfig()
        );

        alert("Customer added successfully!");
      }

      setShowForm(false);
      setEditingId(null);

      await fetchCustomers();
    } catch (error) {
      console.error(
        "Error saving customer:",
        error.response?.data || error
      );

      const errorMessage = error.response?.data
        ? JSON.stringify(error.response.data)
        : "Please check whether the backend server is running.";

      alert(`Could not save customer.\n${errorMessage}`);
    }
  };

  // Open Edit Customer form
  const handleEdit = (customer) => {
    setEditingId(customer.id);

    setFormData({
      name: customer.name,
      type: customer.type,
      phone: customer.phone,
      location: customer.location,
    });

    setShowForm(true);
  };

  // Delete Customer
  const handleDelete = async (id) => {
    if (
      window.confirm("Are you sure you want to delete this customer?")
    ) {
      try {
        await axios.delete(
          `${API_URL}${id}/`,
          getAuthConfig()
        );

        alert("Customer deleted successfully!");

        await fetchCustomers();
      } catch (error) {
        console.error(
          "Error deleting customer:",
          error.response?.data || error
        );

        alert("Could not delete customer. Please try again.");
      }
    }
  };

  return (
    <div className="products-page customers-page">

      <style>{`

        /* =========================
           CUSTOMERS - DARK MODE
        ========================= */

        .app.dark-mode .customers-page {
          background: #111c17;
          color: #e5eee7;
        }

        /* Page heading */

        .app.dark-mode .customers-page .products-heading h1 {
          color: #e5eee7;
        }

        .app.dark-mode .customers-page .products-heading p {
          color: #a5b5a9;
        }

        /* Summary cards */

        .app.dark-mode .customers-page .product-summary-card {
          background: #1d2c23;
          border-color: #34483b;
          box-shadow: none;
        }

        .app.dark-mode .customers-page .product-summary-card span {
          color: #a5b5a9;
        }

        .app.dark-mode .customers-page .product-summary-card h2 {
          color: #e5eee7;
        }

        /* Customer table panel */

        .app.dark-mode .customers-page .products-table-panel {
          background: #1d2c23;
          border-color: #34483b;
          box-shadow: none;
        }

        .app.dark-mode .customers-page .products-table-heading h3 {
          color: #e5eee7;
        }

        .app.dark-mode .customers-page .products-table-heading p {
          color: #a5b5a9;
        }

        /* Search field */

        .app.dark-mode .customers-page .product-search {
          background: #142019;
          border-color: #405647;
          color: #a5b5a9;
        }

        .app.dark-mode .customers-page .product-search input {
          background: transparent;
          color: #e5eee7;
        }

        .app.dark-mode .customers-page .product-search input::placeholder {
          color: #829488;
        }

        /* Table */

        .app.dark-mode .customers-page .products-table {
          background: #1d2c23;
          color: #d0ddd2;
        }

        .app.dark-mode .customers-page .products-table thead th {
          background: #142019;
          color: #a5b5a9;
          border-bottom-color: #34483b;
        }

        .app.dark-mode .customers-page .products-table tbody td {
          color: #c5d3c9;
          border-bottom-color: #34483b;
        }

        /* Important: Customer names must be readable */

        .app.dark-mode .customers-page .products-table .product-name {
          color: #e5eee7 !important;
          font-weight: 600;
        }

        .app.dark-mode .customers-page .products-table tbody tr:hover {
          background: #263b2e;
        }

        /* Action buttons */

        .app.dark-mode .customers-page .product-actions button {
          background: #294536;
          color: #a9d8b5;
          border-color: #405647;
        }

        .app.dark-mode .customers-page .product-actions button:hover {
          background: #355a42;
          color: #ffffff;
        }

        /* Add Customer button */

        .app.dark-mode .customers-page .add-product-btn {
          background: #176b45;
          color: #ffffff;
        }

        .app.dark-mode .customers-page .add-product-btn:hover {
          background: #218557;
        }

        /* Modal */

        .app.dark-mode .customers-page .product-modal {
          background: #1d2c23;
          border: 1px solid #405647;
          color: #e5eee7;
        }

        .app.dark-mode .customers-page .modal-heading {
          border-bottom-color: #34483b;
        }

        .app.dark-mode .customers-page .modal-heading h2 {
          color: #e5eee7;
        }

        .app.dark-mode .customers-page .modal-heading p {
          color: #a5b5a9;
        }

        .app.dark-mode .customers-page .close-modal {
          color: #a5b5a9;
          background: #294536;
        }

        .app.dark-mode .customers-page .close-modal:hover {
          background: #355a42;
          color: #ffffff;
        }

        .app.dark-mode .customers-page .product-modal form label {
          color: #c5d3c9;
        }

        .app.dark-mode .customers-page .product-modal form input,
        .app.dark-mode .customers-page .product-modal form select {
          background: #142019;
          border-color: #405647;
          color: #e5eee7;
        }

        .app.dark-mode .customers-page .product-modal form input::placeholder {
          color: #829488;
        }

        .app.dark-mode .customers-page .product-modal form select option {
          background: #1d2c23;
          color: #e5eee7;
        }

        /* Modal buttons */

        .app.dark-mode .customers-page .cancel-btn {
          background: #34483b;
          color: #e5eee7;
          border-color: #405647;
        }

        .app.dark-mode .customers-page .cancel-btn:hover {
          background: #405647;
        }

        .app.dark-mode .customers-page .save-btn {
          background: #176b45;
          color: #ffffff;
        }

        .app.dark-mode .customers-page .save-btn:hover {
          background: #218557;
        }

        /* Loading and empty messages */

        .app.dark-mode .customers-page .products-table tbody td[colspan] {
          color: #a5b5a9;
        }

      `}</style>

      {/* Page Heading */}

      <div className="products-heading">
        <div>
          <h1>Customers</h1>
          <p>Manage dealers, distributors and retailers.</p>
        </div>

        <button className="add-product-btn" onClick={openAddForm}>
          <Plus size={18} />
          Add Customer
        </button>
      </div>

      {/* Summary Cards */}

      <div className="product-summary">

        <div className="product-summary-card">
          <span>Total Customers</span>
          <h2>{customers.length}</h2>
        </div>

        <div className="product-summary-card">
          <span>Distributors</span>
          <h2>
            {customers.filter((c) => c.type === "Distributor").length}
          </h2>
        </div>

        <div className="product-summary-card">
          <span>Dealers</span>
          <h2>
            {customers.filter((c) => c.type === "Dealer").length}
          </h2>
        </div>

        <div className="product-summary-card">
          <span>Retailers</span>
          <h2>
            {customers.filter((c) => c.type === "Retailer").length}
          </h2>
        </div>

      </div>

      {/* Customer Table */}

      <div className="products-table-panel">

        <div className="products-table-heading">
          <div>
            <h3>Customer List</h3>
            <p>View and manage your customer information.</p>
          </div>

          <div className="product-search">
            <Search size={17} />

            <input
              placeholder="Search customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrapper">

          <table className="products-table">

            <thead>
              <tr>
                <th>Customer ID</th>
                <th>Customer Name</th>
                <th>Type</th>
                <th>Phone</th>
                <th>Location</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td
                    colSpan="6"
                    style={{
                      textAlign: "center",
                      padding: "30px"
                    }}
                  >
                    Loading customers...
                  </td>
                </tr>
              ) : (
                <>
                  {filteredCustomers.map((customer) => (
                    <tr key={customer.id}>

                      <td>{customer.customer_id}</td>

                      <td className="product-name">
                        {customer.name}
                      </td>

                      <td>{customer.type}</td>

                      <td>{customer.phone}</td>

                      <td>{customer.location}</td>

                      <td>
                        <div className="product-actions">

                          <button
                            onClick={() => handleEdit(customer)}
                            aria-label="Edit customer"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => handleDelete(customer.id)}
                            aria-label="Delete customer"
                          >
                            <Trash2 size={16} />
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))}

                  {filteredCustomers.length === 0 && (
                    <tr>
                      <td
                        colSpan="6"
                        style={{
                          textAlign: "center",
                          padding: "30px"
                        }}
                      >
                        No customers found.
                      </td>
                    </tr>
                  )}
                </>
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* Add/Edit Customer Modal */}

      {showForm && (
        <div className="modal-overlay">

          <div className="product-modal">

            <div className="modal-heading">
              <div>
                <h2>
                  {editingId ? "Edit Customer" : "Add New Customer"}
                </h2>

                <p>Enter the customer information below.</p>
              </div>

              <button
                className="close-modal"
                onClick={() => setShowForm(false)}
                aria-label="Close customer form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <label>Customer Name</label>

              <input
                required
                placeholder="Enter customer name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    name: e.target.value,
                  })
                }
              />

              <label>Customer Type</label>

              <select
                value={formData.type}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    type: e.target.value,
                  })
                }
              >
                <option>Dealer</option>
                <option>Distributor</option>
                <option>Retailer</option>
              </select>

              <label>Phone Number</label>

              <input
                required
                type="tel"
                placeholder="Enter phone number"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    phone: e.target.value,
                  })
                }
              />

              <label>Location</label>

              <input
                required
                placeholder="Enter city or district"
                value={formData.location}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    location: e.target.value,
                  })
                }
              />

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-btn"
                >
                  {editingId ? "Update Customer" : "Save Customer"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}

export default Customers;
