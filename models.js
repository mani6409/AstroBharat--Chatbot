// models.js
// Flexible Mongoose models matching the seeded collections.
// strict: false is used because the JSON seed data has nested, variable-shape
// fields (e.g. modules arrays, pricing objects) we don't want to over-constrain.

import mongoose from "mongoose";

const { Schema, model } = mongoose;

const looseOpts = { strict: false, timestamps: false };

export const Course = model(
  "Course",
  new Schema({}, { ...looseOpts, collection: "courses" })
);

export const CrashCourse = model(
  "CrashCourse",
  new Schema({}, { ...looseOpts, collection: "crash_courses" })
);

export const Stair = model(
  "Stair",
  new Schema({}, { ...looseOpts, collection: "stairs" })
);

export const TierDefault = model(
  "TierDefault",
  new Schema({}, { ...looseOpts, collection: "tier_defaults" })
);

export const Faq = model(
  "Faq",
  new Schema({}, { ...looseOpts, collection: "faqs" })
);

export const Mentor = model(
  "Mentor",
  new Schema({}, { ...looseOpts, collection: "mentors" })
);

export const InstituteInfo = model(
  "InstituteInfo",
  new Schema({}, { ...looseOpts, collection: "institute_info" })
);

export const Discount = model(
  "Discount",
  new Schema({}, { ...looseOpts, collection: "discounts" })
);

export const MenuConfig = model(
  "MenuConfig",
  new Schema({}, { ...looseOpts, collection: "menu_config" })
);
