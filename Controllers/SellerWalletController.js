const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const SellerWallet = require("../Models/SellerWallet");
const SellerPayout = require("../Models/SellerPayout");

exports.myWallet = tryTocatchFn(async (req, res) => {
  const wallet = await SellerWallet.findOneAndUpdate({ seller: req.seller._id }, {}, { upsert: true, new: true, setDefaultsOnInsert: true });
  res.status(200).json({ success: true, message: "Seller wallet found", data: wallet });
});

exports.allWallets = tryTocatchFn(async (req, res) => {
  const wallets = await SellerWallet.find().populate("seller", "name email").sort("-createdAt");
  res.status(200).json({ success: true, message: "Seller wallets found", data: wallets });
});

exports.requestPayout = tryTocatchFn(async (req, res, next) => {
  const { amount, method, accountDetails } = req.body;
  const wallet = await SellerWallet.findOneAndUpdate({ seller: req.seller._id }, {}, { upsert: true, new: true, setDefaultsOnInsert: true });
  if (Number(amount) > Number(wallet.balance)) return next(new ErrorResponse("Insufficient wallet balance", 400));
  const payout = await SellerPayout.create({ seller: req.seller._id, amount, method, accountDetails });
  res.status(201).json({ success: true, message: "Payout requested", data: payout });
});

exports.payouts = tryTocatchFn(async (req, res) => {
  const filter = req.seller ? { seller: req.seller._id } : {};
  const payouts = await SellerPayout.find(filter).populate("seller", "name email").sort("-createdAt");
  res.status(200).json({ success: true, message: "Payouts found", data: payouts });
});

exports.updatePayoutStatus = tryTocatchFn(async (req, res, next) => {
  const { status, note } = req.body;
  const payout = await SellerPayout.findById(req.params.id);
  if (!payout) return next(new ErrorResponse("Payout not found", 404));
  payout.status = status || payout.status;
  payout.note = note || payout.note;
  if (["paid", "rejected"].includes(payout.status)) {
    payout.processedAt = new Date();
    payout.processedBy = req.admin._id;
  }
  await payout.save();
  if (payout.status === "paid") {
    await SellerWallet.findOneAndUpdate({ seller: payout.seller }, { $inc: { balance: -Number(payout.amount || 0) } });
  }
  res.status(200).json({ success: true, message: "Payout updated", data: payout });
});
