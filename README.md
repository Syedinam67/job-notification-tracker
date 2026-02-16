# Job Notification Tracker — Precision Build

A high-performance, SaaS-style job discovery and tracking system built with a focus on precision matching and premium desktop aesthetics. This application provides a comprehensive workspace for job seekers to manage their entire search lifecycle from discovery to shipment.

## 🚀 Key Features

### 🎯 1. Intelligent Scoring Engine
The heart of the application is a weighted scoring system that evaluates every job against your unique profile.
- **Title Match (25pts)**: Scans job titles for target role keywords.
- **Description Match (15pts)**: Analyzes job descriptions for keyword density.
- **Location Preference (15pts)**: Prioritizes roles in your chosen cities.
- **Work Mode (10pts)**: Weights Remote, Hybrid, or Onsite roles based on your choice.
- **Skill Alignment (15pts)**: Maps your technical stack to job requirements.
- **Recency (5pts)**: Boosts roles posted within the last 48 hours.

### 📅 2. Automated 9AM Digest
Simulated morning reports that surface the **Top 10** high-match roles.
- **Ranking**: Sorts jobs by match score and recency.
- **Persistence**: Your daily digest stays consistent throughout the day.
- **Updates Feed**: Track your daily application activity in a professional log format.

### 📊 3. Precision Workspace Components
- **Pulse Dashboard**: Advanced market coverage with multi-parameter filtering (Location, Status, Experience, Sorting).
- **Curated Roles**: A secure bookmarking system for high-priority leads.
- **Engine Settings**: Fine-tune your matching parameters and minimum score thresholds via a dedicated profile center.

### 🛡️ 4. Validation & Submission System
Built-in quality assurance tools to ensure professional delivery.
- **10-Point Test Checklist**: Enforces functional validation (Preferences, Scoring, Toggles, Persistence, etc.).
- **Artifact Proofing**: Integrated collection of Lovable, GitHub, and Deployment links with real-time URL validation.
- **Shipment Gateway**: A locked-down launch sequence that only activates once all tests and proofs are verified.

## 📁 Project Structure

```text
├── src/
│   ├── App.jsx            # Main application logic & Router setup
│   ├── jobsData.js        # Seed database (60+ high-quality roles)
│   ├── index.css          # Premium Design System (KodNest standard)
│   └── main.jsx           # Entry point
├── index.html             # Base template
├── README.md              # Project documentation
└── package.json           # Dependency management
```

## 🛠️ Technical Stack

- **Core**: React 18, Vite
- **Navigation**: React Router v7 (Native routing)
- **Icons**: Lucide React (Premium iconography)
- **Persistence**: Browser LocalStorage API
- **Design**: Vanilla CSS with a strict Typography & Spacing system.

## 🛤️ Routing Map

- `/` : Welcome / Entry point
- `/dashboard` : Pulse Dashboard
- `/saved` : Curated Roles
- `/digest` : 9AM Digest & Updates
- `/settings` : Profile & Matching Engine
- `/jt/proof` : Artifact Collection & Step Summary
- `/jt/07-test` : Validation Test Workspace
- `/jt/08-ship` : Final Shipment Gateway

## 🧪 Validation Criteria (The 10-Point Suite)

1. **Preference Persistence**: Settings survive refresh.
2. **Scoring Accuracy**: Match scores follow the 100pt rule.
3. **Toggle Logic**: "Show Only Matches" accurately filters by threshold.
4. **Bookmark Persistence**: Saved jobs remain after reload.
5. **External Links**: Job application URLs open safely in new tabs.
6. **Status Persistence**: Application status (Applied/Rejected) is saved.
7. **Filter Integrity**: Multi-category filters work in combination.
8. **Digest Logic**: Correct ranking of Top 10 high-score roles.
9. **Digest Recency**: Daily reports persist for the current date.
10. **Console Health**: Zero errors on core application routes.

## 🏁 Installation & Development

1. **Clone & Install**:
   ```bash
   git clone [your-repo-link]
   npm install
   ```
2. **Start Dev Server**:
   ```bash
   npm run dev
   ```
3. **Build Product**:
   ```bash
   npm run build
   ```

---
*Developed as a premium build for the Advanced Agentic Coding track.*
