
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";

import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";

import Navbar from "./components/Navbar";

function App() {

    return (
        <BrowserRouter>

            <AuthProvider>

                <CartProvider>

                    <Navbar />

                    <Routes>

                        <Route path="/" element={<Home />} />

                        <Route path="/products" element={<Products />} />

                        <Route
                            path="/products/:id"
                            element={<ProductDetails />}
                        />

                        <Route
                            path="/login"
                            element={<Login />}
                        />

                        <Route
                            path="/register"
                            element={<Register />}
                        />

                        <Route element={<ProtectedRoute />}>

                            <Route path="/cart" element={<Cart />}/>
                            <Route path="/checkout" element={<Checkout />} />
                            <Route path="/order-success" element={<OrderSuccess />} />

                        </Route>

                    </Routes>

                </CartProvider>

            </AuthProvider>

        </BrowserRouter>
    );
}

export default App;
