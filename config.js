/* ===== CONFIG: every input of the prototype lives here (and in training.js / auth.js / data.js) ===== */
window.CONFIG = {
  referenceDate: null,           // null = today. Or "2026-12-09" to freeze dates
  launchDate: "2028-06-30",      // SHEV launch (June 2028)
  startYear: 2028, startQuarter: 1, quarters: 8,

  // Manpower planning (shown and editable only in the MSIL Management view)
  volume: {
    q1: 50000,                   // vehicles sold in Q1 2028
    growthPct: 10,               // growth every quarter
    visitPct: 10,                // % of that quarter's sales that come for service
    hoursPerVisit: 4,
    productiveHoursPerQuarter: 450,
    minPerDealer: 1              // minimum certified technicians every dealership needs
  },

  // Skill rating (1 to 10) = average of 3 scores: repairs, experience, skill matrix
  rating: {
    levels: [{lv:1,from:1},{lv:2,from:4},{lv:3,from:6},{lv:4,from:9}],  // rating at which each level starts
    certifiedFrom: 6,            // rating needed to be certified (L3)
    repairsForTen: 200,          // SHEV repairs that score 10/10   (PLACEHOLDER, please confirm)
    yearsForTen: 10              // years of experience that score 10/10 (PLACEHOLDER, please confirm)
  },

  // Skill matrix: seniors rate each employee (1 to 10) against every training module in training.js,
  // once the employee has completed that module.

  // Goals and timelines shown to every employee
  goals: [
    {label:"Complete training modules 1 to 5", date:"2027-03-31", minModules:5},
    {label:"Complete all 10 training modules", date:"2027-09-30", minModules:10},
    {label:"Reach L3 Certified (rating 6+)",   date:"2028-03-31", minRating:6},
    {label:"SHEV launch: be certified and ready", date:"2028-06-30", minRating:6}
  ],

  assessment: { cycleDays: 90 },
  demoHints: true                // show demo passwords on the login screen. Set false for real use
};
