import React, { createContext, useState } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  const addToCart = (product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item._id === product._id);
      if (existingItem) {
        return prevCart.map((item) =>
          item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item._id !== productId));
  };
  const decreaseQuantity = (productId) => {
  setCart((prevCart) => {
    const existingItem = prevCart.find((item) => item._id === productId);
    if (existingItem.quantity === 1) {
      // If 1, remove it
      return prevCart.filter((item) => item._id !== productId);
    } else {
      // Decrease count
      return prevCart.map((item) =>
        item._id === productId ? { ...item, quantity: item.quantity - 1 } : item
      );
    }
  });
};

  const clearCart = () => setCart([]);

  // Calculate Total Price
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, totalPrice, decreaseQuantity }}>
      {children}
    </CartContext.Provider>
  );
};
