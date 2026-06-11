// ════════════════════════════════════════════════════════════════════
// ITEM BANK — kp_004/005/006: input handling, string indexing, and
// boolean logic.
// 22 items: Recall 5 · Read 6 · Debug 4 · Approach 3 · Implement 4
//
// IRT parameters (2PL):
//   b (difficulty) = levelOffset + difficultyOffset + jitter
//     levels:  Recall -0.8 · Read -0.4 · Debug 0.0 · Approach +0.3 · Implement +0.6
//     difficulty: Easy -0.6 · Medium 0.0 · Hard +0.6
//   a (discrimination): 0.9 – 1.6
//
// type: "mcq" (options + correct index) | "text" (free input + accepted)
// ════════════════════════════════════════════════════════════════════

const PRACTICE_TITLE = "Input, Strings & Boolean Logic — Practice";
const PRACTICE_MINUTES = 25;

const ITEM_BANK = [

  // ── RECALL · EASY · MCQ ×3 ─────────────────────────────────────────
  {
    id: "R-E-1", level: "Recall", difficulty: "Easy", type: "mcq",
    a: 1.1, b: -1.45,
    question: "What does input() do in Python?",
    options: [
      "Pauses the program and waits for the user to type",
      "Prints text to the screen",
      "Adds two numbers",
      "Deletes a variable"
    ],
    correct: 0,
    explanation: "input() stops the program and waits for the user to type something and press enter."
  },
  {
    id: "R-E-2", level: "Recall", difficulty: "Easy", type: "mcq",
    a: 1.2, b: -1.35,
    question: "What is the index of the FIRST character in a Python string?",
    options: ["1", "0", "-1", "It depends"],
    correct: 1,
    explanation: "Python indexing starts at 0 — the first character is always at index 0."
  },
  {
    id: "R-E-3", level: "Recall", difficulty: "Easy", type: "mcq",
    a: 1.0, b: -1.40,
    question: "Which two values are the booleans in Python?",
    options: ["Yes and No", "1 and 0", "True and False", "On and Off"],
    correct: 2,
    explanation: "The two boolean values are True and False — the result of every comparison."
  },

  // ── RECALL · MEDIUM · MCQ ×2 ───────────────────────────────────────
  {
    id: "R-M-1", level: "Recall", difficulty: "Medium", type: "mcq",
    a: 1.3, b: -0.85,
    question: "What TYPE does input() always return?",
    options: ["int", "str (a string)", "bool", "It depends on what is typed"],
    correct: 1,
    explanation: "input() always returns a string — even if the user types digits like 42, you get the text '42'."
  },
  {
    id: "R-M-2", level: "Recall", difficulty: "Medium", type: "mcq",
    a: 1.2, b: -0.75,
    question: "What does the negative index -1 refer to?",
    options: [
      "The first character",
      "An error — negatives are not allowed",
      "The last character of the string",
      "The space before the string"
    ],
    correct: 2,
    explanation: "Negative indices count from the end: -1 is the last character, -2 the second-to-last."
  },

  // ── READ · EASY · MCQ ×3 ───────────────────────────────────────────
  {
    id: "D-E-1", level: "Read", difficulty: "Easy", type: "mcq",
    a: 1.1, b: -1.05,
    question: "What is the output of the following code?",
    code: "s = 'hello'\nprint(s[0])",
    options: ["hello", "h", "o", "Error"],
    correct: 1,
    explanation: "Index 0 is the first character — 'h'."
  },
  {
    id: "D-E-2", level: "Read", difficulty: "Easy", type: "mcq",
    a: 1.0, b: -0.95,
    question: "What is the output of the following code?",
    code: "print(2 == 2)",
    options: ["True", "False", "2", "Error"],
    correct: 0,
    explanation: "== tests equality. 2 equals 2, so the result is the boolean True."
  },
  {
    id: "D-E-3", level: "Read", difficulty: "Easy", type: "mcq",
    a: 1.2, b: -1.00,
    question: "What is the output of the following code?",
    code: "print(True and False)",
    options: ["True", "False", "None", "Error"],
    correct: 1,
    explanation: "'and' is True only when BOTH sides are true. False is present, so the result is False."
  },

  // ── READ · MEDIUM · MCQ ×2 ─────────────────────────────────────────
  {
    id: "D-M-1", level: "Read", difficulty: "Medium", type: "mcq",
    a: 1.4, b: -0.40,
    question: "What is the output of the following code?",
    code: "name = 'Alice'\nprint(name[-1])",
    options: ["A", "e", "c", "Error"],
    correct: 1,
    explanation: "-1 is the last character of 'Alice' — 'e'."
  },
  {
    id: "D-M-2", level: "Read", difficulty: "Medium", type: "mcq",
    a: 1.3, b: -0.35,
    question: "What is the output of the following code?",
    code: "x = 7\nprint(x > 3 or x > 100)",
    options: ["True", "False", "7", "Error"],
    correct: 0,
    explanation: "'or' is True if EITHER side is true. x > 3 is True (7 > 3), so the whole thing is True."
  },

  // ── READ · HARD · TEXT (predict output) ×1 ─────────────────────────
  {
    id: "D-H-1", level: "Read", difficulty: "Hard", type: "text",
    a: 1.5, b: 0.25,
    question: "Predict the exact output of this code:",
    code: "first = 'B'\nprint(first.lower() in 'aeiou')",
    placeholder: "type the exact output",
    accepted: ["False"],
    explanation: "first.lower() is 'b'. 'b' is not one of the vowels in 'aeiou', so the result is False."
  },

  // ── DEBUG · EASY · MCQ ×2 ──────────────────────────────────────────
  {
    id: "B-E-1", level: "Debug", difficulty: "Easy", type: "mcq",
    a: 1.1, b: -0.65,
    question: "What is wrong with this code?",
    code: "s = 'hi'\nprint(s[5])",
    options: [
      "Nothing — it prints 'i'",
      "Index 5 is out of bounds; 'hi' has indices 0 and 1",
      "Strings cannot be printed",
      "Quotes should be double quotes"
    ],
    correct: 1,
    explanation: "'hi' has only indices 0 and 1. Index 5 doesn't exist → IndexError."
  },
  {
    id: "B-E-2", level: "Debug", difficulty: "Easy", type: "mcq",
    a: 1.0, b: -0.55,
    question: "This should TEST equality but it errors. What's wrong?",
    code: "x = 5\nif x = 5:\n    print('yes')",
    options: [
      "Nothing is wrong",
      "It must use == to compare, not a single =",
      "if cannot use numbers",
      "print needs no quotes"
    ],
    correct: 1,
    explanation: "Comparison needs ==. A single = is assignment and isn't allowed in an if condition."
  },

  // ── DEBUG · MEDIUM · TEXT (fix the code) ×2 ────────────────────────
  {
    id: "B-M-1", level: "Debug", difficulty: "Medium", type: "text",
    a: 1.4, b: 0.05,
    question: "This should grab the FIRST letter but gets the second. Fix the index:",
    code: "name = 'Sam'\nfirst = name[1]   # Bug: gives 'a', should give 'S'",
    placeholder: "write the corrected expression, e.g. name[0]",
    accepted: ["name[0]", "name [0]"],
    explanation: "Indexing starts at 0, so the first character is name[0] → 'S'."
  },
  {
    id: "B-M-2", level: "Debug", difficulty: "Medium", type: "text",
    a: 1.3, b: 0.10,
    question: "age comes from input() so it's text, and the comparison fails. Fix the first line so age is a number:",
    code: "age = input('Age: ')        # returns a string like '20'\nis_adult = age >= 18        # Bug: comparing str to int",
    placeholder: "write the corrected first line, e.g. age = int(input('Age: '))",
    accepted: ["age = int(input('Age: '))", "age=int(input('Age: '))", "age = int(input())", "age=int(input())"],
    explanation: "input() returns a string. Wrap it in int(...) so age is a number you can compare with >=."
  },

  // ── APPROACH · EASY · MCQ ×2 ───────────────────────────────────────
  {
    id: "A-E-1", level: "Approach", difficulty: "Easy", type: "mcq",
    a: 1.1, b: -0.35,
    question: "You want to check if a name starts with a vowel, ignoring capitalisation. What's the right plan?",
    options: [
      "Take name[0], lowercase it, then test if it's in 'aeiou'",
      "Compare the whole name to 'aeiou'",
      "Use name[-1] for the first letter",
      "Check if 'aeiou' is in name"
    ],
    correct: 0,
    explanation: "Grab the first character (name[0]), normalise the case with .lower(), then test membership: first in 'aeiou'."
  },
  {
    id: "A-E-2", level: "Approach", difficulty: "Easy", type: "mcq",
    a: 1.0, b: -0.25,
    question: "A user types their age into input(). You need to test if it's at least 18. What's the right FIRST step?",
    options: [
      "Compare the input directly: text >= 18",
      "Convert the input to an int with int(...) before comparing",
      "Use input() twice",
      "Take the last character of the input"
    ],
    correct: 1,
    explanation: "input() gives a string; comparing a string to a number errors. Convert it first with int(...)."
  },

  // ── APPROACH · MEDIUM · MCQ ×1 ─────────────────────────────────────
  {
    id: "A-M-1", level: "Approach", difficulty: "Medium", type: "mcq",
    a: 1.3, b: 0.30,
    question: "You must accept a number only if it is between 1 and 10 inclusive. Which condition expresses that?",
    options: [
      "n > 1 or n < 10",
      "n >= 1 and n <= 10",
      "n >= 1 or n <= 10",
      "n > 1 and n > 10"
    ],
    correct: 1,
    explanation: "Both bounds must hold, so use 'and'. Inclusive means >= and <=: n >= 1 and n <= 10."
  },

  // ── IMPLEMENT · EASY · TEXT ×2 ─────────────────────────────────────
  {
    id: "I-E-1", level: "Implement", difficulty: "Easy", type: "text",
    a: 1.1, b: -0.10,
    question: "Complete the line so first holds the first character of s:",
    code: "first = ____",
    placeholder: "fill the blank",
    accepted: ["s[0]"],
    explanation: "The first character is always at index 0 → s[0]."
  },
  {
    id: "I-E-2", level: "Implement", difficulty: "Easy", type: "text",
    a: 1.0, b: 0.00,
    question: "Complete the line so last holds the LAST character of s (any length):",
    code: "last = ____",
    placeholder: "fill the blank",
    accepted: ["s[-1]"],
    explanation: "s[-1] always gives the last character, regardless of the string's length."
  },

  // ── IMPLEMENT · MEDIUM · TEXT ×1 ───────────────────────────────────
  {
    id: "I-M-1", level: "Implement", difficulty: "Medium", type: "text",
    a: 1.4, b: 0.55,
    question: "Complete the line so is_vowel is True when the first letter of name is a vowel (case-insensitive):",
    code: "is_vowel = name[0].lower() ____ 'aeiou'",
    placeholder: "fill the blank operator",
    accepted: ["in"],
    explanation: "The in operator tests membership: name[0].lower() in 'aeiou' is True when the letter is a vowel."
  },

  // ── IMPLEMENT · HARD · TEXT ×1 ─────────────────────────────────────
  {
    id: "I-H-1", level: "Implement", difficulty: "Hard", type: "text",
    a: 1.6, b: 1.20,
    question: "Complete the line so ok is True only when x is between 1 and 10 inclusive:",
    code: "ok = ____",
    placeholder: "fill the blank, e.g. x >= 1 and x <= 10",
    accepted: ["x >= 1 and x <= 10", "x>=1 and x<=10", "1 <= x <= 10", "1<=x<=10"],
    explanation: "Both conditions must hold, joined with 'and': x >= 1 and x <= 10 (Python also allows 1 <= x <= 10)."
  },

];

// Blueprint from the MA practice_spec: 12 questions.
const PRACTICE_BLUEPRINT = {
  Recall: 2,
  Read: 3,
  Debug: 2,
  Approach: 2,
  Implement: 3,
};

// In-video predict popups handle immediate retrieval practice, so the
// full bank is available to the adaptive session.
const QUICK_CHECK_IDS = [];
