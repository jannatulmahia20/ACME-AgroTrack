
import { useState, useEffect } from "react";
import axios from "axios";
import {
  Users,
  UserRound,
  Store,
  Building2,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  MapPin,
  Phone,
  Hash,
  ChevronDown,
  UserPlus,
  RefreshCw,
} from "lucide-react";



const API_URL = `${
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api"
}/customers/`;

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
  },
});

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("All Types");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    name: "",
    type: "Dealer",
    phone: "",
    location: "",
  };

  const [formData, setFormData] = useState(emptyForm);

  const fetchCustomers = async () => {
    try {
      setError("");
      const response = await axios.get(API_URL, getAuthConfig());
      setCustomers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching customers:", error.response?.data || error);
      setError("Unable to load customers. Please check your login and backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const filteredCustomers = customers.filter((customer) => {
    const searchableText = [
      customer.customer_id,
      customer.name,
      customer.phone,
      customer.location,
      customer.type,
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchableText.includes(searchTerm.toLowerCase());

    const matchesType =
      selectedType === "All Types" || customer.type === selectedType;

    return matchesSearch && matchesType;
  });

  const distributorCount = customers.filter(
    (customer) => customer.type === "Distributor"
  ).length;

  const dealerCount = customers.filter(
    (customer) => customer.type === "Dealer"
  ).length;

  const retailerCount = customers.filter(
    (customer) => customer.type === "Retailer"
  ).length;

  const openAddForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyForm);
  };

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

    setSaving(true);

    try {
      const customerData = {
        ...formData,
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        location: formData.location.trim(),
      };

      if (editingId !== null) {
        await axios.patch(
          `${API_URL}${editingId}/`,
          customerData,
          getAuthConfig()
        );

        alert("Customer updated successfully!");
      } else {
        const nextNumber =
          customers.reduce((max, customer) => {
            const number = parseInt(
              String(customer.customer_id || "").replace("CUS-", ""),
              10
            );

            return Math.max(max, number || 0);
          }, 0) + 1;

        const newCustomerData = {
          ...customerData,
          customer_id: `CUS-${String(nextNumber).padStart(3, "0")}`,
        };

        await axios.post(API_URL, newCustomerData, getAuthConfig());

        alert("Customer added successfully!");
      }

      closeForm();
      await fetchCustomers();
    } catch (error) {
      console.error("Error saving customer:", error.response?.data || error);

      const errorMessage = error.response?.data
        ? JSON.stringify(error.response.data)
        : "Please check whether the backend server is running.";

      alert(`Could not save customer.\n${errorMessage}`);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (customer) => {
    setEditingId(customer.id);

    setFormData({
      name: customer.name || "",
      type: customer.type || "Dealer",
      phone: customer.phone || "",
      location: customer.location || "",
    });

    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this customer?")) {
      return;
    }

    try {
      await axios.delete(`${API_URL}${id}/`, getAuthConfig());
      alert("Customer deleted successfully!");
      await fetchCustomers();
    } catch (error) {
      console.error("Error deleting customer:", error.response?.data || error);
      alert("Could not delete customer. Please try again.");
    }
  };

  const getTypeClass = (type) => {
    return String(type || "other").toLowerCase();
  };

  return (
    <div className="customers-v2-page">
      <style>{`
        .customers-v2-page {
          width: 100%;
          min-height: 100%;
          color: #24352a;
        }

        .customers-v2-page * {
          box-sizing: border-box;
        }

        .customers-v2-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 27px;
        }

        .customers-v2-title-row {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .customers-v2-title-icon {
          width: 46px;
          height: 46px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          color: #167347;
          background: #e8f5ed;
        }

        .customers-v2-heading h1 {
          margin: 0;
          color: #20382a;
          font-size: 27px;
          font-weight: 750;
          letter-spacing: -0.6px;
        }

        .customers-v2-heading p {
          margin: 8px 0 0;
          color: #829087;
          font-size: 13px;
        }

        .customers-v2-add-btn {
          min-height: 43px;
          padding: 0 18px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          border: none;
          border-radius: 9px;
          background: #167347;
          color: white;
          font-size: 13px;
          font-weight: 650;
          cursor: pointer;
          transition: 0.2s ease;
          white-space: nowrap;
        }

        .customers-v2-add-btn:hover {
          background: #105b38;
          transform: translateY(-1px);
          box-shadow: 0 5px 13px rgba(22, 115, 71, 0.18);
        }

        .customers-v2-summary {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 23px;
        }

        .customers-v2-stat-card {
          min-width: 0;
          padding: 19px;
          border: 1px solid #e8eee9;
          border-radius: 13px;
          background: #ffffff;
          box-shadow: 0 2px 9px rgba(28, 53, 36, 0.035);
        }

        .customers-v2-stat-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
        }

        .customers-v2-stat-top > span {
          color: #78877e;
          font-size: 12px;
          font-weight: 550;
        }

        .customers-v2-stat-icon {
          width: 36px;
          height: 36px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          flex-shrink: 0;
        }

        .customers-v2-stat-icon.purple {
          color: #7656bd;
          background: #f0eaff;
        }

        .customers-v2-stat-icon.green {
          color: #168653;
          background: #e6f6ec;
        }

        .customers-v2-stat-icon.orange {
          color: #c47a27;
          background: #fff3e3;
        }

        .customers-v2-stat-icon.blue {
          color: #3979ba;
          background: #e9f2fc;
        }

        .customers-v2-stat-card h2 {
          margin: 13px 0 5px;
          color: #25382c;
          font-size: 27px;
          font-weight: 750;
        }

        .customers-v2-stat-card p {
          margin: 0;
          color: #9aa59e;
          font-size: 11px;
        }

        .customers-v2-panel {
          overflow: hidden;
          border: 1px solid #e8eee9;
          border-radius: 13px;
          background: #ffffff;
          box-shadow: 0 2px 9px rgba(28, 53, 36, 0.035);
        }

        .customers-v2-panel-heading {
          padding: 20px 22px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          border-bottom: 1px solid #edf1ed;
        }

        .customers-v2-panel-heading h3 {
          margin: 0;
          color: #293d30;
          font-size: 15px;
          font-weight: 700;
        }

        .customers-v2-panel-heading p {
          margin: 5px 0 0;
          color: #97a39b;
          font-size: 11px;
        }

        .customers-v2-count {
          padding: 6px 11px;
          border-radius: 20px;
          background: #edf7f0;
          color: #167347;
          font-size: 11px;
          font-weight: 650;
          white-space: nowrap;
        }

        .customers-v2-toolbar {
          padding: 16px 22px;
          display: flex;
          align-items: center;
          gap: 12px;
          border-bottom: 1px solid #edf1ed;
        }

        .customers-v2-search {
          height: 41px;
          max-width: 430px;
          flex: 1;
          padding: 0 12px;
          display: flex;
          align-items: center;
          gap: 9px;
          border: 1px solid #e3eae4;
          border-radius: 8px;
          color: #87958b;
          background: #fbfcfb;
        }

        .customers-v2-search:focus-within {
          border-color: #69a987;
          box-shadow: 0 0 0 3px rgba(22, 115, 71, 0.08);
        }

        .customers-v2-search input {
          width: 100%;
          min-width: 0;
          border: none;
          outline: none;
          background: transparent;
          color: #304337;
          font-size: 12px;
        }

        .customers-v2-search input::placeholder {
          color: #a4afa7;
        }

        .customers-v2-filter {
          height: 41px;
          min-width: 150px;
          padding: 0 11px;
          display: flex;
          align-items: center;
          gap: 8px;
          border: 1px solid #e3eae4;
          border-radius: 8px;
          color: #849188;
          background: #fbfcfb;
        }

        .customers-v2-filter select {
          width: 100%;
          border: none;
          outline: none;
          background: transparent;
          color: #506056;
          font-size: 12px;
          cursor: pointer;
        }

        .customers-v2-table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        .customers-v2-table {
          width: 100%;
          min-width: 760px;
          border-collapse: collapse;
          text-align: left;
        }

        .customers-v2-table thead th {
          padding: 14px 18px;
          background: #f8faf8;
          color: #7d8c82;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.45px;
          text-transform: uppercase;
          white-space: nowrap;
        }

        .customers-v2-table tbody td {
          padding: 15px 18px;
          border-bottom: 1px solid #eff2ef;
          color: #596a5f;
          font-size: 12px;
          vertical-align: middle;
        }

        .customers-v2-table tbody tr:last-child td {
          border-bottom: none;
        }

        .customers-v2-table tbody tr:hover {
          background: #fbfdfb;
        }

        .customers-v2-id {
          color: #829187 !important;
          font-weight: 650;
          white-space: nowrap;
        }

        .customers-v2-name-cell {
          display: flex;
          align-items: center;
          gap: 11px;
          color: #304437;
          font-weight: 650;
        }

        .customers-v2-avatar {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 10px;
          background: #eaf5ed;
          color: #187348;
        }

        .customers-v2-type {
          display: inline-flex;
          align-items: center;
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 650;
          white-space: nowrap;
        }

        .customers-v2-type.dealer {
          color: #24754c;
          background: #e8f5ec;
        }

        .customers-v2-type.distributor {
          color: #5572ad;
          background: #edf2fc;
        }

        .customers-v2-type.retailer {
          color: #b4772b;
          background: #fff4e5;
        }

        .customers-v2-contact {
          display: flex;
          align-items: center;
          gap: 7px;
          white-space: nowrap;
        }

        .customers-v2-contact svg {
          color: #9aa89e;
          flex-shrink: 0;
        }

        .customers-v2-actions {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .customers-v2-actions button {
          width: 31px;
          height: 31px;
          display: grid;
          place-items: center;
          border: 1px solid #e6ece7;
          border-radius: 8px;
          background: #ffffff;
          color: #718176;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .customers-v2-actions .edit:hover {
          color: #167347;
          border-color: #b9ddc7;
          background: #edf8f0;
        }

        .customers-v2-actions .delete:hover {
          color: #d34e4e;
          border-color: #f0c5c5;
          background: #fff0f0;
        }

        .customers-v2-empty {
          min-height: 190px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 9px;
          color: #9aa79e;
          text-align: center;
        }

        .customers-v2-empty strong {
          color: #526359;
          font-size: 13px;
        }

        .customers-v2-empty p {
          margin: 0;
          font-size: 11px;
        }

        .customers-v2-error {
          margin: 15px 22px;
          padding: 12px;
          border-radius: 8px;
          background: #fff0f0;
          color: #c34343;
          font-size: 12px;
        }

        /* Modal */

        .customers-v2-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          padding: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(12, 25, 17, 0.55);
          backdrop-filter: blur(4px);
        }

        .customers-v2-modal {
          width: 100%;
          max-width: 490px;
          max-height: 90vh;
          overflow-y: auto;
          border-radius: 16px;
          background: #ffffff;
          box-shadow: 0 20px 65px rgba(0, 0, 0, 0.2);
        }

        .customers-v2-modal-heading {
          padding: 22px 24px;
          display: flex;
          align-items: center;
          gap: 13px;
          border-bottom: 1px solid #edf1ed;
        }

        .customers-v2-modal-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 12px;
          background: #e8f5ed;
          color: #167347;
        }

        .customers-v2-modal-heading h2 {
          margin: 0;
          color: #263a2d;
          font-size: 18px;
        }

        .customers-v2-modal-heading p {
          margin: 5px 0 0;
          color: #92a097;
          font-size: 11px;
        }

        .customers-v2-close {
          width: 34px;
          height: 34px;
          margin-left: auto;
          display: grid;
          place-items: center;
          border: none;
          border-radius: 8px;
          background: #f1f4f1;
          color: #718075;
          cursor: pointer;
        }

        .customers-v2-close:hover {
          background: #e8eeee;
        }

        .customers-v2-form {
          padding: 22px 24px 24px;
        }

        .customers-v2-field {
          margin-bottom: 17px;
        }

        .customers-v2-field label {
          display: block;
          margin-bottom: 7px;
          color: #45584b;
          font-size: 12px;
          font-weight: 650;
        }

        .customers-v2-field input,
        .customers-v2-field select {
          width: 100%;
          height: 43px;
          padding: 0 12px;
          border: 1px solid #e0e8e1;
          border-radius: 8px;
          outline: none;
          background: #fbfcfb;
          color: #304337;
          font-size: 12px;
        }

        .customers-v2-field input:focus,
        .customers-v2-field select:focus {
          border-color: #69a987;
          box-shadow: 0 0 0 3px rgba(22, 115, 71, 0.08);
        }

        .customers-v2-form-actions {
          margin-top: 24px;
          display: flex;
          justify-content: flex-end;
          gap: 10px;
        }

        .customers-v2-cancel,
        .customers-v2-save {
          min-width: 110px;
          height: 41px;
          padding: 0 16px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 650;
          cursor: pointer;
        }

        .customers-v2-cancel {
          border: 1px solid #e1e8e2;
          background: #ffffff;
          color: #68776d;
        }

        .customers-v2-save {
          border: none;
          background: #167347;
          color: #ffffff;
        }

        .customers-v2-save:hover {
          background: #105b38;
        }

        .customers-v2-save:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        /* Dark mode */

        .app.dark-mode .customers-v2-page {
          color: #e5eee7;
        }

        .app.dark-mode .customers-v2-heading h1,
        .app.dark-mode .customers-v2-stat-card h2,
        .app.dark-mode .customers-v2-panel-heading h3,
        .app.dark-mode .customers-v2-name-cell {
          color: #e5eee7;
        }

        .app.dark-mode .customers-v2-title-icon,
        .app.dark-mode .customers-v2-stat-icon,
        .app.dark-mode .customers-v2-avatar {
          background: #294536;
          color: #a9d8b5;
        }

        .app.dark-mode .customers-v2-stat-card,
        .app.dark-mode .customers-v2-panel {
          background: #1d2c23;
          border-color: #34483b;
          box-shadow: none;
        }

        .app.dark-mode .customers-v2-panel-heading,
        .app.dark-mode .customers-v2-toolbar {
          border-color: #34483b;
        }

        .app.dark-mode .customers-v2-count {
          background: #294536;
          color: #a9d8b5;
        }

        .app.dark-mode .customers-v2-search,
        .app.dark-mode .customers-v2-filter {
          background: #142019;
          border-color: #405647;
          color: #a5b5a9;
        }

        .app.dark-mode .customers-v2-search input,
        .app.dark-mode .customers-v2-filter select {
          color: #e5eee7;
        }

        .app.dark-mode .customers-v2-table thead th {
          background: #142019;
          color: #a5b5a9;
        }

        .app.dark-mode .customers-v2-table tbody td {
          color: #c5d3c9;
          border-color: #34483b;
        }

        .app.dark-mode .customers-v2-table tbody tr:hover {
          background: #263b2e;
        }

        .app.dark-mode .customers-v2-id {
          color: #a5b5a9 !important;
        }

        .app.dark-mode .customers-v2-actions button {
          background: #294536;
          border-color: #405647;
          color: #c5d3c9;
        }

        .app.dark-mode .customers-v2-modal {
          background: #1d2c23;
        }

        .app.dark-mode .customers-v2-modal-heading {
          border-color: #34483b;
        }

        .app.dark-mode .customers-v2-modal-heading h2 {
          color: #e5eee7;
        }

        .app.dark-mode .customers-v2-field label {
          color: #c5d3c9;
        }

        .app.dark-mode .customers-v2-field input,
        .app.dark-mode .customers-v2-field select {
          background: #142019;
          border-color: #405647;
          color: #e5eee7;
        }

        .app.dark-mode .customers-v2-close,
        .app.dark-mode .customers-v2-cancel {
          background: #294536;
          border-color: #405647;
          color: #e5eee7;
        }

        .app.dark-mode .customers-v2-empty strong {
          color: #d5e2d8;
        }

        @media (max-width: 1000px) {
          .customers-v2-summary {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 650px) {
          .customers-v2-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .customers-v2-add-btn {
            width: 100%;
          }

          .customers-v2-panel-heading {
            padding: 17px;
          }

          .customers-v2-toolbar {
            padding: 14px 17px;
            flex-direction: column;
            align-items: stretch;
          }

          .customers-v2-search {
            max-width: none;
            flex: auto;
          }

          .customers-v2-filter {
            width: 100%;
          }

          .customers-v2-summary {
            gap: 10px;
          }

          .customers-v2-stat-card {
            padding: 14px;
          }

          .customers-v2-stat-card h2 {
            font-size: 23px;
          }

          .customers-v2-modal-heading,
          .customers-v2-form {
            padding-left: 17px;
            padding-right: 17px;
          }
        }

        @media (max-width: 380px) {
          .customers-v2-summary {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* Page Heading */}
      <div className="customers-v2-heading">
        <div>
          <div className="customers-v2-title-row">
            <div className="customers-v2-title-icon">
              <Users size={23} />
            </div>
            <h1>Customers</h1>
          </div>

          <p>Manage dealers, distributors and retailers.</p>
        </div>

        <button className="customers-v2-add-btn" onClick={openAddForm}>
          <Plus size={18} />
          Add Customer
        </button>
      </div>

      {/* Summary Cards */}
      <div className="customers-v2-summary">
        <div className="customers-v2-stat-card">
          <div className="customers-v2-stat-top">
            <span>Total Customers</span>
            <div className="customers-v2-stat-icon purple">
              <Users size={19} />
            </div>
          </div>
          <h2>{customers.length}</h2>
          <p>Registered customers</p>
        </div>

        <div className="customers-v2-stat-card">
          <div className="customers-v2-stat-top">
            <span>Distributors</span>
            <div className="customers-v2-stat-icon blue">
              <Building2 size={19} />
            </div>
          </div>
          <h2>{distributorCount}</h2>
          <p>Distribution partners</p>
        </div>

        <div className="customers-v2-stat-card">
          <div className="customers-v2-stat-top">
            <span>Dealers</span>
            <div className="customers-v2-stat-icon green">
              <Store size={19} />
            </div>
          </div>
          <h2>{dealerCount}</h2>
          <p>Registered dealers</p>
        </div>

        <div className="customers-v2-stat-card">
          <div className="customers-v2-stat-top">
            <span>Retailers</span>
            <div className="customers-v2-stat-icon orange">
              <UserRound size={19} />
            </div>
          </div>
          <h2>{retailerCount}</h2>
          <p>Retail partners</p>
        </div>
      </div>

      {/* Customer Table */}
      <div className="customers-v2-panel">
        <div className="customers-v2-panel-heading">
          <div>
            <h3>Customer Directory</h3>
            <p>View and manage your customer information.</p>
          </div>

          <span className="customers-v2-count">
            {filteredCustomers.length} customers
          </span>
        </div>

        {/* Search and Filter */}
        <div className="customers-v2-toolbar">
          <div className="customers-v2-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search by name, ID, phone or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                style={{
                  border: "none",
                  background: "transparent",
                  color: "inherit",
                  cursor: "pointer",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="customers-v2-filter">
            <ChevronDown size={16} />
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              <option>All Types</option>
              <option>Distributor</option>
              <option>Dealer</option>
              <option>Retailer</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="customers-v2-error" role="alert">
            {error}
            <button
              type="button"
              onClick={fetchCustomers}
              style={{
                marginLeft: "10px",
                border: "none",
                background: "transparent",
                color: "inherit",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <RefreshCw size={13} /> Retry
            </button>
          </div>
        )}

        {/* Customer Table */}
        <div className="customers-v2-table-wrap">
          <table className="customers-v2-table">
            <thead>
              <tr>
                <th>Customer ID</th>
                <th>Customer Name</th>
                <th>Customer Type</th>
                <th>Phone Number</th>
                <th>Location</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6">
                    <div className="customers-v2-empty">
                      <RefreshCw size={25} />
                      <strong>Loading customers...</strong>
                    </div>
                  </td>
                </tr>
              ) : (
                <>
                  {filteredCustomers.map((customer) => (
                    <tr key={customer.id}>
                      <td className="customers-v2-id">
                        {customer.customer_id}
                      </td>

                      <td>
                        <div className="customers-v2-name-cell">
                          <div className="customers-v2-avatar">
                            <UserRound size={17} />
                          </div>
                          {customer.name}
                        </div>
                      </td>

                      <td>
                        <span
                          className={`customers-v2-type ${getTypeClass(
                            customer.type
                          )}`}
                        >
                          {customer.type}
                        </span>
                      </td>

                      <td>
                        <div className="customers-v2-contact">
                          <Phone size={14} />
                          {customer.phone}
                        </div>
                      </td>

                      <td>
                        <div className="customers-v2-contact">
                          <MapPin size={14} />
                          {customer.location}
                        </div>
                      </td>

                      <td>
                        <div className="customers-v2-actions">
                          <button
                            type="button"
                            className="edit"
                            onClick={() => handleEdit(customer)}
                            aria-label={`Edit ${customer.name}`}
                            title="Edit customer"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            className="delete"
                            onClick={() => handleDelete(customer.id)}
                            aria-label={`Delete ${customer.name}`}
                            title="Delete customer"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredCustomers.length === 0 && (
                    <tr>
                      <td colSpan="6">
                        <div className="customers-v2-empty">
                          <Users size={35} />
                          <strong>No customers found</strong>
                          <p>
                            Try another search term or change the customer
                            type filter.
                          </p>
                        </div>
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
        <div
          className="customers-v2-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeForm();
          }}
        >
          <div className="customers-v2-modal">
            <div className="customers-v2-modal-heading">
              <div className="customers-v2-modal-icon">
                {editingId !== null ? (
                  <Pencil size={21} />
                ) : (
                  <UserPlus size={21} />
                )}
              </div>

              <div>
                <h2>
                  {editingId !== null ? "Edit Customer" : "Add New Customer"}
                </h2>
                <p>Enter the customer information below.</p>
              </div>

              <button
                type="button"
                className="customers-v2-close"
                onClick={closeForm}
                aria-label="Close customer form"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="customers-v2-form">
              <div className="customers-v2-field">
                <label>Customer Name</label>
                <input
                  required
                  maxLength="150"
                  placeholder="Enter customer name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value,
                    })
                  }
                />
              </div>

              <div className="customers-v2-field">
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
              </div>

              <div className="customers-v2-field">
                <label>Phone Number</label>
                <input
                  required
                  type="tel"
                  maxLength="20"
                  placeholder="Enter phone number"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      phone: e.target.value,
                    })
                  }
                />
              </div>

              <div className="customers-v2-field">
                <label>Location</label>
                <input
                  required
                  maxLength="150"
                  placeholder="Enter city or district"
                  value={formData.location}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      location: e.target.value,
                    })
                  }
                />
              </div>

              <div className="customers-v2-form-actions">
                <button
                  type="button"
                  className="customers-v2-cancel"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="customers-v2-save"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                    ? "Update Customer"
                    : "Save Customer"}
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
