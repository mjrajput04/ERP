import { useState, useEffect } from 'react';
import axios from 'axios';
import ProductList from '../components/products/ProductList';
import ProductForm from '../components/products/ProductForm';
import { useToast } from '../components/Toast';
import '../components/products/Products.css';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { showToast, ToastContainer } = useToast();

  const fetchProducts = async (search = '') => {
    try {
      setLoading(true);
      const response = await axios.get(`http://69.62.80.180:5001/api/product${search ? `?search=${search}` : ''}`);
      setProducts(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching products:', err);
      if (err.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        setError(`Server error: ${err.response.status}`);
      } else if (err.request) {
        // The request was made but no response was received
        setError('Cannot connect to the server. Please make sure the backend is running.');
      } else {
        // Something happened in setting up the request that triggered an Error
        setError(`Error: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };



  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    fetchProducts(e.target.value);
  };

  const handleAddProduct = () => {
    setEditProduct(null);
    setShowForm(true);
  };

  const handleEditProduct = (product) => {
    setEditProduct(product);
    setShowForm(true);
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await axios.delete(`http://69.62.80.180:5001/api/product/${id}`);
        setProducts(products.filter(product => product.id !== id));
        showToast('Product deleted successfully', 'success');
      } catch (err) {
        showToast('Failed to delete product', 'error');
        console.error('Error deleting product:', err);
      }
    }
  };

  const handleFormSubmit = async (productData) => {
    try {
      if (editProduct) {
        await axios.put(`http://69.62.80.180:5001/api/product/${editProduct.id}`, productData);
        showToast('Product updated successfully', 'success');
      } else {
        await axios.post('http://69.62.80.180:5001/api/product', productData);
        showToast('Product added successfully', 'success');
      }
      setShowForm(false);
      fetchProducts(searchTerm);
    } catch (err) {
      showToast('Failed to save product', 'error');
      console.error('Error saving product:', err);
    }
  };

  // Using Toast component for notifications

  return (
    <div className="products-page">
      <div className="products-header">
        <h2>Product List</h2>
        <button className="add-product-btn" onClick={handleAddProduct}>
          Add Product
        </button>
      </div>

      <div className="search-container">
        <input
          type="text"
          placeholder="Search by Part ID, Part Name or Core..."
          value={searchTerm}
          onChange={handleSearch}
          className="search-input"
        />
      </div>

      {loading ? (
        <div className="loading">Loading products...</div>
      ) : error ? (
        <div className="error">
          <p>{error}</p>
          <button 
            className="retry-btn" 
            onClick={() => {
              setLoading(true);
              fetchProducts(searchTerm);
            }}
          >
            Retry
          </button>
        </div>
      ) : (
        <ProductList
          products={products}
          onEdit={handleEditProduct}
          onDelete={handleDeleteProduct}
        />
      )}

      {showForm && (
        <ProductForm
          product={editProduct}
          onSubmit={handleFormSubmit}
          onCancel={() => setShowForm(false)}
        />
      )}

      <ToastContainer />
    </div>
  );
};

export default ProductsPage;