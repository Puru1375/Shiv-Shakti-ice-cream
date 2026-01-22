import React, { useState } from 'react';
import axios from 'axios';

const AddProduct = () => {
  const [product, setProduct] = useState({
    name: '',
    price: '',
    category: 'Cup',
    image: '',
    inStock: true
  });

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setProduct({ ...product, [e.target.name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Connect to your Backend API
      await axios.post('http://localhost:5000/api/products', product);
      alert('Ice Cream Added Successfully! 🍦');
      setProduct({ name: '', price: '', category: 'Cup', image: '', inStock: true });
    } catch (error) {
      alert('Error adding product');
      console.error(error);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Add New Ice Cream</h2>
        <form onSubmit={handleSubmit}>
          <label>Product Name</label>
          <input name="name" placeholder="Ex: Mango Dolly" value={product.name} onChange={handleChange} required />

          <label>Price (₹)</label>
          <input name="price" type="number" placeholder="20" value={product.price} onChange={handleChange} required />

          <label>Category</label>
          <select name="category" value={product.category} onChange={handleChange}>
            <option value="Cup">Cup</option>
            <option value="Family Pack">Family Pack</option>
            <option value="Cone">Cone</option>
            <option value="Stick">Stick</option>
          </select>

          <label>Image URL (Paste Link from Google/Cloudinary)</label>
          <input name="image" placeholder="https://..." value={product.image} onChange={handleChange} required />

          <label style={{display:'flex', alignItems:'center'}}>
            <input type="checkbox" name="inStock" checked={product.inStock} onChange={handleChange} style={{width:'20px', margin:'0 10px 0 0'}} />
            Available in Stock?
          </label>

          <button type="submit" className="btn-green">Add to Menu</button>
        </form>
      </div>
    </div>
  );
};

export default AddProduct;