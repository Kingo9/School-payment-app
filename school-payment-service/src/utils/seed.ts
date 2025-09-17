import * as dotenv from 'dotenv';
dotenv.config();
import { connect } from 'mongoose';
import { OrderSchema } from '../orders/schemas/order.schema';
import { OrderStatusSchema } from '../order-status/schemas/order-status.schema';
import { UserSchema } from '../users/schemas/user.schema';
import * as bcrypt from 'bcrypt';

async function seed() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI not set');

  const conn = await connect(uri);
  const db = conn.connection.db;

  const orders = db.collection('orders');
  const statuses = db.collection('orderstatuses');
  const users = db.collection('users');

  // create a default admin user
  const adminEmail = 'admin@example.com';
  const existing = await users.findOne({ email: adminEmail });
  if (!existing) {
    const hashed = await bcrypt.hash('password123', 10);
    await users.insertOne({ email: adminEmail, password: hashed, role: 'admin', createdAt: new Date(), updatedAt: new Date() });
    console.log('Created admin user -> admin@example.com / password123');
  }

  // create some orders
  const sampleOrders = [];
  for (let i = 1; i <= 5; i++) {
    const o = {
      school_id: process.env.SCHOOL_ID || '65b0e6293e9f76a9694d84b4',
      trustee_id: `trustee-${i}`,
      student_info: { name: `Student ${i}`, id: `S00${i}`, email: `student${i}@example.com` },
      gateway_name: i % 2 === 0 ? 'PhonePe' : 'Razorpay',
      custom_order_id: `CUSTOM-${Date.now()}-${i}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    sampleOrders.push(o);
  }

  const res = await orders.insertMany(sampleOrders);
  console.log(`Inserted ${res.insertedCount} orders.`);

  // create statuses for some
  const orderDocs = await orders.find({}).limit(5).toArray();
  for (let idx = 0; idx < orderDocs.length; idx++) {
    const ord = orderDocs[idx];
    await statuses.insertOne({
      collect_id: ord._id,
      order_amount: 2000 + idx * 100,
      transaction_amount: 2000 + idx * 100,
      payment_mode: 'upi',
      payment_details: `success@bank${idx}`,
      bank_reference: `REF${idx}`,
      payment_message: 'payment success',
      status: idx % 2 === 0 ? 'success' : 'pending',
      error_message: 'NA',
      payment_time: new Date(),
      custom_order_id: ord.custom_order_id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }
  console.log('Inserted sample order statuses.');
  process.exit(0);
}

seed().catch((e) => {
  console.error('Seeding failed', e);
  process.exit(1);
});
