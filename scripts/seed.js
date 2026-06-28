require("dotenv").config();

const mongoose = require("mongoose");

const Admin = require("../Models/Admin");
const Seller = require("../Models/Seller");
const User = require("../Models/User");
const Brand = require("../Models/Brand");
const Category = require("../Models/Category");
const Item = require("../Models/Item");
const Inventory = require("../Models/Inventory");
const Stock = require("../Models/Stock");
const Color = require("../Models/Color");
const Size = require("../Models/Size");
const Product = require("../Models/Product");
const ProductVariant = require("../Models/ProductVariant");
const StockMovement = require("../Models/StockMovement");
const ShippingZone = require("../Models/ShippingZone");
const ShippingMethod = require("../Models/ShippingMethod");
const Coupon = require("../Models/Coupon");
const Address = require("../Models/Address");
const Cart = require("../Models/Cart");
const Order = require("../Models/Order");
const PaymentTransaction = require("../Models/PaymentTransaction");
const OrderStatusHistory = require("../Models/OrderStatusHistory");
const Wishlist = require("../Models/Wishlist");
const Review = require("../Models/Review");
const ReturnRequest = require("../Models/ReturnRequest");
const Refund = require("../Models/Refund");
const Invoice = require("../Models/Invoice");
const Notification = require("../Models/Notification");
const AuditLog = require("../Models/AuditLog");
const SellerWallet = require("../Models/SellerWallet");
const SellerPayout = require("../Models/SellerPayout");
const MediaFile = require("../Models/MediaFile");
const Client = require("../Models/Client");

const requiredEnv = ["DB_CONNECT", "ADMIN_PASSWORD_SECRET", "USER_PASSWORD_SECRET", "SELLER_PASSWORD_SECRET"];
const missingEnv = requiredEnv.filter((key) => !process.env[key]);

if (missingEnv.length > 0) {
  console.error(`Missing required environment variables: ${missingEnv.join(", ")}`);
  console.error("Create a .env file from .env.example before running the seeder.");
  process.exit(1);
}

const allModels = [
  Invoice,
  Refund,
  ReturnRequest,
  Review,
  Wishlist,
  OrderStatusHistory,
  PaymentTransaction,
  Order,
  Cart,
  Address,
  Coupon,
  ShippingMethod,
  ShippingZone,
  StockMovement,
  Stock,
  Inventory,
  ProductVariant,
  Product,
  Item,
  Size,
  Color,
  Category,
  Brand,
  SellerPayout,
  SellerWallet,
  MediaFile,
  Notification,
  AuditLog,
  Client,
  Admin,
  Seller,
  User,
];

const credentials = {
  admin: { email: "admin@d2c.local", password: "Admin@123456" },
  seller: { email: "seller@d2c.local", password: "Seller@123456" },
  user: { email: "customer@d2c.local", password: "User@123456" },
};

function money(value) {
  return Math.round(Number(value || 0) * 100) / 100;
}

function orderAddress(address) {
  return {
    fullName: address.fullName,
    phone: address.phone,
    email: address.email,
    addressLine1: address.addressLine1,
    addressLine2: address.addressLine2,
    city: address.city,
    state: address.state,
    postalCode: address.postalCode,
    country: address.country,
    location: address.location,
  };
}

function buildOrderItem(product, variant, quantity) {
  const price = money(variant.discountPrice || variant.price || product.discountPrice || product.price);
  return {
    product: product._id,
    variant: variant._id,
    seller: variant.seller,
    sku: variant.sku,
    name: variant.name || product.name,
    image: variant.images?.[0] || product.image?.featureImage || "",
    quantity,
    price,
    total: money(price * quantity),
  };
}

async function clearDatabase() {
  for (const model of allModels) {
    await model.deleteMany({});
  }
}

