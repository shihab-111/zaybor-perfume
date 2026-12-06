import mongoose from 'mongoose';

export const ORDER_STATUSES = ['pending', 'accepted', 'packed', 'shipped', 'delivered', 'cancelled'];

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: String,
    image: String,
    price: Number,
    qty: Number
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    items: [orderItemSchema],
    shippingAddress: {
      fullName: String,
      phone: String,
      line1: String,
      line2: String,
      city: String,
      area: String,
      postcode: String
    },
    deliveryZone: { type: String, enum: ['inside_dhaka', 'outside_dhaka'], default: 'inside_dhaka' },
    paymentMethod: { type: String, enum: ['cod', 'bkash', 'card'], default: 'cod' },
    isPaid: { type: Boolean, default: false },
    paidAt: Date,
    paymentRef: String,
    itemsTotal: { type: Number, default: 0 },
    shippingFee: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
    status: { type: String, enum: ORDER_STATUSES, default: 'pending', index: true },
    cancelReason: String,
    note: String,
    history: [{ status: String, at: { type: Date, default: Date.now }, by: String, note: String }]
  },
  { timestamps: true }
);

orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const d = new Date();
    const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
    this.orderNumber = `AM-${stamp}-${rand}`;
  }
  next();
});

export default mongoose.model('Order', orderSchema);