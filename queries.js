// queries.js
// One function per chatbot "action" (as referenced in menu_config.json).
// Each function returns a typed JSON object ready for the frontend to render.

import {
  Course,
  CrashCourse,
  Stair,
  TierDefault,
  Faq,
  Mentor,
  InstituteInfo,
  Discount,
  MenuConfig,
} from "./models.js";

/**
 * Strip Mongo's internal fields from a lean doc before sending to client.
 */
function clean(doc) {
  if (!doc) return doc;
  const { _id, __v, ...rest } = doc;
  return rest;
}

/**
 * get_course — looks up a subject in a given tier (diploma/bachelor/master/grandmaster)
 * and merges in the tier's shared pricing/duration/learning_focus.
 */
export async function getCourse(subjectKey, tier) {
  const course = await Course.findOne({ subject_key: subjectKey, tier }).lean();
  if (!course) {
    return { type: "error", message: `No course found for subject "${subjectKey}" in tier "${tier}".` };
  }
  const defaults = await TierDefault.findOne({ tier_key: tier }).lean();

  return {
    type: "course_detail",
    tier,
    tier_name: defaults?.tier_name,
    ...clean(defaults),
    ...clean(course), // course-specific fields (name, modules, slug) take precedence
  };
}

/**
 * get_all_tiers_for_subject — returns the subject across all 4 shared tiers,
 * useful for "compare levels" type queries.
 */
export async function getAllTiersForSubject(subjectKey) {
  const courses = await Course.find({ subject_key: subjectKey }).sort({ tier: 1 }).lean();
  if (!courses.length) {
    return { type: "error", message: `No courses found for subject "${subjectKey}".` };
  }
  const tierKeys = courses.map((c) => c.tier);
  const defaults = await TierDefault.find({ tier_key: { $in: tierKeys } }).lean();
  const defaultsByTier = Object.fromEntries(defaults.map((d) => [d.tier_key, clean(d)]));

  return {
    type: "course_all_tiers",
    subject_key: subjectKey,
    tiers: courses.map((c) => ({
      ...defaultsByTier[c.tier],
      ...clean(c),
    })),
  };
}

/**
 * get_crash_course — Crash Course subjects are standalone (no tier merge needed
 * beyond the single "crash" tier_default).
 */
export async function getCrashCourse(slug) {
  const course = await CrashCourse.findOne({ slug }).lean();
  if (!course) {
    return { type: "error", message: `No crash course found for slug "${slug}".` };
  }
  const defaults = await TierDefault.findOne({ tier_key: "crash" }).lean();

  return {
    type: "crash_course_detail",
    ...clean(defaults),
    ...clean(course),
  };
}

export async function getCrashCourseList() {
  const courses = await CrashCourse.find({ is_active: true }).sort({ order: 1 }).lean();
  return {
    type: "crash_course_list",
    items: courses.map((c) => ({ slug: c.slug, name: c.name, order: c.order })),
  };
}

/**
 * get_stair — single 6-Stair item.
 */
export async function getStair(slug) {
  const stair = await Stair.findOne({ slug }).lean();
  if (!stair) {
    return { type: "error", message: `No stair course found for slug "${slug}".` };
  }
  const defaults = await TierDefault.findOne({ tier_key: "stair" }).lean();

  return {
    type: "stair_detail",
    ...clean(defaults),
    ...clean(stair),
  };
}

export async function getStairsList() {
  const stairs = await Stair.find({ is_active: true }).sort({ order: 1 }).lean();
  return {
    type: "stairs_list",
    items: stairs.map((s) => ({ slug: s.slug, name: s.name, order: s.order })),
  };
}

export async function getStairsSummary() {
  const defaults = await TierDefault.findOne({ tier_key: "stair" }).lean();
  const stairs = await Stair.find({ is_active: true }).sort({ order: 1 }).lean();
  return {
    type: "stairs_summary",
    pricing: defaults?.pricing,
    duration: defaults?.duration,
    items: stairs.map((s) => s.name),
  };
}

/**
 * get_popular_courses — list of all 13 core subjects (diploma tier names used as canonical list).
 */
export async function getPopularCourses() {
  const courses = await Course.find({ tier: "diploma" }).sort({ order: 1 }).lean();
  return {
    type: "popular_courses",
    items: courses.map((c) => ({ subject_key: c.subject_key, name: c.name, order: c.order })),
  };
}

/**
 * get_faq — direct lookup by faq_key.
 */
