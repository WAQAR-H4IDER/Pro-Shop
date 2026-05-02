import asyncHandler from '../middleware/asyncHandler.js';
import Order from '../models/orderModel.js';
import Product from '../models/productModel.js';
import { calcPrices } from '../utils/calcPrices.js';
import { verifyPayPalPayment, checkIfNewTransaction } from '../utils/paypal.js';

// Generate tracking number
const genTrackingNumber = () =>
  'PS' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();

// Generate estimated delivery (5–7 business days from now)
const genEstimatedDelivery = () => {
  const d = new Date();
  let added = 0;
  while (added < 6) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) added++;
  }
  return d;
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const addOrderItems = asyncHandler(async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod } = req.body;
  if (!orderItems || orderItems.length === 0) {
    res.status(400);
    throw new Error('No order items');
  }

  const itemsFromDB = await Product.find({ _id: { $in: orderItems.map((x) => x._id) } });
  const dbOrderItems = orderItems.map((itemFromClient) => {
    const matchingItem = itemsFromDB.find((i) => i._id.toString() === itemFromClient._id);
    return { ...itemFromClient, product: itemFromClient._id, price: matchingItem.price, _id: undefined };
  });

  const { itemsPrice, taxPrice, shippingPrice, totalPrice } = calcPrices(dbOrderItems);
  const trackingNumber = genTrackingNumber();
  const estimatedDelivery = genEstimatedDelivery();

  const order = new Order({
    orderItems: dbOrderItems,
    user: req.user._id,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
    trackingNumber,
    estimatedDelivery,
    statusHistory: [
      {
        status: 'Order Placed',
        message: 'Your order has been received and is being reviewed.',
        timestamp: new Date(),
        location: 'ProShop Warehouse',
      },
    ],
  });

  const createdOrder = await order.save();
  res.status(201).json(createdOrder);
});

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id });
  res.json(orders);
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (order) {
    res.json(order);
  } else {
    res.status(404);
    throw new Error('Order not found');
  }
});

// @desc    Update order to paid
// @route   PUT /api/orders/:id/pay
// @access  Private
const updateOrderToPaid = asyncHandler(async (req, res) => {
  const { verified, value } = await verifyPayPalPayment(req.body.id);
  if (!verified) throw new Error('Payment not verified');
  const isNewTransaction = await checkIfNewTransaction(Order, req.body.id);
  if (!isNewTransaction) throw new Error('Transaction has been used before');

  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }

  const paidCorrectAmount = order.totalPrice.toString() === value;
  if (!paidCorrectAmount) throw new Error('Incorrect amount paid');

  order.isPaid = true;
  order.paidAt = Date.now();
  order.paymentResult = {
    id: req.body.id,
    status: req.body.status,
    update_time: req.body.update_time,
    email_address: req.body.payer.email_address,
  };
  order.isConfirmed = true;
  order.confirmedAt = Date.now();
  order.statusHistory.push({
    status: 'Payment Confirmed',
    message: 'Payment received successfully. Your order is now confirmed.',
    timestamp: new Date(),
    location: 'ProShop Billing',
  });

  const updatedOrder = await order.save();
  res.json(updatedOrder);
});

// @desc    Update order status (admin pipeline)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, message, location } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }

  const now = new Date();

  if (status === 'confirmed') {
    order.isConfirmed = true;
    order.confirmedAt = now;
    order.statusHistory.push({
      status: 'Order Confirmed',
      message: message || 'Your order has been confirmed and is being prepared.',
      timestamp: now,
      location: location || 'ProShop Warehouse',
    });
  } else if (status === 'shipped') {
    order.isConfirmed = true;
    order.confirmedAt = order.confirmedAt || now;
    order.isShipped = true;
    order.shippedAt = now;
    if (!order.trackingNumber) order.trackingNumber = genTrackingNumber();
    order.statusHistory.push({
      status: 'Shipped',
      message: message || `Your order has been shipped. Tracking: ${order.trackingNumber}`,
      timestamp: now,
      location: location || 'Distribution Center',
    });
  } else if (status === 'out_for_delivery') {
    order.isShipped = true;
    order.shippedAt = order.shippedAt || now;
    order.isOutForDelivery = true;
    order.outForDeliveryAt = now;
    order.statusHistory.push({
      status: 'Out for Delivery',
      message: message || 'Your order is out for delivery and will arrive today.',
      timestamp: now,
      location: location || 'Local Delivery Hub',
    });
  } else if (status === 'delivered') {
    order.isOutForDelivery = true;
    order.outForDeliveryAt = order.outForDeliveryAt || now;
    order.isDelivered = true;
    order.deliveredAt = now;
    order.statusHistory.push({
      status: 'Delivered',
      message: message || 'Your order has been delivered successfully.',
      timestamp: now,
      location: location || order.shippingAddress.city,
    });
  } else {
    res.status(400);
    throw new Error('Invalid status. Use: confirmed | shipped | out_for_delivery | delivered');
  }

  const updated = await order.save();
  res.json(updated);
});

// @desc    Update order to delivered
// @route   PUT /api/orders/:id/deliver
// @access  Private/Admin
const updateOrderToDelivered = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }

  const now = new Date();
  order.isConfirmed = true;
  order.confirmedAt = order.confirmedAt || now;
  order.isShipped = true;
  order.shippedAt = order.shippedAt || now;
  order.isOutForDelivery = true;
  order.outForDeliveryAt = order.outForDeliveryAt || now;
  order.isDelivered = true;
  order.deliveredAt = now;

  if (!order.statusHistory.some((h) => h.status === 'Delivered')) {
    order.statusHistory.push({
      status: 'Delivered',
      message: 'Your order has been delivered successfully.',
      timestamp: now,
      location: order.shippingAddress.city,
    });
  }

  const updatedOrder = await order.save();
  res.json(updatedOrder);
});

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({}).populate('user', 'id name');
  res.json(orders);
});

export {
  addOrderItems,
  getMyOrders,
  getOrderById,
  updateOrderToPaid,
  updateOrderStatus,
  updateOrderToDelivered,
  getOrders,
};
