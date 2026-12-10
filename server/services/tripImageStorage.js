const crypto = require("node:crypto");
const path = require("node:path");
const mongoose = require("mongoose");
const sharp = require("sharp");

const TRIP_IMAGE_PREFIX = "/uploads/trips/";
const TRIP_IMAGE_BUCKET = "tripImages";
const tripImageNamePattern = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}\.webp$/i;

const getTripImageBucket = () => {
  if (!mongoose.connection.db) {
    throw new Error("MongoDB must be connected before accessing trip images.");
  }
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: TRIP_IMAGE_BUCKET,
  });
};

const storeTripImage = async (file) => {
  if (!Buffer.isBuffer(file?.buffer)) {
    throw new Error("A validated JPEG, PNG, or WebP trip image is required.");
  }

  const optimizedBuffer = await sharp(file.buffer)
    .rotate()
    .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
  const filename = `${crypto.randomUUID()}.webp`;
  const uploadStream = getTripImageBucket().openUploadStream(filename, {
    metadata: { contentType: "image/webp" },
  });
  await new Promise((resolve, reject) => {
    uploadStream.once("error", reject);
    uploadStream.once("finish", resolve);
    uploadStream.end(optimizedBuffer);
  });
  return `${TRIP_IMAGE_PREFIX}${filename}`;
};

const serveTripImage = async (req, res, next) => {
  const { filename } = req.params;
  if (!tripImageNamePattern.test(filename)) return next();

  const bucket = getTripImageBucket();
  const file = await bucket.find({ filename }).sort({ uploadDate: -1 }).limit(1).next();
  if (!file) return next();

  res.setHeader("Content-Type", "image/webp");
  res.setHeader("Cache-Control", "public, max-age=604800, immutable");
  res.setHeader("X-Content-Type-Options", "nosniff");
  bucket.openDownloadStream(file._id).on("error", next).pipe(res);
};

module.exports = {
  serveTripImage,
  storeTripImage,
};