export async function getFaq(faqKey) {
  const faq = await Faq.findOne({ faq_key: faqKey }).lean();
  if (!faq) {
    return { type: "error", message: `No FAQ found for key "${faqKey}".` };
  }

  // Handle dynamic lookup FAQs
  if (faqKey === "certification") {
    const info = await InstituteInfo.findOne({ info_key: "about" }).lean();
    return {
      type: "faq",
      ...clean(faq),
      related_data: {
        accreditations: info?.accreditations || []
      }
    };
  }

  if (faqKey === "popular_courses") {
    return await getPopularCourses();
  }

  if (faqKey === "stair_courses") {
    return await getStairsList();
  }

  if (faqKey === "why_choose_us") {
    const info = await InstituteInfo.findOne({ info_key: "about" }).lean();
    const accredNames = (info?.accreditations || []).map(a => a.name).join(', ');
    const answer = `🏛️ **Trusted Academy**: ${info?.description || ''}\n\n👥 **Global Reach**: Over ${(info?.stats?.students_trained || 10000).toLocaleString()}+ students trained across ${info?.stats?.countries || 150}+ countries.\n\n🤖 **AI-Driven**: Powered by **${info?.ai_platform?.name || 'AstroBharatAI'}** — India's first AI-driven Vedic astrology platform.\n\n🎯 **100% Placement**: ${info?.placement?.description || ''}\n\n🏅 **Accreditations**: Recognized by ${accredNames || 'reputable bodies'}.`;
    return {
      type: "faq",
      ...clean(faq),
      answer
    };
  }

  if (faqKey === "contact_details") {
    const info = await InstituteInfo.findOne({ info_key: "about" }).lean();
    const answer = `📞 **Contact Us**\n\n📍 **Address**: ${info?.contact?.address || ''}\n\n📧 **Email**: ${info?.contact?.email || ''}\n\n📱 **Phone**: ${(info?.contact?.phones || []).join(', ')}`;
    return {
      type: "faq",
      ...clean(faq),
      answer
    };
  }

  if (faqKey === "facilities") {
    const info = await InstituteInfo.findOne({ info_key: "about" }).lean();
    const answer = `✅ **Facilities After Course**\n\n${(info?.facilities_after_course || []).map(f => `• ${f}`).join('\n')}`;
    return {
      type: "faq",
      ...clean(faq),
      answer
    };
  }

  return { type: "faq", ...clean(faq) };
}

export async function getAllFaqs() {
  const faqs = await Faq.find({}).lean();
  return { type: "faq_list", items: faqs.map(clean) };
}

/**
 * get_mentors — all mentors, or filtered by subject substring.
 */
export async function getMentors(subject) {
  const filter = subject
    ? { subjects: { $regex: subject, $options: "i" } }
    : {};
  const mentors = await Mentor.find(filter).sort({ s_no: 1 }).lean();
  return { type: "mentor_list", count: mentors.length, items: mentors.map(clean) };
}

/**
 * get_institute_info — about/contact/placement/facilities/accreditations.
 */
export async function getInstituteInfo(field) {
  const info = await InstituteInfo.findOne({ info_key: "about" }).lean();
  if (!info) {
    return { type: "error", message: "Institute info not found." };
  }
  if (field && info[field] !== undefined) {
    return { type: "institute_info_field", field, value: info[field] };
  }
  return { type: "institute_info", ...clean(info) };
}

/**
 * get_discounts — combo discount rules.
 */
export async function getDiscounts() {
  const discount = await Discount.findOne({ discount_key: "combo_discount" }).lean();
  if (!discount) {
    return { type: "error", message: "Discount info not found." };
  }
  return { type: "discounts", ...clean(discount) };
}

/**
 * get_menu_node — fetch a single button-tree node by node_id, for the bot's
 * frontend to render the next set of buttons.
 */
export async function getMenuNode(nodeId) {
  const node = await MenuConfig.findOne({ node_id: nodeId }).lean();
  if (!node) {
    return { type: "error", message: `No menu node found for "${nodeId}".` };
  }
  return { type: "menu_node", ...clean(node) };
}

// ─── Recommendation Engine ────────────────────────────────────────────────────

const TIER_LABELS = {
  crash: "Crash Course",
  diploma: "Diploma Course",
  bachelor: "Bachelor Certification",
  master: "Master Course",
  grandmaster: "Grand Master Course",
};

const INTEREST_SUBJECTS = {
  astrology: ["vedic-astrology", "kp-astrology", "nakshatra", "lal-kitab"],
  healing: ["reiki-healing", "crystal"],
  vastu: ["vastu-shastra"],
  numerology: ["numerology", "face-reading"],
  tarot: ["tarot-reading", "palmistry"],
  everything: ["numerology", "vedic-astrology"],
};

const CRASH_INTEREST_KEYWORDS = {
  astrology: "financial-astrology",
  healing: "healing",
  vastu: "vastu",
  numerology: "numerology",
  tarot: "palmistry",
  everything: "numerology",
};

