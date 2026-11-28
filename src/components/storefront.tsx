"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, ChevronRight, Menu, Minus, Plus, ShoppingBag, X } from "lucide-react";

type Product = { id: string; name: string; flavour: string; price: number; description: string; image: string; colour: string };
type Cart = Record<string, number>;

const products: Product[] = [
  { id: "peri-peri", name: "Peri Peri Banana Chips", flavour: "Warm, vibrant heat", price: 199, description: "A bold, warming peri peri seasoning over thin-cut, golden banana chips.", image: "/products/peri-peri-packaging.png", colour: "#7c241e" },
  { id: "black-pepper", name: "Black Pepper Banana Chips", flavour: "Deep pepper finish", price: 199, description: "A classic peppery crunch with a warm, aromatic finish in every bite.", image: "/products/black-pepper-packaging.png", colour: "#0b3b62" },
];

export function Storefront({ initialView = "home" }: { initialView?: "home" | "shop" | "cart" }) {
  const [view, setView] = useState(initialView);
  const [cart, setCart] = useState<Cart>({});
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { setCart(JSON.parse(localStorage.getItem("crispala-cart") || "{}")); }, []);
  useEffect(() => { localStorage.setItem("crispala-cart", JSON.stringify(cart)); }, [cart]);
  const itemCount = Object.values(cart).reduce((total, quantity) => total + quantity, 0);
  const total = products.reduce((sum, product) => sum + product.price * (cart[product.id] || 0), 0);
  const changeCart = (id: string, amount: number) => setCart(current => {
    const next = Math.max(0, (current[id] || 0) + amount);
    return { ...current, [id]: next };
  });
  const show = (next: "home" | "shop" | "cart") => { setView(next); setMenuOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); };

  return <main>
    <header className="nav"><button className="wordmark" onClick={() => show("home")}>CRISPALA <span>BANANA CHIPS</span></button><nav><button onClick={() => show("home")}>Home</button><button onClick={() => show("shop")}>Shop</button><a href="/track-order">Track order</a><a href="/account">My account</a><a href="#contact">Contact</a></nav><a className="sign-in" href="/login">Sign in</a><button className="cart-button" onClick={() => show("cart")}><ShoppingBag size={18} /> Cart <b>{itemCount}</b></button><button className="menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>{menuOpen && <div className="mobile-nav"><button onClick={() => show("home")}>Home</button><button onClick={() => show("shop")}>Shop</button><a href="/track-order">Track order</a><a href="/account">My account</a><a className="sign-in" href="/login">Sign in</a><button onClick={() => show("cart")}>Cart ({itemCount})</button></div>}</header>
    {view === "home" && <Home onShop={() => show("shop")} onAdd={(id) => changeCart(id, 1)} />}
    {view === "shop" && <Shop onAdd={(id) => changeCart(id, 1)} cart={cart} onChange={changeCart} />}
    {view === "cart" && <CartView cart={cart} total={total} onChange={changeCart} onContinue={() => show("shop")} />}
  </main>;
}

function Home({ onShop, onAdd }: { onShop: () => void; onAdd: (id: string) => void }) {
  return <><section className="hero"><div className="hero-copy"><p className="eyebrow">PREMIUM BANANA CHIPS · INDIA</p><h1>The Ultimate<br /><em>Crunch.</em></h1><p className="lede">Thin-cut banana chips, packed in a premium jar and seasoned for the kind of crunch you remember.</p><div className="actions"><button className="gold" onClick={onShop}>Shop the collection <ArrowRight size={17} /></button><a className="quiet" href="#flavours">Explore flavours <ChevronRight size={17} /></a></div><div className="facts"><span>85g net weight</span><span>500ml PET jar</span><span>UPI & COD</span></div></div><div className="hero-art"><div className="gold-orbit"></div><img src="/products/peri-peri-packaging.png" alt="CRISPALA Peri Peri banana chips jar" /></div></section>
  <section id="flavours" className="collection"><p className="eyebrow">THE COLLECTION</p><h2>Two flavours. One<br />unmistakable crunch.</h2><div className="product-grid">{products.map(product => <ProductCard key={product.id} product={product} onAdd={() => onAdd(product.id)} />)}</div></section>
  <section id="story" className="story"><div><p className="eyebrow">WHY CRISPALA</p><h2>Packed fresh,<br />made to be seen.</h2><p>Every jar keeps the focus on what matters: golden, crisp banana chips and flavours that do not hold back.</p></div><ul><li><Check /> Transparent premium jar</li><li><Check /> Bold Peri Peri and Black Pepper flavours</li><li><Check /> Ships across India</li><li><Check /> Secure UPI or Cash on Delivery</li></ul></section>
  <section id="contact" className="contact"><img src="/brand-card.png" alt="CRISPALA business card" /><div><p className="eyebrow">ORDER WITH CONFIDENCE</p><h2>Made for the<br /><em>crunch lovers.</em></h2><p>Questions about an order or wholesale availability? We are here to help.</p><a href="mailto:crispala873@gmail.com">crispala873@gmail.com</a><a href="tel:+918902027484">+91 8902027484</a></div></section>
  <Footer /></>;
}

