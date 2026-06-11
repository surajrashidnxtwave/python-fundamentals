// ════════════════════════════════════════════════════════════════════
// ITEM BANK — kp_001: apply programming basics (variables, data types,
// variable assignment, comparison operators).
// 20 items: Recall 5 · Read 6 · Debug 4 · Implement 5
//
// IRT parameters (2PL):
//   b (difficulty) = levelOffset + difficultyOffset + jitter
//     levels:  Recall -0.8 · Read -0.4 · Debug 0.0 · Implement +0.6
//     difficulty: Easy -0.6 · Medium 0.0 · Hard +0.6
//   a (discrimination): 0.9 – 1.6
//
// type: "mcq" (options + correct index) | "text" (free input + accepted)
// ════════════════════════════════════════════════════════════════════

const PRACTICE_TITLE = "Programming Basics — Practice";
const PRACTICE_MINUTES = 25;

const ITEM_BANK = [

  // ── RECALL · EASY · MCQ ×3 ─────────────────────────────────────────
  {
    id: "R-E-1", level: "Recall", difficulty: "Easy", type: "mcq",
    a: 1.1, b: -1.45,
    question: "In Python, what is a 'variable'?",
    options: [
      "A name that stores a value",
      "A number that never changes",
      "A built-in function",
      "A line of output"
    ],
    correct: 0,
    explanation: "A variable is a name bound to a value — like a labelled box holding data you can use later."
  },
  {
    id: "R-E-2", level: "Recall", difficulty: "Easy", type: "mcq",
    a: 1.2, b: -1.35,
    question: "Which symbol ASSIGNS a value to a variable?",
    options: ["==", "=", ">", "!="],
    correct: 1,
    explanation: "A single = assigns: the value on the right is stored in the name on the left. Double == compares."
  },
  {
    id: "R-E-3", level: "Recall", difficulty: "Easy", type: "mcq",
    a: 1.0, b: -1.40,
    question: "What data type is the value True?",
    options: ["str", "int", "bool", "float"],
    correct: 2,
    explanation: "True and False are the two boolean (bool) values — the result of every comparison."
  },

  // ── RECALL · MEDIUM · MCQ ×2 ───────────────────────────────────────
  {
    id: "R-M-1", level: "Recall", difficulty: "Medium", type: "mcq",
    a: 1.3, b: -0.85,
    question: "What does the == operator do?",
    options: [
      "Stores the right value in the left name",
      "Tests whether two values are equal, returning True or False",
      "Adds two numbers",
      "Checks the data type of a value"
    ],
    correct: 1,
    explanation: "== is a comparison operator: it asks 'are these equal?' and returns the boolean True or False."
  },
  {
    id: "R-M-2", level: "Recall", difficulty: "Medium", type: "mcq",
    a: 1.2, b: -0.75,
    question: "Which value is a float?",
    options: ["42", "'42'", "4.2", "True"],
    correct: 2,
    explanation: "A float is a number with a decimal point. 42 is an int, '42' is a str, True is a bool."
  },

  // ── READ · EASY · MCQ ×3 ───────────────────────────────────────────
  {
    id: "D-E-1", level: "Read", difficulty: "Easy", type: "mcq",
    a: 1.1, b: -1.05,
    question: "What is the output of the following code?",
    code: "x = 5\nprint(x)",
    options: ["x", "5", "'x'", "Error"],
    correct: 1,
    explanation: "x holds 5, so print(x) shows 5."
  },
  {
    id: "D-E-2", level: "Read", difficulty: "Easy", type: "mcq",
    a: 1.0, b: -0.95,
    question: "What is the output of the following code?",
    code: "print(7 > 3)",
    options: ["True", "False", "7", "Error"],
    correct: 0,
    explanation: "7 is greater than 3, so the comparison evaluates to the boolean True."
  },
  {
    id: "D-E-3", level: "Read", difficulty: "Easy", type: "mcq",
    a: 1.2, b: -1.00,
    question: "What is the output of the following code?",
    code: "name = 'Sam'\nprint(name)",
    options: ["name", "Sam", "'name'", "Error"],
    correct: 1,
    explanation: "The variable name holds the string 'Sam', so print(name) outputs Sam."
  },

  // ── READ · MEDIUM · MCQ ×2 ─────────────────────────────────────────
  {
    id: "D-M-1", level: "Read", difficulty: "Medium", type: "mcq",
    a: 1.4, b: -0.40,
    question: "What is the output of the following code?",
    code: "a = 4\nb = 4\nprint(a == b)",
    options: ["True", "False", "8", "4"],
    correct: 0,
    explanation: "a and b both hold 4, and == tests equality. 4 == 4 is True."
  },
  {
    id: "D-M-2", level: "Read", difficulty: "Medium", type: "mcq",
    a: 1.3, b: -0.35,
    question: "What is the output of the following code?",
    code: "x = 10\nx = 3\nprint(x)",
    options: ["10", "3", "13", "Error"],
    correct: 1,
    explanation: "The second assignment replaces the first. x is reassigned to 3, so it prints 3."
  },

  // ── READ · HARD · TEXT (predict output) ×1 ─────────────────────────
  {
    id: "D-H-1", level: "Read", difficulty: "Hard", type: "text",
    a: 1.5, b: 0.25,
    question: "Predict the exact output of this code:",
    code: "score = 88\npassed = score >= 90\nprint(passed)",
    placeholder: "type the exact output",
    accepted: ["False"],
    explanation: "88 >= 90 is false, so passed holds the boolean False — that's what prints."
  },

  // ── DEBUG · EASY · MCQ ×2 ──────────────────────────────────────────
  {
    id: "B-E-1", level: "Debug", difficulty: "Easy", type: "mcq",
    a: 1.1, b: -0.65,
    question: "What is wrong with this code?",
    code: "5 = x\nprint(x)",
    options: [
      "Nothing — it stores 5 in x",
      "Assignment is backwards: it must be x = 5",
      "You cannot print a variable",
      "5 needs quotes"
    ],
    correct: 1,
    explanation: "Assignment goes value-into-name: the name must be on the left. Write x = 5, not 5 = x."
  },
  {
    id: "B-E-2", level: "Debug", difficulty: "Easy", type: "mcq",
    a: 1.0, b: -0.55,
    question: "This should TEST whether x equals 10, but it doesn't. What's wrong?",
    code: "x = 10\nif x = 10:\n    print('yes')",
    options: [
      "Nothing is wrong",
      "It should use == to compare, not a single =",
      "if cannot be used with numbers",
      "print needs no quotes"
    ],
    correct: 1,
    explanation: "Comparison needs ==. A single = is assignment and is not allowed inside an if condition."
  },

  // ── DEBUG · MEDIUM · TEXT (fix the code) ×2 ────────────────────────
  {
    id: "B-M-1", level: "Debug", difficulty: "Medium", type: "text",
    a: 1.4, b: 0.05,
    question: "Fix the comparison so it correctly tests whether age is equal to 18 (write the corrected condition):",
    code: "age = 18\nis_adult = age = 18   # Bug: should test equality",
    placeholder: "write the corrected right-hand side, e.g. age == 18",
    accepted: ["age == 18", "age==18"],
    explanation: "Use the comparison operator ==. is_adult = age == 18 stores True when age is 18."
  },
  {
    id: "B-M-2", level: "Debug", difficulty: "Medium", type: "text",
    a: 1.3, b: 0.10,
    question: "The result should be the number 12, but this prints '12' as text twice joined. Fix the first line so total is a number:",
    code: "total = '5'   # Bug: this is text, not a number\ntotal = total + 7",
    placeholder: "write the corrected first line, e.g. total = 5",
    accepted: ["total = 5", "total=5"],
    explanation: "'5' is a string. Remove the quotes so total is the int 5; then 5 + 7 gives the number 12."
  },

  // ── IMPLEMENT · EASY · TEXT ×2 ─────────────────────────────────────
  {
    id: "I-E-1", level: "Implement", difficulty: "Easy", type: "text",
    a: 1.1, b: -0.10,
    question: "Write a line that stores the number 100 in a variable called points:",
    placeholder: "write one line of code",
    accepted: ["points = 100", "points=100"],
    explanation: "Assignment is name = value: points = 100 stores 100 under the name points."
  },
  {
    id: "I-E-2", level: "Implement", difficulty: "Easy", type: "text",
    a: 1.0, b: 0.00,
    question: "Complete the line so result tests whether a is greater than b:",
    code: "result = ____",
    placeholder: "fill the blank",
    accepted: ["a > b", "a>b"],
    explanation: "The greater-than operator > compares a and b and returns True or False."
  },

  // ── IMPLEMENT · MEDIUM · TEXT ×2 ───────────────────────────────────
  {
    id: "I-M-1", level: "Implement", difficulty: "Medium", type: "text",
    a: 1.4, b: 0.55,
    question: "Complete the line so is_equal is True only when x and y hold the same value:",
    code: "is_equal = ____",
    placeholder: "fill the blank",
    accepted: ["x == y", "x==y"],
    explanation: "== tests equality. x == y evaluates to True when the two values match, otherwise False."
  },
  {
    id: "I-M-2", level: "Implement", difficulty: "Medium", type: "text",
    a: 1.3, b: 0.65,
    question: "Complete the line so within_range is True when n is at least 1 AND at most 10 is NOT required — just test n is 5 or more:",
    code: "within_range = ____",
    placeholder: "fill the blank, e.g. n >= 5",
    accepted: ["n >= 5", "n>=5"],
    explanation: ">= is 'greater than or equal to'. n >= 5 is True for 5 and anything above it."
  },

  // ── IMPLEMENT · HARD · TEXT ×1 ─────────────────────────────────────
  {
    id: "I-H-1", level: "Implement", difficulty: "Hard", type: "text",
    a: 1.6, b: 1.20,
    question: "Complete the line so beat_record is True only when new_score is strictly greater than best:",
    code: "best = 250\nnew_score = 300\nbeat_record = ____",
    placeholder: "fill the blank",
    accepted: ["new_score > best", "new_score>best"],
    explanation: "Strictly greater means the > operator (not >=). new_score > best is True when 300 beats 250."
  },

];

// Blueprint from the MA practice_spec: 10 questions.
// (kp_001 ceiling is Implement; no Approach items at this level.)
const PRACTICE_BLUEPRINT = {
  Recall: 2,
  Read: 3,
  Debug: 2,
  Implement: 3,
};

// In-video predict popups handle immediate retrieval practice, so the
// full bank is available to the adaptive session.
const QUICK_CHECK_IDS = [];
