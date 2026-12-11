
import { useState, useEffect } from "react";
import axios from "axios";
import {
  Package, Search, Plus, Pencil, Trash2, X,
  Boxes, CheckCircle2, AlertTriangle, Ban,
  Filter, Tag
} from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api"}/products/`;

// JWT authentication configuration
const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
  },
});

function Products() {
  const [products, setProducts] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const emptyForm = {
    product_id: "",
    name: "",
    category: "Insecticide",
    price: "",
    stock: "",
  };

  const [formData, setFormData] = useState(emptyForm);

  // Fetch products from Django API
  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, getAuthConfig());
      setProducts(response.data);
    } catch (error) {
      console.error(
        "Error loading products:",
        error.response?.data || error
      );

      setError(
        "Unable to load products. Please check your login and backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const getStatus = (stock) => {
    if (stock === 0) return "Out of Stock";
    if (stock <= 20) return "Low Stock";
    return "In Stock";
  };

  const categories = [
    "All Categories",
    "Insecticide",
    "Fungicide",
    "Herbicide",
    "Fertilizer",
    "Other",
  ];

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      `${product.name} ${product.category} ${product.product_id}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "All Categories" ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const inStock = products.filter(
    (p) => getStatus(p.stock) === "In Stock"
  ).length;

  const lowStock = products.filter(
    (p) => getStatus(p.stock) === "Low Stock"
  ).length;

  const outOfStock = products.filter(
    (p) => getStatus(p.stock) === "Out of Stock"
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

  // Convert Django validation errors into readable messages
  const getErrorMessage = (error) => {
    const data = error.response?.data;

    if (!data) {
      return "Something went wrong. Please check your connection and try again.";
    }

    if (typeof data === "string") {
      return data;
    }

    return Object.entries(data)
      .map(([field, messages]) => {
        const message = Array.isArray(messages)
          ? messages.join(", ")
          : messages;

        return `${field}: ${message}`;
      })
      .join("\n");
  };

  // Add or update product through Django API
  const handleSubmit = async (e) => {
    e.preventDefault();

    const price = Number(formData.price);
    const stock = Number(formData.stock);

    if (
      !formData.product_id.trim() ||
      !formData.name.trim() ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      alert(
        "Please enter a valid Product ID, product name, positive price and non-negative whole-number stock."
      );
      return;
    }

    const productData = {
      product_id: formData.product_id.trim(),
      name: formData.name.trim(),
      category: formData.category,
      price: price.toFixed(2),
      stock: stock,
    };

    try {
      setError("");

      if (editingId !== null) {
        // Update product
        await axios.put(
          `${API_URL}${editingId}/`,
          productData,
          getAuthConfig()
        );

        alert("Product updated successfully!");
      } else {
        // Add product
        await axios.post(
          API_URL,
          productData,
          getAuthConfig()
        );

        alert("Product added successfully!");
      }

      closeForm();
      await loadProducts();

    } catch (error) {
      console.error(
        "Error saving product:",
        error.response?.data || error
      );

      alert(getErrorMessage(error));
    }
  };

  // Open edit form
  const handleEdit = (product) => {
    setEditingId(product.id);

    setFormData({
      product_id: product.product_id,
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
    });

    setShowForm(true);
  };

  // Delete product through Django API
  const handleDelete = async (id) => {
    if (
      window.confirm("Are you sure you want to delete this product?")
    ) {
      try {
        setError("");

        await axios.delete(
          `${API_URL}${id}/`,
          getAuthConfig()
        );

        alert("Product deleted successfully!");

        await loadProducts();

      } catch (error) {
        console.error(
          "Error deleting product:",
          error.response?.data || error
        );

        alert(getErrorMessage(error));
      }
    }
  };

  return (
    <div className="products-v2-page">

      {/* Page Heading */}
      <div className="products-v2-heading">
        <div>
          <div className="products-v2-title-row">
            <div className="products-v2-title-icon">
              <Package size={23} />
            </div>
            <h1>Products</h1>
          </div>

          <p>
            Manage your product catalogue and monitor stock availability.
          </p>
        </div>

        <button
          className="products-v2-add-btn"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {/* Summary Cards */}
      <div className="products-v2-summary">

        <div className="products-v2-stat-card">
          <div className="products-v2-stat-top">
            <span>Total Products</span>
            <div className="products-v2-stat-icon purple">
              <Boxes size={20} />
            </div>
          </div>
          <h2>{products.length}</h2>
          <p>Products in catalogue</p>
        </div>

        <div className="products-v2-stat-card">
          <div className="products-v2-stat-top">
            <span>In Stock</span>
            <div className="products-v2-stat-icon green">
              <CheckCircle2 size={20} />
            </div>
          </div>
          <h2>{inStock}</h2>
          <p>Available products</p>
        </div>

        <div className="products-v2-stat-card">
          <div className="products-v2-stat-top">
            <span>Low Stock</span>
            <div className="products-v2-stat-icon orange">
              <AlertTriangle size={20} />
            </div>
          </div>
          <h2>{lowStock}</h2>
          <p>Need restocking</p>
        </div>

        <div className="products-v2-stat-card">
          <div className="products-v2-stat-top">
            <span>Out of Stock</span>
            <div className="products-v2-stat-icon red">
              <Ban size={20} />
            </div>
          </div>
          <h2>{outOfStock}</h2>
          <p>Currently unavailable</p>
        </div>

      </div>

      {/* Product Table */}
      <div className="products-v2-panel">

        <div className="products-v2-panel-heading">
          <div>
            <h3>Product Catalogue</h3>
            <p>View, search and manage your products.</p>
          </div>

          <span className="products-v2-count">
            {filteredProducts.length} products
          </span>
        </div>

        {/* Search and Filter */}
        <div className="products-v2-toolbar">

          <div className="products-v2-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search by name, ID or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="products-v2-filter">
            <Filter size={17} />

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* Error Message */}
        {error && (
          <p
            role="alert"
            style={{ color: "red", padding: "12px" }}
          >
            {error}
          </p>
        )}

        {/* Table */}
        <div className="products-v2-table-wrap">
          <table className="products-v2-table">

            <thead>
              <tr>
                <th>Product</th>
                <th>Product ID</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock Quantity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="7">
                    <div className="products-v2-empty">
                      Loading products...
                    </div>
                  </td>
                </tr>
              ) : (
                <>
                  {filteredProducts.map((product) => {
                    const status = getStatus(product.stock);

                    return (
                      <tr key={product.id}>

                        <td>
                          <div className="products-v2-product-name">
                            <div className="products-v2-product-icon">
                              <Package size={18} />
                            </div>
                            <strong>{product.name}</strong>
                          </div>
                        </td>

                        <td className="products-v2-id">
                          {product.product_id}
                        </td>

                        <td>
                          <span className="products-v2-category">
                            <Tag size={13} />
                            {product.category}
                          </span>
                        </td>

                        <td className="products-v2-price">
                          ৳ {Number(product.price).toLocaleString("en-BD")}
                        </td>

                        <td>
                          <strong className="products-v2-stock-number">
                            {product.stock}
                          </strong>
                          <span className="products-v2-stock-unit">
                            {" "}units
                          </span>
                        </td>

                        <td>
                          <span
                            className={`products-v2-status ${status
                              .toLowerCase()
                              .replaceAll(" ", "-")}`}
                          >
                            <span className="products-v2-status-dot"></span>
                            {status}
                          </span>
                        </td>

                        <td>
                          <div className="products-v2-actions">

                            <button
                              type="button"
                              className="products-v2-edit"
                              onClick={() => handleEdit(product)}
                              aria-label={`Edit ${product.name}`}
                              title="Edit product"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              type="button"
                              className="products-v2-delete"
                              onClick={() => handleDelete(product.id)}
                              aria-label={`Delete ${product.name}`}
                              title="Delete product"
                            >
                              <Trash2 size={16} />
                            </button>

                          </div>
                        </td>

                      </tr>
                    );
                  })}

                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan="7">
                        <div className="products-v2-empty">
                          <Package size={34} />
                          <strong>No products found</strong>
                          <p>
                            Try changing your search or category filter.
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

      {/* Add/Edit Product Modal */}
      {showForm && (
        <div
          className="products-v2-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeForm();
          }}
        >
          <div className="products-v2-modal">

            <div className="products-v2-modal-heading">

              <div className="products-v2-modal-icon">
                <Package size={22} />
              </div>

              <div>
                <h2>
                  {editingId !== null ? "Edit Product" : "Add New Product"}
                </h2>
                <p>Enter the product details below.</p>
              </div>

              <button
                type="button"
                className="products-v2-close"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={20} />
              </button>

            </div>

            <form
              onSubmit={handleSubmit}
              className="products-v2-form"
            >

              {/* Product ID */}
              <div className="products-v2-field">
                <label>Product ID</label>

                <input
                  required
                  maxLength="20"
                  placeholder="e.g. ACM002"
                  value={formData.product_id}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      product_id: e.target.value
                    })
                  }
                />
              </div>

              {/* Product Name */}
              <div className="products-v2-field">
                <label>Product Name</label>

                <input
                  required
                  maxLength="150"
                  placeholder="e.g. ACME Crop Guard"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value
                    })
                  }
                />
              </div>

              {/* Category */}
              <div className="products-v2-field">
                <label>Product Category</label>

                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      category: e.target.value
                    })
                  }
                >
                  <option>Insecticide</option>
                  <option>Fungicide</option>
                  <option>Herbicide</option>
                  <option>Fertilizer</option>
                  <option>Other</option>
                </select>
              </div>

              {/* Price and Stock */}
              <div className="products-v2-form-row">

                <div className="products-v2-field">
                  <label>Price (BDT)</label>

                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="Enter price"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price: e.target.value
                      })
                    }
                  />
                </div>

                <div className="products-v2-field">
                  <label>Stock Quantity</label>

                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    placeholder="Enter quantity"
                    value={formData.stock}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        stock: e.target.value
                      })
                    }
                  />
                </div>

              </div>

              {/* Modal Actions */}
              <div className="products-v2-modal-actions">

                <button
                  type="button"
                  className="products-v2-cancel"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="products-v2-save"
                >
                  {editingId !== null
                    ? "Update Product"
                    : "Save Product"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default Products;
