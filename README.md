# EcoSphere – Environmental Education & Sustainability by Yogesh B Gawali

[![Open Live Demo](https://img.shields.io/badge/Open_Live_Demo-GitHub_Pages-16a34a?style=for-the-badge&logo=github)](https://yogeshgawali-ghrcemn.github.io/Environmentalstudies/)

**EcoSphere** is a 100% static, offline-capable, client-side educational web application designed to help diploma and undergraduate students, educators, and Eco-Clubs explore environmental science and sustainability through **Understand → Explore → Evaluate** interactive learning experiences.

---

## Key Features

- **10 Curriculum-Aligned Modules**:
  1. Introduction to Environmental Education (Animated ecosystem food web & 10% energy flow)
  2. Natural Resources and Conservation (Water cycle, Rainwater harvesting calculator, Groundwater depletion, Deforestation impact, Energy comparison)
  3. Ecosystems and Biodiversity (Virtual trophic population dynamics & Indian biodiversity reserves)
  4. Environmental Pollution (Air dispersion/AQI, River DO sag, Noise dB visualizer, Plastic accumulation, Source identification)
  5. Climate Change and Global Warming (Greenhouse radiative balance, Illustrative warming charts, Sea-level rise, Carbon footprint & Tree sequestration calculators)
  6. Renewable Energy and Sustainable Technologies (Solar PV math, Wind turbine cubic power law, Household kWh audit, Smart Home Grid simulation)
  7. Waste Management and Circular Economy (Drag-and-drop waste segregation game, Virtual composting, Recycling loop, Waste calculator, Circular economy, E-waste challenge)
  8. Sustainable Development & Environmental Management (Interactive 17 UN SDGs Explorer & Indian Environmental Laws)
  9. Practical Environmental Activities (10 complete field/lab protocols with observation tables and viva Q&A)
  10. Assessment and Student Learning (Multi-format offline question bank with instant feedback)
- **Zero External Runtime Dependencies**: No backend, no database, no login, and no external API or CDN calls.
- **Classroom & Accessibility Ready**: Light/Dark mode, Projector large-text toggle, collapsible guides, responsive 3-panel layout, and keyboard shortcuts (`Space` Play/Pause, `→` Step, `←` Step Back, `R` Reset).
- **Local Progress Persistence**: Safely saves completed topics, lab activities, quiz best scores, and theme in `localStorage` with graceful fallback.

---

## Technology Stack

- **React 18 + TypeScript + Vite**
- **Tailwind CSS**
- **Zustand** (learning & simulation state management)
- **HTML5 Canvas API** + `requestAnimationFrame` custom simulation engine
- **Chart.js** (`react-chartjs-2`)
- **KaTeX** (scientific formulas bundled locally)
- **Lucide React** (offline SVG icons)
- **Vitest** (unit testing)

---

## Local Setup & Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run unit tests
npm test

# Build static production bundle into dist/
npm run build

# Preview static production build locally
npm run preview
```

---

## GitHub Pages Deployment

The included workflow at `.github/workflows/deploy.yml` automatically runs `npm ci`, `npm test`, and `npm run build` (setting `VITE_BASE_PATH` to `/<repository-name>/`), then deploys `dist/` to GitHub Pages on every push to `main`.

To enable it on GitHub:
1. Push this repository to GitHub with `main` as the default branch.
2. Open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Update the Live Demo badge URL in this `README.md` if your GitHub username or repository name differs.
