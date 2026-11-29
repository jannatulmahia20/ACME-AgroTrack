
import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Minus,
  Package,
  AlertTriangle,
  X,
  Boxes,
  CheckCircle2,
  Ban,
  Filter,
  ArrowDownToLine,
  ArrowUpFromLine,
  Wallet,
  History,
  Tag,
} from "lucide-react";

function Inventory() {
  const initialProducts = [
    {
      id: "PRD-001",
      name: "ACME Crop Guard",
      category: "Insecticide",
      stock: 150,
      price: 1250,
      reorderLevel: 20,
    },
    {
      id: "PRD-002",
      name: "ACME Green Shield",
      category: "Fungicide",
      stock: 85,
      price: 980,
      reorderLevel: 20,
    },
    {
      id: "PRD-003",
      name: "ACME Root Power",
      category: "Fertilizer",
      stock: 12,
      price: 750,
      reorderLevel: 20,
    },
    {
      id: "PRD-004",
      name: "ACME Pest Control",
      category: "Insecticide",
      stock: 0,
      price: 1100,
      reorderLevel: 20,
    },
  ];

  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem("acme_inventory");
      return saved ? JSON.parse(saved) : initialProducts;
    } catch {
      return initialProducts;
    }
  });

  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem("acme_inventory_transactions");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [transactionType, setTransactionType] = useState("Stock In");
  const [quantity, setQuantity] = useState("1");

  useEffect(() => {
    localStorage.setItem("acme_inventory", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(
      "acme_inventory_transactions",
      JSON.stringify(transactions)
    );
  }, [transactions]);

  const formatCurrency = (amount) =>
    `৳ ${Number(amount || 0).toLocaleString("en-BD")}`;

  const totalProducts = products.length;

  const totalStock = products.reduce(
    (sum, product) => sum + Number(product.stock),
    0
  );

  const lowStock = products.filter(
    (product) =>
      product.stock > 0 && product.stock <= product.reorderLevel
  ).length;

  const outOfStock = products.filter(
    (product) => product.stock === 0
  ).length;

  const inStock = products.filter(
    (product) => product.stock > product.reorderLevel
  ).length;

  const stockValue = products.reduce(
    (sum, product) =>
      sum + Number(product.stock) * Number(product.price),
    0
  );

  const getStockStatus = (product) => {
    if (product.stock === 0) return "Out of Stock";
    if (product.stock <= product.reorderLevel) return "Low Stock";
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
      `${product.id} ${product.name} ${product.category}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "All Categories" ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const openTransaction = (product, type) => {
    setSelectedProduct(product);
    setTransactionType(type);
    setQuantity("1");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedProduct(null);
    setQuantity("1");
  };

  const handleTransaction = (e) => {
    e.preventDefault();

    const amount = Number(quantity);

    if (
      !selectedProduct ||
      !Number.isInteger(amount) ||
      amount < 1
    ) {
      alert("Please enter a valid whole-number quantity.");
      return;
    }

    const currentProduct = products.find(
      (product) => product.id === selectedProduct.id
    );

    if (!currentProduct) {
      alert("Product could not be found.");
      return;
    }

    if (
      transactionType === "Stock Out" &&
      amount > currentProduct.stock
    ) {
      alert("Not enough stock available.");
      return;
    }

    setProducts((current) =>
      current.map((product) =>
        product.id === selectedProduct.id
          ? {
              ...product,
              stock:
                transactionType === "Stock In"
                  ? product.stock + amount
                  : product.stock - amount,
            }
          : product
      )
    );

    const newTransaction = {
      id: `TXN-${Date.now()}`,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      type: transactionType,
      quantity: amount,
      date: new Date().toLocaleString("en-GB"),
    };

    setTransactions((current) => [
      newTransaction,
      ...current,
    ]);

    closeModal();
  };

  return (
    <div className="inventory-v2-page">

      {/* Page Heading */}
      <div className="inventory-v2-heading">
        <div>
          <div className="inventory-v2-title-row">
            <div className="inventory-v2-title-icon">
              <Boxes size={23} />
            </div>
            <h1>Inventory Management</h1>
          </div>
          <p>Monitor stock levels, track inventory value and manage stock movements.</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="inventory-v2-summary">

        <div className="inventory-v2-stat-card">
          <div className="inventory-v2-stat-top">
            <span>Total Products</span>
            <div className="inventory-v2-stat-icon purple">
              <Boxes size={20} />
            </div>
          </div>
          <h2>{totalProducts}</h2>
          <p>Products being tracked</p>
        </div>

        <div className="inventory-v2-stat-card">
          <div className="inventory-v2-stat-top">
            <span>Total Stock Units</span>
            <div className="inventory-v2-stat-icon blue">
              <Package size={20} />
            </div>
          </div>
          <h2>{totalStock.toLocaleString("en-BD")}</h2>
          <p>Available inventory units</p>
        </div>

        <div className="inventory-v2-stat-card">
          <div className="inventory-v2-stat-top">
            <span>Low Stock</span>
            <div className="inventory-v2-stat-icon orange">
              <AlertTriangle size={20} />
            </div>
          </div>
          <h2>{lowStock}</h2>
          <p>Need restocking</p>
        </div>

        <div className="inventory-v2-stat-card">
          <div className="inventory-v2-stat-top">
            <span>Out of Stock</span>
            <div className="inventory-v2-stat-icon red">
              <Ban size={20} />
            </div>
          </div>
          <h2>{outOfStock}</h2>
          <p>Currently unavailable</p>
        </div>

      </div>

      {/* Inventory Value */}
      <div className="inventory-v2-value-card">
        <div className="inventory-v2-value-icon">
          <Wallet size={25} />
        </div>

        <div className="inventory-v2-value-content">
          <span>Total Inventory Value</span>
          <h2>{formatCurrency(stockValue)}</h2>
          <p>Calculated using current stock quantity × unit price.</p>
        </div>

        <div className="inventory-v2-value-side">
          <span>In Stock Products</span>
          <strong>{inStock}</strong>
        </div>
      </div>

      {/* Stock Overview */}
      <div className="inventory-v2-panel">

        <div className="inventory-v2-panel-heading">
          <div>
            <h3>Stock Overview</h3>
            <p>Monitor and manage available product quantities.</p>
          </div>

          <span className="inventory-v2-count">
            {filteredProducts.length} products
          </span>
        </div>

        {/* Search and Filter */}
        <div className="inventory-v2-toolbar">

          <div className="inventory-v2-search">
            <Search size={18} />
            <input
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

          <div className="inventory-v2-filter">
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

        {/* Inventory Table */}
        <div className="inventory-v2-table-wrap">
          <table className="inventory-v2-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Product ID</th>
                <th>Category</th>
                <th>Available Stock</th>
                <th>Reorder Level</th>
                <th>Status</th>
                <th>Stock Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => {
                const status = getStockStatus(product);

                return (
                  <tr key={product.id}>
                    <td>
                      <div className="inventory-v2-product-name">
                        <div className="inventory-v2-product-icon">
                          <Package size={18} />
                        </div>
                        <strong>{product.name}</strong>
                      </div>
                    </td>

                    <td className="inventory-v2-id">{product.id}</td>

                    <td>
                      <span className="inventory-v2-category">
                        <Tag size={13} />
                        {product.category}
                      </span>
                    </td>

                    <td>
                      <strong className="inventory-v2-stock-number">
                        {product.stock}
                      </strong>
                      <span className="inventory-v2-stock-unit"> units</span>
                    </td>

                    <td className="inventory-v2-reorder">
                      {product.reorderLevel} units
                    </td>

                    <td>
                      <span className={`inventory-v2-status ${status.toLowerCase().replaceAll(" ", "-")}`}>
                        <span className="inventory-v2-status-dot"></span>
                        {status}
                      </span>
                    </td>

                    <td>
                      <div className="inventory-v2-actions">
                        <button
                          type="button"
                          className="inventory-v2-stock-in"
                          title="Stock In"
                          aria-label={`Stock in ${product.name}`}
                          onClick={() => openTransaction(product, "Stock In")}
                        >
                          <Plus size={17} />
                        </button>

                        <button
                          type="button"
                          className="inventory-v2-stock-out"
                          title="Stock Out"
                          aria-label={`Stock out ${product.name}`}
                          disabled={product.stock === 0}
                          onClick={() => openTransaction(product, "Stock Out")}
                        >
                          <Minus size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="7">
                    <div className="inventory-v2-empty">
                      <Package size={34} />
                      <strong>No products found</strong>
                      <p>Try changing your search or category filter.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="inventory-v2-panel inventory-v2-transactions">

        <div className="inventory-v2-panel-heading">
          <div className="inventory-v2-history-title">
            <div className="inventory-v2-history-icon">
              <History size={20} />
            </div>
            <div>
              <h3>Recent Stock Transactions</h3>
              <p>History of stock-in and stock-out activities.</p>
            </div>
          </div>

          <span className="inventory-v2-count">
            {transactions.length} transactions
          </span>
        </div>

        <div className="inventory-v2-table-wrap">
          <table className="inventory-v2-table inventory-v2-transaction-table">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Product</th>
                <th>Transaction Type</th>
                <th>Quantity</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td className="inventory-v2-id">{transaction.id}</td>

                  <td>
                    <div className="inventory-v2-product-name">
                      <div className="inventory-v2-product-icon">
                        <Package size={17} />
                      </div>
                      <strong>{transaction.productName}</strong>
                    </div>
                  </td>

                  <td>
                    <span className={`inventory-v2-transaction-type ${transaction.type === "Stock In" ? "stock-in" : "stock-out"}`}>
                      {transaction.type === "Stock In" ? (
                        <ArrowDownToLine size={14} />
                      ) : (
                        <ArrowUpFromLine size={14} />
                      )}
                      {transaction.type}
                    </span>
                  </td>

                  <td>
                    <strong className="inventory-v2-stock-number">
                      {transaction.quantity}
                    </strong>
                    <span className="inventory-v2-stock-unit"> units</span>
                  </td>

                  <td className="inventory-v2-date">{transaction.date}</td>
                </tr>
              ))}

              {transactions.length === 0 && (
                <tr>
                  <td colSpan="5">
                    <div className="inventory-v2-empty">
                      <History size={34} />
                      <strong>No transactions yet</strong>
                      <p>Your stock movements will appear here.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Transaction Modal */}
      {showModal && selectedProduct && (
        <div
          className="inventory-v2-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="inventory-v2-modal">

            <div className="inventory-v2-modal-heading">
              <div className={`inventory-v2-modal-icon ${transactionType === "Stock In" ? "stock-in" : "stock-out"}`}>
                {transactionType === "Stock In" ? (
                  <ArrowDownToLine size={22} />
                ) : (
                  <ArrowUpFromLine size={22} />
                )}
              </div>

              <div>
                <h2>{transactionType}</h2>
                <p>{selectedProduct.name}</p>
              </div>

              <button
                type="button"
                className="inventory-v2-close"
                onClick={closeModal}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleTransaction} className="inventory-v2-form">

              <div className="inventory-v2-field">
                <label>Product ID</label>
                <input value={selectedProduct.id} readOnly />
              </div>

              <div className="inventory-v2-field">
                <label>Current Available Stock</label>
                <input value={`${selectedProduct.stock} units`} readOnly />
              </div>

              <div className="inventory-v2-field">
                <label>Transaction Quantity</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  autoFocus
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="Enter quantity"
                />
              </div>

              {transactionType === "Stock Out" && (
                <p className="inventory-v2-modal-note">
                  Maximum quantity available: {selectedProduct.stock} units.
                </p>
              )}

              <div className="inventory-v2-modal-actions">
                <button
                  type="button"
                  className="inventory-v2-cancel"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inventory-v2-confirm"
                >
                  Confirm {transactionType}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Inventory;
