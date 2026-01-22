import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Dashboard = () => {
  const [orders, setOrders] = useState([]);

  // Fetch orders from backend
  const fetchOrders = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/orders');
      setOrders(res.data);
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };

  useEffect(() => {
    fetchOrders();
    // Auto-refresh every 10 seconds
    const interval = setInterval(fetchOrders, 10000); 
    return () => clearInterval(interval);
  }, []);

  // Update Status Function
  const updateStatus = async (id, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/orders/${id}`, { status: newStatus });
      fetchOrders(); // Refresh list immediately
    } catch (error) {
      alert("Failed to update status");
    }
  };

  const getStatusColor = (status) => {
    if(status === 'Pending') return 'orange';
    if(status === 'Preparing') return 'blue';
    if(status === 'Out for Delivery') return 'purple';
    return 'green';
  }

  return (
    <div className="container">
      <h2>📦 Live Orders (Shiv Shakti)</h2>
      <button onClick={fetchOrders} className="btn-blue" style={{marginBottom:'20px'}}>🔄 Refresh Now</button>
      
      {orders.map((order) => (
        <div key={order._id} className="card">
          <div style={{display:'flex', justifyContent:'space-between'}}>
            <h3>Order #{order._id.slice(-4)}</h3>
            <span className="status-badge" style={{backgroundColor: getStatusColor(order.status)}}>
              {order.status}
            </span>
          </div>
          
          <p><strong>Customer:</strong> {order.userId?.mobileNumber || "Guest"} | {order.address}</p>
          <p><strong>Total:</strong> ₹{order.totalAmount} ({order.paymentMethod})</p>
          
          <div style={{background:'#f9f9f9', padding:'10px', margin:'10px 0'}}>
            {order.items.map((item, index) => (
               <div key={index}>
                 {item.quantity} x {item.productId?.name}
               </div>
            ))}
          </div>

          <div>
            <p>Update Status:</p>
            <button onClick={() => updateStatus(order._id, 'Preparing')} className="btn-orange" style={{marginRight:'5px'}}>Preparing</button>
            <button onClick={() => updateStatus(order._id, 'Out for Delivery')} className="btn-blue" style={{marginRight:'5px'}}>Out for Delivery</button>
            <button onClick={() => updateStatus(order._id, 'Delivered')} className="btn-green">Delivered</button>
          </div>
        </div>
      ))}
      
      {orders.length === 0 && <p>No orders yet. Waiting for hungry villagers... 🕒</p>}
    </div>
  );
};

export default Dashboard;