async function seedDatabase() {
  const admin = await Admin.create({
    name: "D2C Admin",
    email: credentials.admin.email,
    password: credentials.admin.password,
    phoneNumber: "01700000001",
  });

  const seller = await Seller.create({
    name: "D2C Demo Seller",
    email: credentials.seller.email,
    password: credentials.seller.password,
    phoneNumber: "01700000002",
  });

  const user = await User.create({
    name: "D2C Customer",
    email: credentials.user.email,
    password: credentials.user.password,
    phoneNumber: "01700000003",
    isAccountVerified: true,
    avatar: "/uploads/seed/customer-avatar.png",
    socialProfiles: {
      facebook: "https://facebook.com/d2c-customer",
      instagram: "https://instagram.com/d2c-customer",
    },
  });

  await Client.create({
    name: "Wholesale Lead",
    email: "lead@d2c.local",
    phoneNumber: "01700000004",
    subject: "Bulk order inquiry",
    message: "I want pricing for bulk electronics purchase.",
  });

  const brand = await Brand.create({
    name: "D2C Essentials",
    description: "Demo lifestyle, electronics and fashion products.",
    seller_id: seller._id,
    status: true,
    address: "Dhaka",
    area: "Banani",
  });

  const electronics = await Category.create({
    name: "Electronics",
    description: "Smart devices and accessories",
    brand: brand._id,
    seller: seller._id,
  });
  const fashion = await Category.create({
    name: "Fashion",
    description: "Clothing and wearable items",
    brand: brand._id,
    seller: seller._id,
  });
  const home = await Category.create({
    name: "Home & Living",
    description: "Home essentials and decor",
    brand: brand._id,
    seller: seller._id,
  });

  const [wirelessHeadphoneItem, tshirtItem, lampItem] = await Item.create([
    {
      name: "Wireless Audio Component",
      description: {
        shortinfo: "Audio component",
        description: "Reusable item/component for headphone products.",
      },
      itemCategory: electronics._id,
      attributes: { type: "audio", warranty: "1 year" },
    },
    {
      name: "Cotton Fabric Component",
      description: {
        shortinfo: "Fabric component",
        description: "Reusable item/component for fashion products.",
      },
      itemCategory: fashion._id,
      attributes: { material: "cotton", gsm: "180" },
    },
    {
      name: "LED Lighting Component",
      description: {
        shortinfo: "Lighting component",
        description: "Reusable item/component for home lighting products.",
      },
      itemCategory: home._id,
      attributes: { watt: "12W", warranty: "6 months" },
    },
  ]);

  const [red, black, white, blue] = await Color.create([
    { color: "Red", description: "Red variant" },
    { color: "Black", description: "Black variant" },
    { color: "White", description: "White variant" },
    { color: "Blue", description: "Blue variant" },
  ]);

  const [small, medium, large] = await Size.create([
    { size: "S", description: "Small" },
    { size: "M", description: "Medium" },
    { size: "L", description: "Large" },
  ]);

  const products = await Product.create([
    {
      puui: "D2C-P-1001",
      code: "PRD-HEADPHONE-001",
      name: "AirBeat Wireless Headphones",
      details: {
        shortinfo: "Bluetooth headphones with deep bass",
        description: "Comfortable wireless headphones with long battery backup and clear call quality.",
      },
      pCategory: electronics._id,
      items: [{ itemId: wirelessHeadphoneItem._id, quantity: 1 }],
      attributes: { warranty: "1 year", connectivity: "Bluetooth 5.3" },
      productTags: ["electronics", "audio", "wireless"],
      price: 3200,
      discountPrice: 2790,
      status: "available",
      image: {
        featureImage: "/uploads/seed/headphone-main.webp",
        productGallery: ["/uploads/seed/headphone-1.webp", "/uploads/seed/headphone-2.webp"],
      },
      isFeatured: true,
      seller_id: seller._id,
      brand_id: brand._id,
    },
    {
      puui: "D2C-P-1002",
      code: "PRD-TSHIRT-001",
      name: "Urban Cotton T-Shirt",
      details: {
        shortinfo: "Soft cotton everyday t-shirt",
        description: "Premium cotton t-shirt available in multiple colors and sizes.",
      },
      pCategory: fashion._id,
      items: [{ itemId: tshirtItem._id, quantity: 1 }],
      attributes: { material: "cotton", fit: "regular" },
      productTags: ["fashion", "cotton", "t-shirt"],
      price: 950,
      discountPrice: 799,
      status: "available",
      image: {
        featureImage: "/uploads/seed/tshirt-main.webp",
        productGallery: ["/uploads/seed/tshirt-1.webp", "/uploads/seed/tshirt-2.webp"],
      },
      isFeatured: true,
      seller_id: seller._id,
      brand_id: brand._id,
    },
    {
      puui: "D2C-P-1003",
      code: "PRD-LAMP-001",
      name: "Nordic LED Desk Lamp",
      details: {
        shortinfo: "Minimal LED desk lamp",
        description: "Energy efficient desk lamp for study, office and home decoration.",
      },
      pCategory: home._id,
      items: [{ itemId: lampItem._id, quantity: 1 }],
      attributes: { watt: "12W", colorTemperature: "Warm white" },
      productTags: ["home", "lamp", "led"],
      price: 1850,
      discountPrice: 1590,
      status: "available",
      image: {
        featureImage: "/uploads/seed/lamp-main.webp",
        productGallery: ["/uploads/seed/lamp-1.webp", "/uploads/seed/lamp-2.webp"],
      },
      isFeatured: false,
      seller_id: seller._id,
      brand_id: brand._id,
    },
  ]);

  const [headphone, tshirt, lamp] = products;

  const variants = await ProductVariant.create([
    {
      product: headphone._id,
      seller: seller._id,
      sku: "AIRBEAT-BLK-001",
      barcode: "880000000001",
      name: "AirBeat Wireless Headphones - Black",
      attributes: [{ name: "Color", value: black.color }],
      price: 3200,
      discountPrice: 2790,
      stock: 50,
      reservedStock: 2,
      lowStockThreshold: 5,
      images: ["/uploads/seed/headphone-black.webp"],
      weight: 0.35,
      isDefault: true,
    },
    {
      product: headphone._id,
      seller: seller._id,
      sku: "AIRBEAT-WHT-001",
      barcode: "880000000002",
      name: "AirBeat Wireless Headphones - White",
      attributes: [{ name: "Color", value: white.color }],
      price: 3200,
      discountPrice: 2890,
      stock: 35,
      reservedStock: 0,
      lowStockThreshold: 5,
      images: ["/uploads/seed/headphone-white.webp"],
      weight: 0.35,
    },
    {
      product: tshirt._id,
      seller: seller._id,
      sku: "URBAN-RED-M-001",
      barcode: "880000000003",
      name: "Urban Cotton T-Shirt - Red / M",
      attributes: [
        { name: "Color", value: red.color },
        { name: "Size", value: medium.size },
      ],
      price: 950,
      discountPrice: 799,
      stock: 120,
      reservedStock: 5,
      lowStockThreshold: 10,
      images: ["/uploads/seed/tshirt-red-m.webp"],
      weight: 0.2,
      isDefault: true,
    },
    {
      product: tshirt._id,
      seller: seller._id,
      sku: "URBAN-BLU-L-001",
      barcode: "880000000004",
      name: "Urban Cotton T-Shirt - Blue / L",
      attributes: [
        { name: "Color", value: blue.color },
        { name: "Size", value: large.size },
      ],
      price: 950,
      discountPrice: 849,
      stock: 80,
      reservedStock: 0,
      lowStockThreshold: 10,
      images: ["/uploads/seed/tshirt-blue-l.webp"],
      weight: 0.22,
    },
    {
      product: lamp._id,
      seller: seller._id,
      sku: "NORDIC-LAMP-WHT-001",
      barcode: "880000000005",
      name: "Nordic LED Desk Lamp - White",
      attributes: [{ name: "Color", value: white.color }],
      price: 1850,
      discountPrice: 1590,
      stock: 40,
      reservedStock: 1,
      lowStockThreshold: 5,
      images: ["/uploads/seed/lamp-white.webp"],
      weight: 1.1,
      isDefault: true,
    },
  ]);

  const [headphoneBlack, headphoneWhite, tshirtRedM, tshirtBlueL, lampWhite] = variants;

  const inventories = await Inventory.create([
    { sku: "INV-AUDIO-001", itemId: wirelessHeadphoneItem._id, attributes: { warehouse: "Main", unit: "pcs" } },
    { sku: "INV-FABRIC-001", itemId: tshirtItem._id, attributes: { warehouse: "Main", unit: "pcs" } },
    { sku: "INV-LIGHT-001", itemId: lampItem._id, attributes: { warehouse: "Main", unit: "pcs" } },
  ]);

  await Stock.create([
    { inventoryID: inventories[0]._id, quantity: 100 },
    { inventoryID: inventories[1]._id, quantity: 250 },
    { inventoryID: inventories[2]._id, quantity: 75 },
  ]);

  await StockMovement.create(
    variants.map((variant) => ({
      product: variant.product,
      variant: variant._id,
      sku: variant.sku,
      direction: "in",
      type: "initial",
      quantity: variant.stock,
      previousStock: 0,
      newStock: variant.stock,
      reason: "Initial seed stock",
      note: "Created by seed script",
      createdByRole: "system",
    }))
  );

  const dhakaZone = await ShippingZone.create({
    name: "Dhaka Metro",
    countries: ["Bangladesh"],
    cities: ["Dhaka"],
    areas: ["Banani", "Gulshan", "Mirpur", "Dhanmondi"],
    active: true,
  });
  const outsideDhakaZone = await ShippingZone.create({
    name: "Outside Dhaka",
    countries: ["Bangladesh"],
    cities: ["Chattogram", "Sylhet", "Rajshahi", "Khulna"],
    areas: [],
    active: true,
  });

  const [standardDelivery, expressDelivery] = await ShippingMethod.create([
    {
      zone: dhakaZone._id,
      name: "Standard Delivery",
      code: "STD-DHK",
      charge: 80,
      freeAboveAmount: 3000,
      estimatedDays: "2-3 days",
      active: true,
    },
    {
      zone: dhakaZone._id,
      name: "Express Delivery",
      code: "EXP-DHK",
      charge: 150,
      freeAboveAmount: 5000,
      estimatedDays: "24 hours",
      active: true,
    },
    {
      zone: outsideDhakaZone._id,
      name: "Nationwide Courier",
      code: "NAT-COURIER",
      charge: 130,
      freeAboveAmount: 4000,
      estimatedDays: "3-5 days",
      active: true,
    },
  ]);

  await Coupon.create([
    {
      code: "WELCOME10",
      title: "Welcome 10% Off",
      description: "10% discount for demo checkout.",
      type: "percentage",
      value: 10,
      minOrderAmount: 1000,
      maxDiscountAmount: 500,
      usageLimit: 1000,
      perUserLimit: 1,
      startsAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      active: true,
    },
    {
      code: "FIXED100",
      title: "Flat BDT 100 Off",
      description: "Fixed discount for small baskets.",
      type: "fixed",
      value: 100,
      minOrderAmount: 500,
      usageLimit: 500,
      perUserLimit: 3,
      active: true,
    },
    {
      code: "FREESHIP",
      title: "Free Shipping",
      description: "Free standard shipping coupon.",
      type: "free_shipping",
      value: 0,
      minOrderAmount: 1500,
      usageLimit: 250,
      perUserLimit: 2,
      active: true,
    },
  ]);

  const shippingAddress = await Address.create({
    user: user._id,
    type: "shipping",
    fullName: "D2C Customer",
    phone: "01700000003",
    email: credentials.user.email,
    addressLine1: "House 12, Road 5",
    addressLine2: "Banani",
    city: "Dhaka",
    state: "Dhaka",
    postalCode: "1213",
    country: "Bangladesh",
    isDefault: true,
    location: { area: "Banani", zone: "Dhaka Metro", lat: 23.7936, lng: 90.4066 },
  });

  const billingAddress = await Address.create({
    user: user._id,
    type: "billing",
    fullName: "D2C Customer",
    phone: "01700000003",
    email: credentials.user.email,
    addressLine1: "House 12, Road 5",
    addressLine2: "Banani",
    city: "Dhaka",
    state: "Dhaka",
    postalCode: "1213",
    country: "Bangladesh",
    isDefault: true,
    location: { area: "Banani", zone: "Dhaka Metro", lat: 23.7936, lng: 90.4066 },
  });

  const cartItem1 = buildOrderItem(headphone, headphoneBlack, 1);
  const cartItem2 = buildOrderItem(tshirt, tshirtRedM, 2);
  const cart = new Cart({
    user: user._id,
    items: [cartItem1, cartItem2],
    couponCode: "WELCOME10",
    discountPrice: 300,
    shippingPrice: standardDelivery.charge,
    taxPrice: 0,
  });
  await cart.save();

  const deliveredItems = [buildOrderItem(headphone, headphoneBlack, 1), buildOrderItem(tshirt, tshirtRedM, 1)];
  const deliveredItemsPrice = deliveredItems.reduce((sum, item) => sum + item.total, 0);
  const deliveredOrder = await Order.create({
    orderNumber: "ORD-SEED-1001",
    orderItems: deliveredItems,
    user: user._id,
    brand: brand._id,
    seller: seller._id,
    shippingAddress: orderAddress(shippingAddress),
    billingAddress: orderAddress(billingAddress),
    shippingMethod: {
      id: standardDelivery._id,
      name: standardDelivery.name,
      code: standardDelivery.code,
      estimatedDays: standardDelivery.estimatedDays,
    },
    paymentMethod: "manual",
    paymentStatus: "paid",
    status: "delivered",
    couponCode: "WELCOME10",
    itemsPrice: deliveredItemsPrice,
    discountPrice: 250,
    shippingPrice: 80,
    taxPrice: 0,
    totalPrice: deliveredItemsPrice + 80 - 250,
    currency: "BDT",
    trackingNumber: "D2C-SEED-TRACK-1001",
    courierName: "D2C Express",
    expectedDeliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    accepted: true,
    deliveryStatus: true,
    isPaid: true,
    isDelivered: true,
    notes: "Seed delivered order for review/return/refund testing.",
  });

  const pendingItems = [buildOrderItem(lamp, lampWhite, 1), buildOrderItem(headphone, headphoneWhite, 1)];
  const pendingItemsPrice = pendingItems.reduce((sum, item) => sum + item.total, 0);
  const pendingOrder = await Order.create({
    orderNumber: "ORD-SEED-1002",
    orderItems: pendingItems,
    user: user._id,
    brand: brand._id,
    seller: seller._id,
    shippingAddress: orderAddress(shippingAddress),
    billingAddress: orderAddress(billingAddress),
    shippingMethod: {
      id: expressDelivery._id,
      name: expressDelivery.name,
      code: expressDelivery.code,
      estimatedDays: expressDelivery.estimatedDays,
    },
    paymentMethod: "cash_on_delivery",
    paymentStatus: "pending",
    status: "pending",
    itemsPrice: pendingItemsPrice,
    discountPrice: 0,
    shippingPrice: expressDelivery.charge,
    taxPrice: 0,
    totalPrice: pendingItemsPrice + expressDelivery.charge,
    currency: "BDT",
    expectedDeliveryDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
    notes: "Seed pending order for status journey testing.",
  });

  const paidTransaction = await PaymentTransaction.create({
    user: user._id,
    order: deliveredOrder._id,
    provider: "manual",
    method: "card",
    gatewayTransactionId: "TXN-SEED-1001",
    amount: deliveredOrder.totalPrice,
    currency: deliveredOrder.currency,
    status: "paid",
    paidAt: new Date(),
    rawResponse: { seed: true, approved: true },
  });

  await PaymentTransaction.create({
    user: user._id,
    order: pendingOrder._id,
    provider: "manual",
    method: "cash_on_delivery",
    gatewayTransactionId: "TXN-SEED-1002",
    amount: pendingOrder.totalPrice,
    currency: pendingOrder.currency,
    status: "pending",
    rawResponse: { seed: true, cod: true },
  });

  await OrderStatusHistory.create([
    {
      order: deliveredOrder._id,
      fromStatus: "pending",
      toStatus: "confirmed",
      note: "Order confirmed by seed admin.",
      changedByRole: "admin",
      changedBy: admin._id,
    },
    {
      order: deliveredOrder._id,
      fromStatus: "confirmed",
      toStatus: "processing",
      note: "Order processing started.",
      changedByRole: "seller",
      changedBy: seller._id,
    },
    {
      order: deliveredOrder._id,
      fromStatus: "processing",
      toStatus: "delivered",
      note: "Order delivered successfully.",
      changedByRole: "system",
    },
    {
      order: pendingOrder._id,
      fromStatus: null,
      toStatus: "pending",
      note: "Order placed and waiting for confirmation.",
      changedByRole: "user",
      changedBy: user._id,
    },
  ]);

  await StockMovement.create([
    {
      product: headphone._id,
      variant: headphoneBlack._id,
      sku: headphoneBlack.sku,
      order: deliveredOrder._id,
      direction: "out",
      type: "sale",
      quantity: 1,
      previousStock: 50,
      newStock: 49,
      reason: "Delivered seed order sale",
      createdByRole: "system",
    },
    {
      product: tshirt._id,
      variant: tshirtRedM._id,
      sku: tshirtRedM.sku,
      order: deliveredOrder._id,
      direction: "out",
      type: "sale",
      quantity: 1,
      previousStock: 120,
      newStock: 119,
      reason: "Delivered seed order sale",
      createdByRole: "system",
    },
    {
      product: lamp._id,
      variant: lampWhite._id,
      sku: lampWhite.sku,
      order: pendingOrder._id,
      direction: "reserve",
      type: "reserve",
      quantity: 1,
      previousStock: 40,
      newStock: 39,
      reason: "Pending order stock reservation",
      createdByRole: "system",
    },
  ]);

  await Wishlist.create({
    user: user._id,
    items: [
      { product: lamp._id, variant: lampWhite._id },
      { product: headphone._id, variant: headphoneWhite._id },
    ],
  });

  await Review.create({
    product: headphone._id,
    user: user._id,
    order: deliveredOrder._id,
    rating: 5,
    comment: "Great audio quality for the price. Seed review for product rating testing.",
    images: ["/uploads/seed/review-headphone.webp"],
    status: "approved",
    sellerResponse: {
      message: "Thanks for your feedback!",
      respondedAt: new Date(),
    },
  });

  const returnRequest = await ReturnRequest.create({
    order: deliveredOrder._id,
    user: user._id,
    items: [
      {
        product: tshirt._id,
        variant: tshirtRedM._id,
        quantity: 1,
        reason: "Size did not fit",
        condition: "opened",
      },
    ],
    reason: "Need to return the t-shirt due to size issue.",
    status: "approved",
    pickupAddress: orderAddress(shippingAddress),
    images: ["/uploads/seed/return-tshirt.webp"],
    adminNote: "Approved by seed admin.",
  });

  const refund = await Refund.create({
    order: deliveredOrder._id,
    paymentTransaction: paidTransaction._id,
    user: user._id,
    amount: tshirtRedM.discountPrice,
    reason: "Return approved for t-shirt.",
    status: "approved",
    providerRefundId: "RFND-SEED-1001",
    processedAt: new Date(),
    processedByRole: "admin",
    processedBy: admin._id,
    note: "Seed refund for refund API testing.",
  });

  returnRequest.refund = refund._id;
  await returnRequest.save();

  await Invoice.create({
    invoiceNumber: "INV-SEED-1001",
    order: deliveredOrder._id,
    user: user._id,
    items: deliveredItems.map((item) => ({
      product: item.product,
      variant: item.variant,
      name: item.name,
      sku: item.sku,
      quantity: item.quantity,
      price: item.price,
      total: item.total,
    })),
    itemsPrice: deliveredOrder.itemsPrice,
    discountPrice: deliveredOrder.discountPrice,
    shippingPrice: deliveredOrder.shippingPrice,
    taxPrice: deliveredOrder.taxPrice,
    totalPrice: deliveredOrder.totalPrice,
    currency: deliveredOrder.currency,
    billingAddress: deliveredOrder.billingAddress,
    shippingAddress: deliveredOrder.shippingAddress,
    companyInfo: {
      name: process.env.COMPANY_NAME || "D2C Store",
      email: process.env.COMPANY_EMAIL || "support@example.com",
      phone: process.env.COMPANY_PHONE || "01700000000",
      address: process.env.COMPANY_ADDRESS || "Dhaka, Bangladesh",
      taxId: process.env.COMPANY_TAX_ID || "D2C-TAX-0001",
    },
  });

  await Notification.create([
    {
      receiverRole: "user",
      receiver: user._id,
      title: "Order delivered",
      message: `Your order ${deliveredOrder.orderNumber} has been delivered.`,
      type: "order_delivered",
      isRead: false,
      data: { order: deliveredOrder._id, orderNumber: deliveredOrder.orderNumber },
    },
    {
      receiverRole: "seller",
      receiver: seller._id,
      title: "New pending order",
      message: `Order ${pendingOrder.orderNumber} is waiting for confirmation.`,
      type: "new_order",
      isRead: false,
      data: { order: pendingOrder._id, orderNumber: pendingOrder.orderNumber },
    },
    {
      receiverRole: "admin",
      receiver: admin._id,
      title: "Return approved",
      message: `Return request ${returnRequest._id} is approved.`,
      type: "return_request",
      isRead: true,
      data: { returnRequest: returnRequest._id, order: deliveredOrder._id },
    },
  ]);

  await SellerWallet.create({
    seller: seller._id,
    balance: 6500,
    pendingBalance: pendingOrder.totalPrice,
    lifetimeEarnings: deliveredOrder.totalPrice + pendingOrder.totalPrice,
    currency: "BDT",
  });

  await SellerPayout.create({
    seller: seller._id,
    amount: 2500,
    currency: "BDT",
    method: "bank_transfer",
    accountDetails: {
      bankName: "Demo Bank",
      accountName: "D2C Demo Seller",
      accountNumber: "000111222333",
      branch: "Banani",
    },
    status: "requested",
    note: "Seed payout request for seller wallet testing.",
  });

  await MediaFile.create([
    {
      ownerRole: "seller",
      owner: seller._id,
      originalName: "headphone-main.webp",
      filename: "seed-headphone-main.webp",
      path: "uploads/seed/headphone-main.webp",
      url: "/uploads/seed/headphone-main.webp",
      mimeType: "image/webp",
      size: 125000,
      module: "product",
      alt: "AirBeat Wireless Headphones",
      title: "Headphone main image",
    },
    {
      ownerRole: "seller",
      owner: seller._id,
      originalName: "tshirt-main.webp",
      filename: "seed-tshirt-main.webp",
      path: "uploads/seed/tshirt-main.webp",
      url: "/uploads/seed/tshirt-main.webp",
      mimeType: "image/webp",
      size: 105000,
      module: "product",
      alt: "Urban Cotton T-Shirt",
      title: "T-Shirt main image",
    },
    {
      ownerRole: "system",
      originalName: "invoice-demo.pdf",
      filename: "seed-invoice-demo.pdf",
      path: "uploads/seed/invoice-demo.pdf",
      url: "/uploads/seed/invoice-demo.pdf",
      mimeType: "application/pdf",
      size: 56000,
      module: "invoice",
      alt: "Seed invoice PDF",
      title: "Seed invoice document",
    },
  ]);

  await AuditLog.create([
    {
      actorRole: "system",
      action: "seed_database",
      module: "database",
      message: "Seeded complete eCommerce demo data.",
      after: { orders: 2, products: products.length, variants: variants.length },
    },
    {
      actorRole: "admin",
      actor: admin._id,
      action: "approve_return",
      module: "return_request",
      resource: returnRequest._id,
      resourceModel: "ReturnRequest",
      message: "Approved seeded return request.",
    },
  ]);

  return {
    admin,
    seller,
    user,
    brand,
    categories: [electronics, fashion, home],
    products,
    variants,
    orders: [deliveredOrder, pendingOrder],
    cart,
  };
}

