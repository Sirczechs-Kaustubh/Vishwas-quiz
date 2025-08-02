# GMAT Verbal Quiz

A lightweight, fully client-side quiz web-app for GMAT Verbal practice.  
Users can choose the question section (Reading Comprehension / Critical Reasoning), timer behaviour, and feedback mode, then work through a responsive, mobile-friendly interface that tracks results in real time.

---

## Features
| Feature | Details |
|---------|---------|
| **Pure front-end** | No build step, database, or server required – just open `quiz.html` in a browser. |
| **Section filter** | *All / RC / CR* toggle lets learners focus on specific question types. |
| **Timer modes** | • *None*  • *Per section* (counts up) • *Per question* (2-minute countdown & auto-advance). |
| **Immediate / End-of-quiz feedback** | Choose when explanations are revealed. |
| **Responsive design** | Clean layout with larger touch targets, flex-based controls, and card components that scale down to mobile widths. |
| **Results summary** | Auto-scored report shows ✔️/❌ per question, your answer, correct answer & explanation text. |

---

## File layout
├── quiz.html # Main page & structure
├── styles.css # Tailored Inter-font theme & component styles
├── quiz.js # Quiz engine (shuffling, timing, scoring, UI wiring)
└── quiz_data_with_passages.js # 

## Running locally
Clone / copy the repo.

Add your own quiz_data_with_passages.js following the schema above.

Open quiz.html in any modern browser (or serve with a tiny static server such as npx http-server . to avoid CORS issues if you later fetch data).
