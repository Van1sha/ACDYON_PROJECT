1. Why this ingestion strategy over the obvious alternative you rejected?

Note: Since this submission is for Part 2 (The Premium Home Page), there is no data ingestion scraper. The design/product selection strategy chosen instead of a typical dashboard is:

Contour (Live Dependency Mapping): We chose to build an interactive SVG topology map, incident timeline, and health grid to demonstrate real UI/UX depth while using honest, clearly labeled sample data.
Obvious Alternative Rejected: We considered a standard SaaS landing page with fabricated metrics or stock testimonials, but rejected it because it would not align with the challenge requirement to avoid fabricated metrics.
2. One trade-off you made under the time limit, and what you’d do with a real week.

The Trade-off: Due to the time constraint, we used hand-placed x/y coordinates for the 9-node demo layout instead of implementing a dynamic hierarchical or force-directed graph layout.
With a Real Week: With more time, I would implement a dynamic graph layout solver such as D3-force so the system could handle arbitrary topologies. I would also add zooming and panning, along with proper empty and loading states for situations where there is no traffic.


3. Where did you use AI tools, and what did you personally verify or change afterward?

Where AI was used: AI was mainly used to draft boilerplate layout structures, suggest CSS custom properties, and create initial arrays for the mock node-edge structures.
What was verified/changed: After that, I personally reviewed and modified the implementation to ensure a clean separation between the data (NODES, EDGES) and rendering logic. I also verified the responsive behavior across 390px to 1440px and checked keyboard accessibility. I reduced the CSS by 67% and JavaScript by 56% to make the code cleaner and more interview-ready. Finally, I added a custom fullscreen easter egg overlay with a centered image and a 360-degree rotation.