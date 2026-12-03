// Write createDayConverter() here: it keeps the list of day names and returns a function
// that turns what the user typed into a day name or "Bad Number".
// When #convertBtn is clicked, read #dayNumber and write the result into #dayName.

function createDayConverter() {
  // Keep the day names inside this function so the returned function can use them.
  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday"
  ];

  // This inner function remembers the days list above. That is a closure.
  return function (text) {
    const number = Number(text);

    // Check the typed number before removing its decimal part.
    if (Number.isNaN(number) || number < 1 || number > 7) {
      return "Bad Number";
    }

    // Day 1 is at array index 0, so subtract 1 from the day number.
    const index = Math.trunc(number) - 1;
    return days[index];
  };
}

const convertDay = createDayConverter();
const dayNumberInput = document.getElementById("dayNumber");
const dayNameOutput = document.getElementById("dayName");
const convertButton = document.getElementById("convertBtn");

// Convert the input and show the result whenever the button is clicked.
convertButton.addEventListener("click", function () {
  dayNameOutput.value = convertDay(dayNumberInput.value);
});


// ============================================================================
// 1. NUMBER TO NUMBER WORD (Assumes 0 to 9; adjust array & bounds if 1 to 10)
// ============================================================================
function createNumberWordConverter() {
  const words = [
    "Zero", "One", "Two", "Three", "Four",
    "Five", "Six", "Seven", "Eight", "Nine"
  ];

  return function (text) {
    if (typeof text !== "string" || text.trim() === "") return "Bad Number";
    const num = Number(text);
    if (Number.isNaN(num) || num < 0 || num > 9) return "Bad Number";

    return words[Math.trunc(num)];
  };
}

// DOM Wiring Example:
// const convertWord = createNumberWordConverter();
// document.getElementById("convertBtn").addEventListener("click", () => {
//   document.getElementById("wordOutput").value = convertWord(document.getElementById("numInput").value);
// });


// ============================================================================
// 2. MONTH NUMBER TO DAYS IN MONTH (1 to 12)
// ============================================================================
function createMonthDaysConverter() {
  // Note: Change 28 to "28 or 29" if your lab brief specifies that string
  const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  return function (text) {
    if (typeof text !== "string" || text.trim() === "") return "Bad Number";
    const num = Number(text);
    if (Number.isNaN(num) || num < 1 || num > 12) return "Bad Number";

    return String(daysInMonth[Math.trunc(num) - 1]);
  };
}

// DOM Wiring Example:
// const getMonthDays = createMonthDaysConverter();
// document.getElementById("convertBtn").addEventListener("click", () => {
//   document.getElementById("daysOutput").value = getMonthDays(document.getElementById("monthInput").value);
// });


// ============================================================================
// 3. MONTH NUMBER TO SEASON (1 to 12)
// ============================================================================
function createSeasonConverter() {
  const seasons = ["Winter", "Spring", "Summer", "Autumn"];

  return function (text) {
    if (typeof text !== "string" || text.trim() === "") return "Bad Number";
    const num = Number(text);
    if (Number.isNaN(num) || num < 1 || num > 12) return "Bad Number";

    const month = Math.trunc(num);
    if (month === 12 || month <= 2) return seasons[0]; // Dec, Jan, Feb
    if (month <= 5) return seasons[1];                  // Mar, Apr, May
    if (month <= 8) return seasons[2];                  // Jun, Jul, Aug
    return seasons[3];                                  // Sep, Oct, Nov
  };
}

// DOM Wiring Example:
// const getSeason = createSeasonConverter();
// document.getElementById("convertBtn").addEventListener("click", () => {
//   document.getElementById("seasonOutput").value = getSeason(document.getElementById("monthInput").value);
// });


// ============================================================================
// 4. MONTH NUMBER TO QUARTER (1 to 12 -> Q1 to Q4)
// ============================================================================
function createQuarterConverter() {
  const quarters = ["Q1", "Q2", "Q3", "Q4"];

  return function (text) {
    if (typeof text !== "string" || text.trim() === "") return "Bad Number";
    const num = Number(text);
    if (Number.isNaN(num) || num < 1 || num > 12) return "Bad Number";

    const index = Math.ceil(Math.trunc(num) / 3) - 1;
    return quarters[index];
  };
}

// DOM Wiring Example:
// const getQuarter = createQuarterConverter();
// document.getElementById("convertBtn").addEventListener("click", () => {
//   document.getElementById("quarterOutput").value = getQuarter(document.getElementById("monthInput").value);
// });


// ============================================================================
// 5. ATTENDANCE PERCENTAGE CLOSURE (Stateful tracker across clicks)
// ============================================================================
function createAttendanceTracker(minRequired = 75) {
  let attended = 0;
  let total = 0;

  // Accepts "P"/"A", "1"/"0", or "present"/"absent" (case-insensitive)
  return function (statusText) {
    if (typeof statusText !== "string") return "Invalid Input";
    const clean = statusText.trim().toLowerCase();

    if (clean === "p" || clean === "1" || clean === "present") {
      attended++;
      total++;
    } else if (clean === "a" || clean === "0" || clean === "absent") {
      total++;
    } else {
      return "Invalid Input";
    }

    const pct = ((attended / total) * 100).toFixed(2);
    const status = Number(pct) >= minRequired ? "Eligible" : "Shortage";
    return `${pct}% (${attended}/${total}) - ${status}`;
  };
}

// DOM Wiring Example:
// const markAttendance = createAttendanceTracker(75);
// document.getElementById("markBtn").addEventListener("click", () => {
//   document.getElementById("statusOutput").value = markAttendance(document.getElementById("statusInput").value);
// });


// ============================================================================
// 6. YES OR NO WITH CLOSURE (Alternating state toggle on each call)
// ============================================================================
function createYesNoToggler() {
  const choices = ["Yes", "No"];
  let index = 0;

  return function () {
    const current = choices[index];
    index = (index + 1) % choices.length; // Flips 0 -> 1 -> 0
    return current;
  };
}

// DOM Wiring Example:
// const toggleYesNo = createYesNoToggler();
// document.getElementById("toggleBtn").addEventListener("click", () => {
//   document.getElementById("resultOutput").value = toggleYesNo();
// });