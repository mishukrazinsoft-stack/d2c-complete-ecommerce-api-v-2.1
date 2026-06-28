const path = require("path");
const multer = require("multer");
const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const MediaFile = require("../Models/MediaFile");
const { actorFromRequest } = require("../services/ecommerceService");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "..", "uploads")),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, "-");
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: Number(process.env.MAX_UPLOAD_SIZE || 5 * 1024 * 1024) },
  fileFilter: (req, file, cb) => {
    const allowed = (process.env.ALLOWED_UPLOAD_MIME || "image/jpeg,image/png,image/webp,application/pdf").split(",");
    if (!allowed.includes(file.mimetype)) return cb(new Error(`File type ${file.mimetype} is not allowed`));
    cb(null, true);
  },
});

exports.uploadSingle = upload.single("file");

exports.saveUploaded = tryTocatchFn(async (req, res, next) => {
  if (!req.file) return next(new ErrorResponse("File is required", 400));
  const actor = actorFromRequest(req);
  const media = await MediaFile.create({
    ownerRole: actor.role,
    owner: actor.id,
    originalName: req.file.originalname,
    filename: req.file.filename,
    path: req.file.path,
    url: `/uploads/${req.file.filename}`,
    mimeType: req.file.mimetype,
    size: req.file.size,
    module: req.body.module || "general",
    alt: req.body.alt,
    title: req.body.title,
  });
  res.status(201).json({ success: true, message: "File uploaded", data: media });
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const filter = req.admin ? {} : { ownerRole: actorFromRequest(req).role, owner: actorFromRequest(req).id };
  const files = await MediaFile.find(filter).sort("-createdAt");
  res.status(200).json({ success: true, message: "Files found", data: files });
});
