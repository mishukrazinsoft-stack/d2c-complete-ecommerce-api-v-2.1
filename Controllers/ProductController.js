const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Product = require("../Models/Product");

const buildProductPayload = (body, seller) => {
  const {
    puui,
    code,
    name,
    description,
    shortinfo,
    details,
    category,
    pCategory,
    items,
    productTags,
    featureImage,
    productGallery,
    image,
    price,
    discountPrice,
    attributes,
    status,
    isFeatured,
    brand_id,
    brand,
  } = body;

  const payload = {
    puui,
    code,
    name,
    details: details || { shortinfo, description },
    pCategory: pCategory || category,
    items,
    productTags,
    price,
    discountPrice,
    attributes,
    status,
    isFeatured,
    brand_id: brand_id || brand,
  };

  if (seller?._id) payload.seller_id = seller._id;

  if (image) {
    payload.image = image;
  } else if (featureImage || productGallery) {
    payload.image = { featureImage, productGallery };
  }

  Object.keys(payload).forEach((key) => payload[key] === undefined && delete payload[key]);
  return payload;
};

exports.create = tryTocatchFn(async (req, res, next) => {
  const payload = buildProductPayload(req.body, req.seller);

  if (!payload.puui || !payload.code || !payload.name || payload.price === undefined) {
    return next(new ErrorResponse("puui, code, name and price are required", 400));
  }

  const product = await Product.create(payload);
  res.status(201).json({ success: true, data: product, message: "Product created" });
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const {
    search,
    category,
    brand,
    seller,
    minPrice,
    maxPrice,
    status,
    isFeatured,
    sort = "-createdAt",
    page = 1,
    limit = 20,
  } = req.query;

  const filter = {};
  if (search) filter.$or = [{ name: new RegExp(search, "i") }, { code: new RegExp(search, "i") }, { productTags: new RegExp(search, "i") }];
  if (category) filter.pCategory = category;
  if (brand) filter.brand_id = brand;
  if (seller) filter.seller_id = seller;
  if (status) filter.status = status;
  if (isFeatured !== undefined) filter.isFeatured = isFeatured === "true";
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("pCategory", "name")
      .populate("seller_id", "name email")
      .populate("brand_id", "name")
      .sort(sort)
      .skip(skip)
      .limit(Number(limit)),
    Product.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    message: "Data found",
    data: products,
    meta: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) },
  });
});

exports.findOne = tryTocatchFn(async (req, res, next) => {
  const product = await Product.findById(req.params.productId)
    .populate("pCategory", "name")
    .populate("seller_id", "name email")
    .populate("brand_id", "name");

  if (!product) {
    return next(new ErrorResponse("No product found with this info", 404));
  }

  res.status(200).json({ success: true, data: product, message: "Product found" });
});

exports.update = tryTocatchFn(async (req, res, next) => {
  const payload = buildProductPayload(req.body, req.seller);

  const product = await Product.findByIdAndUpdate(req.params.productId, payload, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    return next(new ErrorResponse("No product found with this info", 404));
  }

  res.status(200).json({ success: true, message: "Successfully updated", data: product });
});

exports.delete = tryTocatchFn(async (req, res, next) => {
  const product = await Product.findByIdAndDelete(req.params.productId);

  if (!product) {
    return next(new ErrorResponse("No product found with this info", 404));
  }

  res.status(200).json({ success: true, message: "Deleted successfully", data: product });
});
