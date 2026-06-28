const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Category = require("../Models/Category");

const normalizeParent = (parentCategoryID) => {
  if (!parentCategoryID || parentCategoryID === "null" || parentCategoryID === "undefined") return null;
  return parentCategoryID;
};

exports.create = tryTocatchFn(async (req, res, next) => {
  const { name, description, image, brand, parentCategoryID } = req.body;

  if (!name || !description) {
    return next(new ErrorResponse("name and description are required", 400));
  }

  const category = await Category.create({
    name,
    description,
    image,
    brand,
    seller: req.seller?._id,
    parentCategoryID: normalizeParent(parentCategoryID),
  });

  res.status(201).json({ success: true, data: category, message: "Category created" });
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const categories = await Category.find().populate("brand", "name").populate("seller", "name email");
  res.status(200).json({ success: true, message: "Data found", data: categories });
});

exports.findOne = tryTocatchFn(async (req, res, next) => {
  const category = await Category.findById(req.params.categoryId).populate("brand", "name").populate("seller", "name email");
  if (!category) {
    return next(new ErrorResponse("No category found with this info", 404));
  }
  res.status(200).json({ success: true, data: category, message: "Category found" });
});

exports.findBySeller = tryTocatchFn(async (req, res) => {
  const categories = await Category.find({ seller: req.seller._id });
  res.status(200).json({ success: true, data: categories, message: "Categories found" });
});

exports.findBySellerId = tryTocatchFn(async (req, res) => {
  const categories = await Category.find({ seller: req.params.id });
  res.status(200).json({ success: true, data: categories, message: "Categories found" });
});

exports.findByBrand = tryTocatchFn(async (req, res, next) => {
  const brand = req.query.brand || req.body.brand;
  if (!brand) {
    return next(new ErrorResponse("brand id is required", 400));
  }
  const categories = await Category.find({ brand });
  res.status(200).json({ success: true, data: categories, message: "Categories found" });
});

exports.findByBrandId = tryTocatchFn(async (req, res) => {
  const categories = await Category.find({ brand: req.params.id });
  res.status(200).json({ success: true, data: categories, message: "Categories found with brand id" });
});

const createCategoryTree = (categories, parentCategoryID = null) => {
  const category = categories.filter((cat) => {
    if (parentCategoryID === null) return !cat.parentCategoryID;
    return String(cat.parentCategoryID) === String(parentCategoryID);
  });

  return category.map((cat) => ({
    _id: cat._id,
    name: cat.name,
    description: cat.description,
    image: cat.image,
    brand: cat.brand,
    seller: cat.seller,
    parentCategoryID: cat.parentCategoryID,
    children: createCategoryTree(categories, cat._id),
  }));
};

exports.catSubCatByBrandId = tryTocatchFn(async (req, res) => {
  const categories = await Category.find({ brand: req.params.id });
  const categoryTree = createCategoryTree(categories);
  res.status(200).json({ success: true, data: categoryTree, message: "Category tree found with brand id" });
});

exports.update = tryTocatchFn(async (req, res, next) => {
  const { name, description, image, brand, parentCategoryID } = req.body;

  const payload = {};
  if (name !== undefined) payload.name = name;
  if (description !== undefined) payload.description = description;
  if (image !== undefined) payload.image = image;
  if (brand !== undefined) payload.brand = brand;
  if (parentCategoryID !== undefined) payload.parentCategoryID = normalizeParent(parentCategoryID);
  if (req.seller?._id) payload.seller = req.seller._id;

  const category = await Category.findByIdAndUpdate(req.params.categoryId, payload, {
    new: true,
    runValidators: true,
  });

  if (!category) {
    return next(new ErrorResponse("No category found with this info", 404));
  }

  res.status(200).json({ success: true, message: "Successfully updated", data: category });
});

exports.delete = tryTocatchFn(async (req, res, next) => {
  const category = await Category.findByIdAndDelete(req.params.categoryId);

  if (!category) {
    return next(new ErrorResponse("No category found with this info", 404));
  }

  res.status(200).json({ success: true, message: "Deleted successfully", data: category });
});