function scoreTiers({ experience, goal, budget, time }) {
  const s = { crash: 0, diploma: 0, bachelor: 0, master: 0, grandmaster: 0 };

  // Experience
  if (experience === "beginner") { s.crash += 3; s.diploma += 2; }
  if (experience === "some") { s.diploma += 3; s.bachelor += 2; }
  if (experience === "practising") { s.bachelor += 1; s.master += 3; s.grandmaster += 2; }

  // Goal
  if (goal === "career") { s.bachelor += 3; s.master += 2; }
  if (goal === "side_income") { s.diploma += 2; s.bachelor += 3; }
  if (goal === "personal") { s.crash += 2; s.diploma += 2; }
  if (goal === "teach") { s.master += 3; s.grandmaster += 3; }

  // Budget — partial hard constraints
  if (budget === "under3k") { s.crash += 6; }
  if (budget === "3k_10k") { s.diploma += 3; s.bachelor += 4; }
  if (budget === "10k_25k") { s.master += 4; s.grandmaster += 2; }
  if (budget === "open") { s.grandmaster += 3; s.master += 2; s.bachelor += 1; }

  // Time
  if (time === "limited") { s.crash += 4; s.diploma += 1; }
  if (time === "moderate") { s.diploma += 2; s.bachelor += 3; }
  if (time === "committed") { s.master += 3; s.grandmaster += 3; }

  return s;
}

function buildReasons({ experience, goal, budget, time, interest, primaryTier, primarySubject }) {
  const expMap = { beginner: "beginner level", some: "intermediate background", practising: "existing practice" };
  const goalMap = { career: "career change", side_income: "building side income", personal: "personal growth", teach: "teaching & mentorship" };
  const timeMap = { limited: "4–8 week", moderate: "12–16 week", committed: "6+ month" };
  const subjectLabel = primarySubject.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase());

  return [
    `Your ${expMap[experience]} aligns with ${TIER_LABELS[primaryTier]} curriculum depth`,
    `${TIER_LABELS[primaryTier]} is designed for your ${goalMap[goal]} goal`,
    `The ${timeMap[time]} commitment fits your schedule`,
    `${subjectLabel} is a strong match for your interest in ${interest}`,
  ];
}

/**
 * getRecommendation — scoring engine that returns a primary course recommendation,
 * an alternative, and a set of human-readable reasons.
 */
export async function getRecommendation({ experience, goal, budget, time, interest }) {
  const scores = scoreTiers({ experience, goal, budget, time });
  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const primaryTier = ranked[0][0];
  const altTier = ranked[1][0];

  const subjects = INTEREST_SUBJECTS[interest] || ["numerology"];
  const primarySubj = subjects[0];
  const altSubj = subjects[1] || subjects[0];

  let primaryCourse, primaryDefaults, altCourse, altDefaults;

  // ── Fetch primary ──
  if (primaryTier === "crash") {
    const keyword = CRASH_INTEREST_KEYWORDS[interest] || "numerology";
    primaryCourse = await CrashCourse.findOne({ slug: { $regex: keyword, $options: "i" } }).lean();
    if (!primaryCourse) primaryCourse = await CrashCourse.findOne({}).lean();
    primaryDefaults = await TierDefault.findOne({ tier_key: "crash" }).lean();
  } else {
    primaryCourse = await Course.findOne({ subject_key: primarySubj, tier: primaryTier }).lean();
    primaryDefaults = await TierDefault.findOne({ tier_key: primaryTier }).lean();
  }

  // ── Fetch alternative ──
  if (altTier === "crash") {
    const keyword = CRASH_INTEREST_KEYWORDS[interest] || "numerology";
    altCourse = await CrashCourse.findOne({ slug: { $regex: keyword, $options: "i" } }).lean();
    altDefaults = await TierDefault.findOne({ tier_key: "crash" }).lean();
  } else {
    altCourse = await Course.findOne({ subject_key: altSubj, tier: altTier }).lean();
    altDefaults = await TierDefault.findOne({ tier_key: altTier }).lean();
  }

  // ── Upgrade path (one tier above primary, same subject) ──
  const tierOrder = ["crash", "diploma", "bachelor", "master", "grandmaster"];
  const primaryIdx = tierOrder.indexOf(primaryTier);
  const upgradeTier = tierOrder[Math.min(primaryIdx + 1, tierOrder.length - 1)];
  let upgradeCourse = null, upgradeDefaults = null;
  if (upgradeTier !== primaryTier) {
    if (upgradeTier === "crash") {
      upgradeCourse = primaryCourse;
      upgradeDefaults = primaryDefaults;
    } else {
      upgradeCourse = await Course.findOne({ subject_key: primarySubj, tier: upgradeTier }).lean();
      upgradeDefaults = await TierDefault.findOne({ tier_key: upgradeTier }).lean();
    }
  }

  const reasons = buildReasons({ experience, goal, budget, time, interest, primaryTier, primarySubject: primarySubj });

  if (!primaryCourse) {
    return { type: "error", message: "Could not find a matching course. Please try different preferences." };
  }

  return {
    type: "recommendation",
    primary: {
      course: clean(primaryCourse),
      tier_info: clean(primaryDefaults),
      is_crash: primaryTier === "crash",
    },
    alternative: altCourse ? {
      course: clean(altCourse),
      tier_info: clean(altDefaults),
    } : null,
    upgrade: upgradeCourse ? {
      course: clean(upgradeCourse),
      tier_info: clean(upgradeDefaults),
    } : null,
    reasons,
    answers: { experience, goal, budget, time, interest },
  };
}
