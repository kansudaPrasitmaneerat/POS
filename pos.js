const { useState, useEffect } = React;

// --- Mock Data ---
const CATEGORIES = [
    { id: 'coffee', name: 'Coffee', icon: 'Coffee' },
    { id: 'beverages', name: 'Beverages', icon: 'GlassWater' },
    { id: 'bbq', name: 'BBQ', icon: 'Flame' },
    { id: 'snacks', name: 'Snacks', icon: 'Cookie' },
    { id: 'desserts', name: 'Desserts', icon: 'Cake' },
];

const INITIAL_PRODUCTS = [
    { id: 1, name: 'Costa Coffee', price: 75, category: 'coffee', image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=300&q=80' },
    { id: 2, name: 'Mocha/Hot Chocolet', price: 90, category: 'coffee', image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?w=300&q=80' },
    { id: 3, name: 'Costa Caramel Latte Coffee', price: 55, category: 'coffee', image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=300&q=80' },
    { id: 4, name: 'Espresso', price: 45, category: 'coffee', image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=300&q=80' },
    { id: 5, name: 'Iced Americano', price: 65, category: 'beverages', image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=300&q=80' },
    { id: 6, name: 'Strawberry Smoothie', price: 85, category: 'beverages', image: 'https://i.pinimg.com/1200x/ee/fe/1b/eefe1bbde93048962c4095f12c9b0dcf.jpg' },
    { id: 7, name: 'Grilled Chicken Wing', price: 120, category: 'bbq', image: 'https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=300&q=80' },
    { id: 8, name: 'French Fries', price: 45, category: 'snacks', image: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?w=300&q=80' },
    { id: 9, name: 'cookie', price: 55, category: 'snacks', image: 'https://i.pinimg.com/1200x/4a/87/a3/4a87a3dd3bb42366735d8e4f8a71adef.jpg' },
    { id: 10, name: 'Red Velvet Cake', price: 150, category: 'desserts', image: 'https://i.pinimg.com/736x/1e/5f/43/1e5f4354b2d14cfdd152bc0d3c3fe5c5.jpg' },
    { id: 11, name: 'Milky Cake', price: 170, category: 'desserts', image: 'https://i.pinimg.com/control1/736x/ac/de/63/acde63bb309a9a66cd0a3e45af7cedc1.jpg' },
    { id: 12, name: 'BBQ Pork Ribs', price: 250, category: 'bbq', image: 'https://i.pinimg.com/control1/1200x/6b/6f/04/6b6f044b0ca21570b619f76a9334c25a.jpg' },
];

// --- Components ---

// Utility component to render Lucide icons
const Icon = ({ name, size = 24, color = 'currentColor', className = '' }) => {
    useEffect(() => {
        if (window.lucide) {
            window.lucide.createIcons();
        }
    });
    return <i data-lucide={name} width={size} height={size} stroke={color} className={className}></i>;
};

const Header = () => (
    <header className="header">
        <div className="header-left">
            <button className="menu-btn">
                <Icon name="menu" size={24} />
            </button>
            <div className="logo">POS</div>
        </div>
        <div className="header-right">
            <button className="icon-btn">
                <Icon name="bell" size={20} />
                <span className="badge"></span>
            </button>
            <button className="icon-btn">
                <Icon name="store" size={20} />
            </button>
            <button className="icon-btn">
                <Icon name="clipboard-list" size={20} />
            </button>
            <div className="user-profile">
                <span className="user-name">Adam</span>
                <img
                    src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                    alt="User Avatar"
                    className="avatar"
                />
            </div>
        </div>
    </header>
);

const ProductCard = ({ product, onAdd, isEditMode, onDelete }) => (
    <div className={`product-card ${isEditMode ? 'edit-mode' : ''}`} onClick={() => !isEditMode && onAdd(product)}>
        {isEditMode && (
            <div className="delete-badge" onClick={(e) => { e.stopPropagation(); onDelete(product); }}>
                <Icon name="minus" size={16} />
            </div>
        )}
        <div className="product-img-wrapper">
            <img src={product.image} alt={product.name} className="product-img" />
        </div>
        <h3 className="product-name">{product.name}</h3>
        <div className="product-price">฿{product.price.toLocaleString()}</div>
    </div>
);

const App = () => {
    const [activeCategory, setActiveCategory] = useState('coffee');
    const [searchQuery, setSearchQuery] = useState('');
    const [products, setProducts] = useState(INITIAL_PRODUCTS);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [productToDelete, setProductToDelete] = useState(null);
    const [newItem, setNewItem] = useState({ name: '', price: '', image: '', category: 'coffee' });
    const [cart, setCart] = useState([
        { id: 'c1', product: INITIAL_PRODUCTS[0], quantity: 2 },
        { id: 'c2', product: INITIAL_PRODUCTS[1], quantity: 2 },
        { id: 'c3', product: INITIAL_PRODUCTS[2], quantity: 2 },
    ]);
    const [discount, setDiscount] = useState(20);
    const [heldOrders, setHeldOrders] = useState([]);
    const TAX_RATE = 0.015; // 1.5%

    // Filter products based on category and search
    const filteredProducts = products.filter(p => {
        const matchesCat = p.category === activeCategory;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCat && matchesSearch;
    });

    const handleAddNewItem = () => {
        if (!newItem.name || !newItem.price) {
            alert('Please provide a menu name and price.');
            return;
        }
        const productToAdd = {
            id: Date.now(),
            name: newItem.name,
            price: Number(newItem.price),
            image: newItem.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&q=80',
            category: newItem.category
        };
        setProducts(prev => [...prev, productToAdd]);
        setIsAddModalOpen(false);
        setNewItem({ name: '', price: '', image: '', category: 'coffee' });
        setActiveCategory(newItem.category);
    };

    const handleDeleteProduct = (id) => {
        setProducts(prev => prev.filter(p => p.id !== id));
    };

    // Cart logic
    const addToCart = (product) => {
        setCart(prev => {
            const existing = prev.find(item => item.product.id === product.id);
            if (existing) {
                return prev.map(item =>
                    item.product.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }
            return [...prev, { id: Date.now().toString(), product, quantity: 1 }];
        });
    };

    const updateQuantity = (id, delta) => {
        setCart(prev => prev.map(item => {
            if (item.id === id) {
                const newQty = Math.max(1, item.quantity + delta);
                return { ...item, quantity: newQty };
            }
            return item;
        }));
    };

    const removeFromCart = (id) => {
        setCart(prev => prev.filter(item => item.id !== id));
    };

    // Hold Order Logic
    const handleHoldOrder = () => {
        if (cart.length === 0) return;
        setHeldOrders(prev => [...prev, { id: Date.now(), cart, discount }]);
        setCart([]);
        setDiscount(0); // Reset discount on clear
        setActiveCategory('held'); // Switch to Held tab
    };

    const restoreOrder = (held) => {
        // If there is an active cart, we probably want to warn or merge. 
        // For simplicity, we just replace the current cart with the held one.
        if (cart.length > 0 && !window.confirm('This will replace your current order. Continue?')) {
            return;
        }
        setCart(held.cart);
        setDiscount(held.discount);
        setHeldOrders(prev => {
            const next = prev.filter(h => h.id !== held.id);
            if (next.length === 0 && activeCategory === 'held') {
                setActiveCategory('coffee');
            }
            return next;
        });
    };

    const renderCategories = heldOrders.length > 0
        ? [{ id: 'held', name: `Held (${heldOrders.length})`, icon: 'Archive' }, ...CATEGORIES]
        : CATEGORIES;

    // Calculations
    const subTotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const discountAmount = (subTotal * discount) / 100;
    const taxableAmount = subTotal - discountAmount;
    const taxAmount = taxableAmount * TAX_RATE;
    const total = taxableAmount + taxAmount;

    return (
        <div className="app-container">
            <Header />

            <div className="main-content">
                {/* Left Side: Product Area */}
                <div className="product-area">
                    <div className="product-area-top">
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button className="add-item-btn" onClick={() => setIsAddModalOpen(true)} disabled={activeCategory === 'held'} style={{ opacity: activeCategory === 'held' ? 0.4 : 1, cursor: activeCategory === 'held' ? 'not-allowed' : 'pointer' }}>
                                <Icon name="plus" size={18} /> ADD NEW ITEM
                            </button>
                            <button className="add-item-btn" onClick={() => setIsEditMode(!isEditMode)} disabled={activeCategory === 'held'} style={{ opacity: activeCategory === 'held' ? 0.4 : 1, backgroundColor: isEditMode ? 'var(--primary-light)' : 'transparent', color: isEditMode ? 'var(--primary)' : 'var(--text-muted)' }}>
                                <Icon name={isEditMode ? "check" : "edit-2"} size={18} /> {isEditMode ? "DONE" : "EDIT MENU"}
                            </button>
                        </div>
                        <div className="search-bar">
                            <input
                                type="text"
                                className="search-input"
                                placeholder="Search items here..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <button className="search-btn">
                                <Icon name="search" size={16} />
                            </button>
                        </div>
                    </div>

                    <div className="product-grid-container">
                        {activeCategory === 'held' ? (
                            <div className="held-orders-view" style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '16px' }}>
                                {heldOrders.map((held, i) => (
                                    <div key={held.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px', backgroundColor: 'var(--panel-bg)', borderRadius: '12px', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-color)' }}>
                                        <div>
                                            <h3 style={{ marginBottom: '8px', color: 'var(--text-main)' }}>Order #{i + 1}</h3>
                                            <div style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                                                {held.cart.map(item => `${item.product.name} (x${item.quantity})`).join(', ')}
                                            </div>
                                        </div>
                                        <button style={{ padding: '10px 20px', backgroundColor: 'var(--primary)', color: 'white', borderRadius: '8px', fontWeight: '600' }} onClick={() => restoreOrder(held)}>
                                            Restore Order
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="product-grid">
                                {filteredProducts.map(product => (
                                    <ProductCard key={product.id} product={product} onAdd={addToCart} isEditMode={isEditMode} onDelete={setProductToDelete} />
                                ))}
                                {filteredProducts.length === 0 && (
                                    <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: '#888' }}>
                                        No products found.
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="category-tabs">
                        {renderCategories.map(cat => (
                            <button
                                key={cat.id}
                                className={`tab-btn ${activeCategory === cat.id ? 'active' : ''}`}
                                onClick={() => setActiveCategory(cat.id)}
                            >
                                <div style={{ width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {cat.icon === 'Archive' && <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="5" x="2" y="4" rx="1" /><path d="M4 9v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9" /><path d="M10 13h4" /></svg>}
                                    {cat.icon === 'Coffee' && <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1" /><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" /><line x1="9" x2="9" y1="2" y2="4" /><line x1="13" x2="13" y1="2" y2="4" /><line x1="17" x2="17" y1="2" y2="4" /></svg>}
                                    {cat.icon === 'GlassWater' && <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15.2 22H8.8a2 2 0 0 1-2-1.79L5 3h14l-1.81 17.21A2 2 0 0 1 15.2 22Z" /><path d="M6 12h12" /></svg>}
                                    {cat.icon === 'Flame' && <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" /></svg>}
                                    {cat.icon === 'Cookie' && <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" /><path d="M8.5 8.5v.01" /><path d="M16 15.5v.01" /><path d="M12 12v.01" /><path d="M11 17v.01" /><path d="M7 14v.01" /></svg>}
                                    {cat.icon === 'Cake' && <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8" /><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1" /><path d="M2 21h20" /><path d="M7 8v3" /><path d="M12 8v3" /><path d="M17 8v3" /><path d="M7 4h.01" /><path d="M12 4h.01" /><path d="M17 4h.01" /></svg>}
                                </div>
                                <span>{cat.name}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Right Side: Checkout Panel */}
                <div className="checkout-panel">
                    <div className="checkout-header">
                        <h2>Checkout</h2>
                    </div>

                    <div className="cart-header">
                        <span>Name</span>
                        <span>QTY</span>
                        <span>Price</span>
                    </div>

                    <div className="cart-items">
                        {cart.map(item => (
                            <div className="cart-item" key={item.id}>
                                <div className="item-info">
                                    <button className="delete-btn" onClick={() => removeFromCart(item.id)}>
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /><line x1="10" x2="10" y1="11" y2="17" /><line x1="14" x2="14" y1="11" y2="17" /></svg>
                                    </button>
                                    <span className="item-name" title={item.product.name}>{item.product.name}</span>
                                </div>
                                <div className="qty-control">
                                    <button className="qty-btn" onClick={() => updateQuantity(item.id, -1)}>
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" x2="19" y1="12" y2="12" /></svg>
                                    </button>
                                    <span className="item-qty">{item.quantity}</span>
                                    <button className="qty-btn" onClick={() => updateQuantity(item.id, 1)}>
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="5" y2="19" /><line x1="5" x2="19" y1="12" y2="12" /></svg>
                                    </button>
                                </div>
                                <div className="item-price">฿{(item.product.price * item.quantity).toLocaleString()}</div>
                            </div>
                        ))}
                        {cart.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>Cart is empty</div>
                        )}
                    </div>

                    <div className="order-summary">
                        <div className="summary-row">
                            <span>Discount (%)</span>
                            <input
                                type="number"
                                className="discount-input"
                                value={discount}
                                onChange={(e) => setDiscount(Number(e.target.value))}
                                min="0" max="100"
                            />
                        </div>
                        <div className="summary-row">
                            <span>Sub Total</span>
                            <span className="summary-val">฿{subTotal.toLocaleString()}</span>
                        </div>
                        <div className="summary-row">
                            <span>Tax <span className="tax-link">{TAX_RATE * 100}%</span></span>
                            <span className="summary-val">฿{taxAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="total-row">
                            <span>Total</span>
                            <span className="total-price">฿{total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                    </div>

                    <div className="action-buttons">
                        <div className="secondary-actions">
                            <button className="btn-cancel" onClick={() => setCart([])}>Cancel Order</button>
                            <button className="btn-hold" onClick={handleHoldOrder} disabled={cart.length === 0} style={{ opacity: cart.length === 0 ? 0.5 : 1 }}>Hold Order</button>
                        </div>
                        <button className="btn-pay" onClick={() => alert(`Payment processed for ฿${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`)} disabled={cart.length === 0} style={{ opacity: cart.length === 0 ? 0.5 : 1 }}>
                            Pay (฿{total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                        </button>
                    </div>
                </div>
            </div>

            {/* Add New Item Modal */}
            {isAddModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
                    <div style={{ backgroundColor: 'var(--panel-bg)', padding: '24px', borderRadius: '16px', width: '400px', boxShadow: 'var(--shadow-lg)' }}>
                        <h2 style={{ marginBottom: '20px', fontSize: '20px', fontWeight: '600' }}>Add New Item</h2>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>Image URL (optional)</label>
                            <input type="text" value={newItem.image} onChange={e => setNewItem({ ...newItem, image: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none', fontSize: '14px' }} placeholder="https://..." />
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>Menu Name <span style={{ color: 'red' }}>*</span></label>
                            <input type="text" value={newItem.name} onChange={e => setNewItem({ ...newItem, name: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none', fontSize: '14px' }} placeholder="e.g. Matcha Latte" />
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>Price (฿) <span style={{ color: 'red' }}>*</span></label>
                            <input type="number" value={newItem.price} onChange={e => setNewItem({ ...newItem, price: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none', fontSize: '14px' }} placeholder="e.g. 65" min="0" />
                        </div>

                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>Category</label>
                            <select value={newItem.category} onChange={e => setNewItem({ ...newItem, category: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none', fontSize: '14px', backgroundColor: 'white' }}>
                                {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>

                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                            <button style={{ padding: '12px 20px', borderRadius: '8px', border: '1px solid var(--border-color)', fontWeight: '500', color: 'var(--text-main)' }} onClick={() => setIsAddModalOpen(false)}>Cancel</button>
                            <button style={{ padding: '12px 20px', borderRadius: '8px', backgroundColor: 'var(--primary)', color: 'white', fontWeight: '600' }} onClick={handleAddNewItem}>Add Item</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Confirm Delete Modal */}
            {productToDelete && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
                    <div style={{ backgroundColor: 'var(--panel-bg)', padding: '24px', borderRadius: '16px', width: '320px', textAlign: 'center', boxShadow: 'var(--shadow-lg)' }}>
                        <div style={{ color: 'var(--danger)', marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>
                        </div>
                        <h2 style={{ marginBottom: '12px', fontSize: '18px', fontWeight: '600' }}>Delete Item</h2>
                        <p style={{ marginBottom: '24px', color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.5' }}>
                            Are you sure you want to delete <strong>{productToDelete.name}</strong>?
                        </p>
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                            <button style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', fontWeight: '500', color: 'var(--text-main)' }} onClick={() => setProductToDelete(null)}>Cancel</button>
                            <button style={{ flex: 1, padding: '12px', borderRadius: '8px', backgroundColor: 'var(--danger)', color: 'white', fontWeight: '600' }} onClick={() => { handleDeleteProduct(productToDelete.id); setProductToDelete(null); }}>Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