function ProductCard({ product, onAdd }: { product: Product; onAdd: () => void }) { return <article className="product-card"><div className="product-image" style={{ background: product.colour }}><img src={product.image} alt={product.name} /></div><div className="product-info"><p>{product.flavour}</p><h3>{product.name}</h3><div><strong>₹{product.price}</strong><span>85g · 500ml jar</span></div><button className="outline" onClick={onAdd}>Add to cart <Plus size={16} /></button></div></article>; }

function Shop({ onAdd, cart, onChange }: { onAdd: (id: string) => void; cart: Cart; onChange: (id: string, amount: number) => void }) { return <><section className="shop-title"><p className="eyebrow">SHOP CRISPALA</p><h1>Choose your<br /><em>crunch.</em></h1><p>Two bold flavours in our signature transparent 500ml jar.</p></section><section className="collection shop-collection"><div className="product-grid">{products.map(product => <article className="product-card" key={product.id}><div className="product-image" style={{ background: product.colour }}><img src={product.image} alt={product.name} /></div><div className="product-info"><p>{product.flavour}</p><h3>{product.name}</h3><p className="description">{product.description}</p><div><strong>₹{product.price}</strong><span>85g · In stock</span></div>{cart[product.id] ? <div className="quantity"><button onClick={() => onChange(product.id, -1)}><Minus size={14}/></button><span>{cart[product.id]}</span><button onClick={() => onChange(product.id, 1)}><Plus size={14}/></button></div> : <button className="outline" onClick={() => onAdd(product.id)}>Add to cart <Plus size={16} /></button>}</div></article>)}</div></section><Footer /></>; }

function CartView({ cart, total, onChange, onContinue }: { cart: Cart; total: number; onChange: (id: string, amount: number) => void; onContinue: () => void }) { const items = useMemo(() => products.filter(p => cart[p.id]), [cart]); return <><section className="shop-title"><p className="eyebrow">YOUR BAG</p><h1>Your selected<br /><em>crunch.</em></h1></section><section className="cart-area">{items.length === 0 ? <div className="empty"><ShoppingBag size={34}/><h2>Your cart is empty.</h2><button className="gold" onClick={onContinue}>Explore flavours <ArrowRight size={17}/></button></div> : <><div className="cart-list">{items.map(product => <article className="cart-row" key={product.id}><img src={product.image} alt=""/><div><p>{product.flavour}</p><h3>{product.name}</h3><strong>₹{product.price}</strong></div><div className="quantity"><button onClick={() => onChange(product.id, -1)}><Minus size={14}/></button><span>{cart[product.id]}</span><button onClick={() => onChange(product.id, 1)}><Plus size={14}/></button></div></article>)}</div><aside className="summary"><p className="eyebrow">ORDER SUMMARY</p><div><span>Subtotal</span><strong>₹{total}</strong></div><div><span>Shipping</span><span>Calculated at checkout</span></div><hr/><div className="grand"><span>Total</span><strong>₹{total}</strong></div><button className="gold" onClick={() => alert("Checkout is ready to connect to Razorpay and Shiprocket when your credentials are added.")}>Proceed to checkout <ArrowRight size={17}/></button><small>Secure Razorpay UPI and Cash on Delivery are enabled during the live integration phase.</small></aside></>}</section><Footer /></>; }

function Footer() { return <footer><div className="wordmark">CRISPALA <span>BANANA CHIPS</span></div><p>Premium banana chips for the ultimate crunch.</p><div><a href="mailto:crispala873@gmail.com">crispala873@gmail.com</a><a href="tel:+918902027484">+91 8902027484</a></div><small>© {new Date().getFullYear()} CRISPALA. All rights reserved.</small></footer>; }
