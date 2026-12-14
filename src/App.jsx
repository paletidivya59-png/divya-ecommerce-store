
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("default");
  const [categories, setCategories] = useState([]);

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  });

  const [orderPlaced, setOrderPlaced] = useState(false);

  // Save cart
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // Fetch products
  useEffect(() => {
    fetch("https://fakestoreapi.com/products")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch");
        return res.json();
      })
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Unable to load products. Please try again.");
        setLoading(false);
      });

    fetch("https://fakestoreapi.com/products/categories")
      .then((res) => res.json())
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  // Add to cart
  const addToCart = (product) => {
    setOrderPlaced(false);

    setCart((previous) => {
      const existing = previous.find(
        (item) => item.id === product.id
      );

      if (existing) {
        return previous.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previous, { ...product, quantity: 1 }];
    });
  };

  // Increase quantity
  const increaseQuantity = (id) => {
    setCart((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  // Decrease quantity
  const decreaseQuantity = (id) => {
    setCart((previous) =>
      previous
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Remove product
  const removeItem = (id) => {
    setCart((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  // Search, category and sorting
  const filteredProducts = products
    .filter((product) => {
      const matchesSearch = product.title
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        category === "all" || product.category === category;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sort === "low") return a.price - b.price;
      if (sort === "high") return b.price - a.price;
      return 0;
    });

  // Cart count
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Grand total
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // Place order
  const placeOrder = () => {
    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    const confirmOrder = window.confirm(
      `Confirm your order?\nTotal: ₹${(total * 85).toFixed(2)}`
    );

    if (confirmOrder) {
      setCart([]);
      localStorage.removeItem("cart");
      setOrderPlaced(true);
    }
  };

  return (
    <div className="app">

      {/* Navbar */}
      <nav className="navbar">
        <h2>🛍️ Divya Store</h2>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#products">Products</a>
          <a href="#cart">🛒 Cart ({cartCount})</a>
        </div>
      </nav>

      {/* Hero */}
      <header className="hero" id="home">
        <h1>Welcome to Divya Store</h1>
        <p>Discover amazing products at great prices!</p>
        <a href="#products" className="shop-button">
          Shop Now
        </a>
      </header>

      <main className="container">

        {/* Filters */}
        <section className="filters">
          <input
            type="text"
            placeholder="🔍 Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">All Categories</option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="default">Sort By</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
        </section>

        {/* Products */}
        <section id="products">
          <h2 className="section-title">Our Products</h2>

          {loading && (
            <p className="message">Loading products...</p>
          )}

          {error && (
            <p className="error">{error}</p>
          )}

          <div className="product-grid">
            {filteredProducts.map((product) => (
              <div className="product-card" key={product.id}>

                <img
                  src={product.image}
                  alt={product.title}
                />

                <h3>{product.title}</h3>

                <p className="category">
                  {product.category}
                </p>

                <p className="price">
                  ₹{(product.price * 85).toFixed(2)}
                </p>

                <p className="rating">
                  ⭐ {product.rating.rate} / 5
                </p>

                <button
                  onClick={() => addToCart(product)}
                >
                  Add to Cart
                </button>

              </div>
            ))}
          </div>

          {!loading &&
            !error &&
            filteredProducts.length === 0 && (
              <p className="message">No products found.</p>
            )}
        </section>

        {/* Shopping Cart */}
        <section className="cart-section" id="cart">

          <h2>🛒 Shopping Cart</h2>

          {orderPlaced && (
            <div className="success-message">
              <h3>🎉 Order placed successfully!</h3>
              <p>Thank you for shopping with Divya Store.</p>
            </div>
          )}

          {cart.length === 0 ? (
            <div className="empty-cart">
              <h3>Your cart is empty!</h3>
              <p>Add some products to continue shopping.</p>
              <a href="#products">Continue Shopping</a>
            </div>
          ) : (
            <>
              {cart.map((item) => (
                <div className="cart-item" key={item.id}>

                  <img
                    src={item.image}
                    alt={item.title}
                  />

                  <div className="cart-info">
                    <h3>{item.title}</h3>

                    <p>
                      ₹{(item.price * 85).toFixed(2)}
                    </p>
                  </div>

                  <div className="quantity">
                    <button
                      onClick={() => decreaseQuantity(item.id)}
                    >
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() => increaseQuantity(item.id)}
                    >
                      +
                    </button>
                  </div>

                  <p className="item-total">
                    ₹{(
                      item.price * 85 * item.quantity
                    ).toFixed(2)}
                  </p>

                  <button
                    className="remove-button"
                    onClick={() => removeItem(item.id)}
                  >
                    Remove
                  </button>

                </div>
              ))}

              <div className="cart-summary">

                <h2>
                  Grand Total: ₹{(total * 85).toFixed(2)}
                </h2>

                <button
                  className="place-order"
                  onClick={placeOrder}
                >
                  Place Order
                </button>

              </div>
            </>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer>
        <p>
          © 2026 Divya Store | All Rights Reserved
        </p>
      </footer>

    </div>
  );
}

export default App;
