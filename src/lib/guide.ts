import { Goal, GoalGuide } from "./types";

interface GuideTemplate {
  keywords: string[];
  categories?: string[];
  programTitle: string;
  programSummary: string;
  prepItems: string[];
  steps: { title: string; detail: string }[];
  socialTip: string;
}

const TEMPLATES: GuideTemplate[] = [
  {
    keywords: ["marathon", "21k", "10k", "5k", "run", "running", "race"],
    categories: ["Fitness"],
    programTitle: "12-Week Progressive Running Plan",
    programSummary:
      "Build endurance safely with 3 runs/week (two easy conversational runs + one gradual Sunday long run) and 1 mobility/strength day.",
    prepItems: [
      "Properly fitted cushioned running shoes",
      "Pick a target race date 12–16 weeks out",
      "Running watch or Strava/Nike Run Club app",
      "Electrolytes & energy gels for runs over 60 min",
    ],
    steps: [
      {
        title: "Lock in your target race or date",
        detail:
          "Putting a real date on the calendar turns a wish into a training block.",
      },
      {
        title: "Run an easy 20–30 min baseline this week",
        detail:
          "Keep it slow enough to hold a full conversation—consistency beats speed early on.",
      },
      {
        title: "Establish a Sunday long-run ritual",
        detail:
          "Add 1–2 km each week with a cutback week every 4th Sunday to let your legs recover.",
      },
      {
        title: "Practice race-day fuel & pacing",
        detail:
          "Test your shoes, breakfast, and hydration on a 12–15 km dress-rehearsal run.",
      },
      {
        title: "Taper & celebrate finish-line photos",
        detail:
          "Dial back mileage the final 10 days so you arrive fresh—then post your reflection!",
      },
    ],
    socialTip:
      "Running is 3x easier to stick with when you swap Sunday post-run sweaty selfies with a friend on the same plan.",
  },
  {
    keywords: [
      "japan",
      "kyoto",
      "tokyo",
      "italy",
      "dolomites",
      "scotland",
      "trip",
      "travel",
      "train",
      "bologna",
    ],
    categories: ["Travel"],
    programTitle: "Stress-Free Trip Countdown Roadmap",
    programSummary:
      "Lock in the 3 big anchors early (dates, flights, stays) so the rest of the trip stays spontaneous and fun.",
    prepItems: [
      "Check passport validity (6+ months) & visa rules",
      "Set a Google Flights price alert for your window",
      "Rough per-day budget & shared Google Map of pins",
      "Travel insurance & eSIM plan",
    ],
    steps: [
      {
        title: "Pick a 2-week target window",
        detail:
          "Even a rough month (e.g. mid-November) lets friends check PTO and overlap with you.",
      },
      {
        title: "Start a shared pin map of 8–10 must-sees",
        detail:
          "Drop cafes, neighborhoods, and day trips—don't over-schedule every hour.",
      },
      {
        title: "Book refundable stays & flights",
        detail:
          "Peak seasons (like autumn leaves or alpine huts) sell out 3–5 months ahead.",
      },
      {
        title: "Reserve 1–2 anchor experiences",
        detail:
          "Book the special ryokan, sleeper train, or cooking class first and build around it.",
      },
    ],
    socialTip:
      "Even if a friend can't join the whole trip, invite them to overlap for 3–4 days—it's the easiest way to turn a bucket-list trip into a reunion.",
  },
  {
    keywords: ["boulder", "climb", "climbing", "v4", "v5", "hike", "summit", "trail"],
    categories: ["Outdoors"],
    programTitle: "8-Week Outdoor Progression & Prep",
    programSummary:
      "Pair 2–3 focused gym or local trail sessions per week with one weekend outdoor trip to build confidence and technique.",
    prepItems: [
      "Broken-in climbing shoes or trail footwear",
      "Chalk bag / crash pad rental or daypack + 2L water",
      "Download offline route beta (Mountain Project / AllTrails)",
      "Check seasonal weather & permit windows",
    ],
    steps: [
      {
        title: "Book a weekly session on your calendar",
        detail:
          "Treat Tuesday/Thursday evening sessions like a standing date with a buddy.",
      },
      {
        title: "Focus on technique & footwork drills",
        detail:
          "Spend 20 minutes per session on quiet feet, pacing, or route reading.",
      },
      {
        title: "Do a local shakedown outing",
        detail:
          "Test your gear, layers, and endurance on a half-day local crag or ridge first.",
      },
      {
        title: "Pick the weekend & invite your crew",
        detail:
          "Share your target date on Kindred so friends can carpool and spot you.",
      },
    ],
    socialTip:
      "Outdoor goals are built for company—carpooling to a trailhead or gym session turns a 2-hour drive into the best catch-up.",
  },
  {
    keywords: ["pottery", "ceramic", "clay", "sourdough", "bake", "pasta", "cook", "film", "zine", "piano", "guitar"],
    categories: ["Food & Craft", "Culture"],
    programTitle: "6-Week Hands-On Creative Sprint",
    programSummary:
      "Learn by doing: sign up for a structured class or commit to one dedicated 2-hour weekly studio/kitchen session.",
    prepItems: [
      "Research 2–3 local studios, workshops, or starter kits",
      "Block one recurring weekly 2-hour creative slot",
      "Basic starter supplies (or check if class provides them)",
    ],
    steps: [
      {
        title: "Sign up for a beginner class or starter kit this week",
        detail:
          "Having a paid class or fixed night removes the friction of deciding when to start.",
      },
      {
        title: "Embrace messy Week 1–2 experiments",
        detail:
          "Take photos of the lopsided first tries—they make the best before/after reflection!",
      },
      {
        title: "Set a tiny showcase moment",
        detail:
          "Host a casual dinner, gift your first mug, or mail a copy to 3 friends to celebrate finishing.",
      },
    ],
    socialTip:
      "Ask a friend to sign up for the same Tuesday-night class or Sunday bake—shared hobbies keep friendships effortless.",
  },
  {
    keywords: ["loan", "debt", "fund", "save", "career", "promote", "publish", "book", "essay", "home"],
    categories: ["Career", "Home & Life", "Wellness"],
    programTitle: "Milestone Breakdown & Weekly Check-In",
    programSummary:
      "Break a big personal milestone into quarterly checkpoints and one tiny automated weekly habit so momentum compounds quietly.",
    prepItems: [
      "Define what 'done' looks like in one clear sentence",
      "Simple tracker (spreadsheet, notebook, or notes app)",
      "A 15-minute Sunday evening review ritual",
    ],
    steps: [
      {
        title: "Map your current baseline in 15 minutes",
        detail:
          "Get honest clarity on where you're starting from without judgment.",
      },
      {
        title: "Automate or calendarize the weekly habit",
        detail:
          "Auto-transfers, a 30-min Sunday writing block, or biweekly mentor coffee chats.",
      },
      {
        title: "Set 3 mini-milestones to celebrate along the way",
        detail:
          "Post a Close Friends check-in at 25%, 50%, and 75% so your circle can cheer you on.",
      },
      {
        title: "Plan a meaningful reward for crossing the finish line",
        detail:
          "Big solo milestones deserve a proper toast with the people who rooted for you.",
      },
    ],
    socialTip:
      "Even solo milestones feel lighter when 1–2 close friends know you're working toward them—use Close Friends privacy for honest check-ins.",
  },
];