async function run() {
  const mode = process.argv[2] || "fresh";
  const shouldClear = ["fresh", "--fresh", "destroy", "--destroy"].includes(mode);
  const shouldSeed = !["destroy", "--destroy"].includes(mode);

  await mongoose.connect(process.env.DB_CONNECT, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });

  console.log(`Connected to MongoDB: ${process.env.DB_CONNECT}`);

  if (shouldClear) {
    console.log("Clearing existing eCommerce seed collections...");
    await clearDatabase();
    console.log("Database collections cleared.");
  }

  if (shouldSeed) {
    console.log("Seeding complete eCommerce demo data...");
    const result = await seedDatabase();
    console.log("Seeder completed successfully.");
    console.log("\nDemo credentials:");
    console.log(`Admin : ${credentials.admin.email} / ${credentials.admin.password}`);
    console.log(`Seller: ${credentials.seller.email} / ${credentials.seller.password}`);
    console.log(`User  : ${credentials.user.email} / ${credentials.user.password}`);
    console.log("\nImportant seeded IDs:");
    console.log(`Brand   : ${result.brand._id}`);
    console.log(`Product : ${result.products[0]._id}`);
    console.log(`Variant : ${result.variants[0]._id}`);
    console.log(`Cart    : ${result.cart._id}`);
    console.log(`Order 1 : ${result.orders[0]._id} (${result.orders[0].orderNumber})`);
    console.log(`Order 2 : ${result.orders[1]._id} (${result.orders[1].orderNumber})`);
  } else {
    console.log("Database seed data destroyed successfully.");
  }
}

run()
  .catch((error) => {
    console.error("Seeder failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
