const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { test } = require("node:test");
const Trip = require("../models/Trip");
const { updateTrip } = require("../controllers/adminController");

const invoke = (handler, req) => new Promise((resolve, reject) => {
  const response = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      resolve(this);
      return this;
    },
  };
  handler(req, response, reject);
});

test("admin trip update preserves the saved cover image when the submitted URL is blank", async () => {
  const originalFindById = Trip.findById;
  const tripId = new mongoose.Types.ObjectId();
  let saved = false;
  const trip = {
    coverImage: { url: "https://example.com/current-cover.jpg", alt: "Current cover" },
    save: async () => {
      saved = true;
      return trip;
    },
    populate: async () => trip,
  };

  try {
    Trip.findById = async () => trip;
    const response = await invoke(updateTrip, {
      params: { id: tripId.toString() },
      body: {
        description: "Updated description",
        coverImage: { url: "", alt: "Trip cover image" },
      },
    });

    assert.equal(response.statusCode, 200);
    assert.equal(saved, true);
    assert.equal(trip.coverImage.url, "https://example.com/current-cover.jpg");
    assert.equal(trip.description, "Updated description");
  } finally {
    Trip.findById = originalFindById;
  }
});

test("admin trip update returns a validation response when no saved or submitted cover image exists", async () => {
  const originalFindById = Trip.findById;
  const tripId = new mongoose.Types.ObjectId();
  let saved = false;
  const trip = {
    coverImage: { url: "" },
    save: async () => {
      saved = true;
      return trip;
    },
    populate: async () => trip,
  };

  try {
    Trip.findById = async () => trip;
    const response = await invoke(updateTrip, {
      params: { id: tripId.toString() },
      body: {
        description: "Updated description",
        coverImage: { url: "" },
      },
    });

    assert.equal(response.statusCode, 400);
    assert.equal(response.body.message, "A cover image URL is required before this trip can be saved.");
    assert.equal(saved, false);
  } finally {
    Trip.findById = originalFindById;
  }
});