export function generateGoalGuide(
  goal: Pick<Goal, "title" | "note" | "tags" | "location" | "timeframe">
): GoalGuide {
  const haystack = `${goal.title} ${goal.note} ${goal.location ?? ""}`.toLowerCase();

  let matched = TEMPLATES.find((tpl) =>
    tpl.keywords.some((kw) => haystack.includes(kw))
  );

  if (!matched) {
    matched = TEMPLATES.find((tpl) =>
      tpl.categories?.some((cat) => goal.tags.includes(cat))
    );
  }

  const chosen: GuideTemplate = matched ?? {
    keywords: [],
    programTitle: "4-Step Bucket List Starter Plan",
    programSummary:
      "Turn this idea from a note into reality with one 15-minute first step this week and a light check-in rhythm.",
    prepItems: [
      "Pick a rough target month or season",
      "Jot down 2–3 small prerequisites or supplies needed",
      "Decide if you want a buddy or solo accountability",
    ],
    steps: [
      {
        title: "Do a 15-minute research & inspiration sprint",
        detail:
          "Save 3 helpful links, local spots, or guides so the path feels concrete.",
      },
      {
        title: "Put your first tiny action on this week's calendar",
        detail:
          "Book the intro session, buy the starter item, or text one friend about it.",
      },
      {
        title: "Share a mid-way progress update",
        detail:
          "Posting a quick photo or reflection keeps momentum alive when work gets busy.",
      },
      {
        title: "Complete it & capture a memory",
        detail:
          "Mark it achieved with a photo and reflection for your 2026 Year in Review.",
      },
    ],
    socialTip:
      "Tag this goal as 'Looking for company' or mention it in your Circle feed—you'd be surprised who's been wanting to do the exact same thing.",
  };

  return {
    programTitle: chosen.programTitle,
    programSummary: chosen.programSummary,
    prepItems: chosen.prepItems,
    steps: chosen.steps.map((s, idx) => ({
      id: `step_${Date.now()}_${idx}`,
      title: s.title,
      detail: s.detail,
      done: false,
    })),
    socialTip: chosen.socialTip,
    generatedAt: new Date().toISOString(),
  };
}
