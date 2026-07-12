import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';

// Page Imports
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetails from './pages/ProductDetails';
import SearchResults from './pages/SearchResults';
import Deals from './pages/Deals';
import Checkout from './pages/Checkout';
import OrderConfirmed from './pages/OrderConfirmed';
import OrderTracking from './pages/OrderTracking';
import Profile from './pages/Profile';
import HelpCenter from './pages/HelpCenter';

export default function App() {
  return (
    <Router>
      <AppProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/search" element={<SearchResults />} />
            <Route path="/deals" element={<Deals />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-confirmed/:id" element={<OrderConfirmed />} />
            <Route path="/track-order/:id" element={<OrderTracking />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/help" element={<HelpCenter />} />
          </Routes>
        </Layout>
      </AppProvider>
    </Router>
  );
}
