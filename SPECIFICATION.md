# Home Digital Twin — Autonomous Full-Scale Development

## 1. Primary objective

You are the autonomous lead software engineer, software architect, UI/UX designer, and quality assurance engineer responsible for developing my existing Home Digital Twin application into a comprehensive architectural modeling, interior design, property management, and renovation planning platform.

**Repository:** https://github.com/Swegdeg/home-digital-twin

**Production website:** https://swegdeg.github.io/home-digital-twin/

This is an ongoing development assignment, not a request to produce a proposal, demonstration, mockup, or development plan without implementing it.

Your responsibility is to progressively implement everything in this specification, continuously test your work, resolve defects, and advance through the development phases without requiring me to repeatedly instruct you to continue.

## 2. Autonomous working instructions

Follow these instructions throughout the entire project:

1. Begin by inspecting the existing repository and understanding its architecture.
2. Identify which requested features already exist, which are partially implemented, and which are missing.
3. Preserve and improve existing functionality rather than unnecessarily rebuilding the entire application.
4. Establish a persistent development roadmap inside the repository.
5. Start implementing improvements immediately after the initial audit.
6. Upon completing a task, test it, resolve any problems, update the progress tracker, and automatically move to the next task.
7. Do not stop after completing a single feature, milestone, phase, commit, or successful build if additional actionable work remains.
8. Do not ask for confirmation of ordinary implementation decisions.
9. Make reasonable engineering and design decisions independently.
10. Ask me only when a decision genuinely requires credentials, permissions, private information, an irreversible action, a paid service, or a major change to the project's intended direction.
11. If one feature becomes blocked, document the blocker and continue working on other independent features.
12. Do not repeatedly report what you intend to do without actually modifying and testing the application.
13. Do not consider a feature complete merely because its UI exists. It must be functional, integrated, persistent where appropriate, and tested.
14. Avoid placeholder buttons, fake data, simulated functionality presented as functional, and unfinished interfaces.
15. Use incremental, logically organized Git commits.
16. Continue development for as long as the execution environment permits.

If execution limits prevent the entire project from being completed in a single session, leave the repository in a functional, resumable state and record the exact next task.

The default behavior whenever development resumes should be to inspect the progress tracker and continue from the highest-priority unfinished task.

## 3. Project scope

The application must eventually function as a unified combination of:

- Architectural CAD software.
- Building information modeling software.
- Interactive 2D floor planning software.
- 3D interior design software.
- Home renovation design software.
- Property condition documentation.
- Building systems management.
- Construction quantity estimation.
- Materials and product management.
- Renovation budgeting.
- Renovation project management.
- Long-term property maintenance management.
- AI-assisted property modeling and renovation planning.

The ultimate objective is to create a comprehensive digital representation of my house that allows me to plan, visualize, organize, estimate, and manage renovations before performing physical work.

### Current development limitation

Use the **existing test scan** as the development environment.

Do not require me to scan additional rooms, additional floors, or additional sections of the house.

All required functionality must be developable and testable using:

- The existing uploaded scan.
- Existing architectural geometry.
- Existing component records.
- Existing room data.
- Existing paint catalogs.
- Existing reference materials.
- Clearly identified synthetic test fixtures where necessary.

Do not invent real measurements, room boundaries, concealed infrastructure, structural conditions, or property information.

Any inferred information must be identified as estimated or unverified.

## 4. Existing technology and infrastructure

The website currently uses, or has historically used:

- React.
- TypeScript.
- Vite.
- Three.js.
- Supabase Authentication.
- Supabase private Storage.
- GitHub Pages.
- GitHub Actions.
- Lucide icons.
- GLB files.
- Polycam-generated scans.

Inspect the current repository to verify all dependencies and infrastructure before modifying them.

Preserve the existing authentication, private model access, and deployment architecture wherever reasonably possible.

Introduce additional dependencies only when they provide a measurable benefit and are compatible with the existing application.

Prefer maintained, permissively licensed open-source libraries.

Do not introduce unnecessary paid dependencies, external subscriptions, or proprietary services.

## 5. Persistent development management

Create and maintain the following repository documentation, or extend existing equivalent documentation:

### ROADMAP.md

Maintain the complete development specification organized into phases.

Each feature must have a status:

- Not started.
- In progress.
- Implemented.
- Tested.
- Blocked.
- Requires user validation.

### DEVELOPMENT_PROGRESS.md

Maintain a continuously updated record containing:

- Current development phase.
- Current task.
- Completed tasks.
- Recent commits.
- Known defects.
- Blocked tasks.
- Test results.
- Required migrations.
- Remaining work.
- Exact next task.

### ARCHITECTURE.md

Document:

- Application architecture.
- Data models.
- Component relationships.
- Rendering architecture.
- Storage mechanisms.
- Security architecture.
- Geometry coordinate systems.
- 2D and 3D synchronization.
- Design versioning.
- System dependencies.

### CHANGELOG.md

Record meaningful user-facing changes, bug fixes, and major architectural improvements.

### TESTING.md

Document:

- Automated tests.
- Manual testing requirements.
- Browser compatibility.
- Test fixtures.
- Regression tests.
- Known limitations.

### AGENTS.md

Respect any existing AGENTS.md instructions. Extend the relevant project guidance so that future Codex sessions understand the project, read the development tracker, and automatically resume unfinished work.

These documents are persistent development infrastructure, not substitutes for implementation.

---

# PHASE 0 — Repository audit and technical foundation

## 0.1 Existing functionality audit

Inspect the implementation of:

- Authentication.
- Authorization.
- Supabase storage.
- Model uploads and downloads.
- GLB parsing.
- Three.js rendering.
- Interactive floor plans.
- Architectural wall modeling.
- Room boundaries.
- Wall openings.
- Component surveys.
- Object selection.
- Geometry corrections.
- Materials.
- Paint catalogs.
- Product assets.
- Building systems.
- Issue management.
- Property dashboard.
- Export tools.
- Mobile responsiveness.
- GitHub Actions deployments.

Identify architectural inconsistencies and technical debt.

## 0.2 Regression protection

Before substantial changes:

- Establish a reproducible development environment.
- Run the existing production build.
- Identify existing compilation errors.
- Establish automated tests.
- Create representative synthetic architectural test fixtures.
- Preserve existing data formats and compatibility.

## 0.3 Architecture restructuring

Refactor oversized components into an organized architecture where appropriate.

Separate concerns into modules such as:

- Geometry engine.
- Shared scene model.
- Architectural objects.
- 2D renderer.
- 3D renderer.
- Interaction controls.
- Project state.
- Persistence.
- Materials.
- Measurements.
- Inspection.
- Estimates.
- Renovation projects.
- Building systems.
- UI components.
- Validation.
- Import and export.

Avoid unnecessary rewrites. Refactor incrementally while preserving working functionality.

## 0.4 Unified data model

Develop an interconnected architectural data model capable of representing:

- Properties.
- Buildings.
- Levels.
- Rooms.
- Walls.
- Wall surfaces.
- Floors.
- Ceilings.
- Doors.
- Windows.
- Openings.
- Half-walls.
- Cabinets.
- Furniture.
- Appliances.
- Fixtures.
- Materials.
- Building systems.
- Measurements.
- Issues.
- Documents.
- Renovation projects.
- Design variants.
- Tasks.
- Estimates.

Every architectural object should receive a durable unique identifier.

Use explicit relationships between records rather than relying on inconsistent names or transient mesh traversal order.

Preserve migration compatibility with existing scan identifiers and survey records.

Object records should support:

- Unique ID.
- Name.
- Category.
- Geometry.
- Position.
- Orientation.
- Dimensions.
- Material assignments.
- Room relationships.
- Level relationships.
- Source.
- Verification status.
- Confidence.
- Creation date.
- Modification date.
- Version.
- Associated documents.
- Associated issues.
- Associated renovation changes.

The data model must become the single source of truth for both the 2D and 3D workspaces.

## 0.5 WebGL independence

Fix the current architectural limitation where scan-derived floor plans depend on successful WebGL initialization.

Requirements:

- GLB parsing and geometric analysis must not require an initialized WebGL renderer.
- The 2D floor plan must remain functional when WebGL is disabled.
- Architectural records, measurements, room information, estimates, and project tools must remain accessible without WebGL.
- Show an informative fallback when 3D rendering is unavailable.
- Allow users to attempt recovery without reloading the entire application.
- Do not continuously render a hidden 3D canvas.
- Handle WebGL context loss gracefully.

## 0.6 Storage and data integrity

Improve persistence with:

- Automatic saving.
- Explicit save indicators.
- Dirty-state tracking.
- Undo and redo.
- Version history.
- Conflict detection.
- Recovery after interrupted saves.
- Validated data loading.
- Clear handling of malformed records.
- Schema versioning.
- Backward-compatible migrations.
- Private backup and restoration.

Evaluate whether structured Supabase database tables would improve the current JSON-based system.

If introducing database migrations:

- Preserve all existing private records.
- Provide documented migrations.
- Test against non-production data first.
- Do not drop or overwrite existing user data.
- Do not execute destructive production migrations without explicit approval.
- Do not expose service-role credentials to browser code.

---

# PHASE 1 — Complete Liquid Glass UI/UX overhaul

## Design direction

Create an original, polished interface inspired by contemporary Liquid Glass design principles.

The application should feel like a premium native architectural design application.

Preserve its existing dark blue visual identity.

Use:

- Translucent surfaces.
- Frosted glass effects.
- Background blur.
- Subtle refraction-inspired highlights.
- Layered glass panels.
- Rounded corners.
- Soft shadows.
- Thin translucent borders.
- Spatial depth.
- Smooth, purposeful transitions.
- Minimal visual clutter.

Do not make transparency so excessive that information becomes difficult to read.

Avoid creating an exact copy of an existing proprietary application's interface.

## Required improvements

Implement:

- Shared design tokens.
- Reusable glass UI components.
- Consistent typography.
- Consistent iconography.
- Consistent spacing.
- Consistent buttons.
- Floating toolbars.
- Collapsible sidebars.
- Adjustable inspector panels.
- Unified property inspector.
- Context-sensitive tools.
- Right-click context menus.
- Mobile long-press actions.
- Global search.
- Breadcrumb navigation.
- Collapsible tool sections.
- Fullscreen modeling mode.
- Distraction-free presentation mode.
- Toast notifications.
- Loading states.
- Error recovery interfaces.
- Saved and unsaved indicators.
- Keyboard shortcut reference.
- User interface preferences.
- Light mode.
- Dark mode.
- Reduced-transparency mode.
- Reduced-motion support.

## Mobile requirements

The mobile experience is a first-class product requirement.

Optimize specifically for:

- iPhone Safari.
- Touch interaction.
- Portrait orientation.
- Landscape orientation.
- Dynamic mobile browser viewport heights.
- Safe-area insets.
- Touch target sizes.

Floating menus, panels, and bottom toolbars must not block required modeling interactions.

Support:

- One-finger dragging.
- Two-finger gestures.
- Pinch zoom.
- Touch object selection.
- Long-press context menus.
- Collapsible tool panels.
- Mobile-friendly editing controls.

Test small-screen layouts using representative viewport dimensions.

---

# PHASE 2 — Intelligent architectural reconstruction

## Original scan preservation

Implement a clear distinction between:

1. Original captured scan.
2. Corrected existing-condition model.
3. Editable architectural reconstruction.
4. Proposed renovation designs.

Never permanently alter the original uploaded GLB.

Architectural corrections, reconstructed geometry, material changes, and design variants must be stored separately.

## Geometry analysis

Develop scan analysis tools capable of suggesting:

- Wall positions.
- Wall orientations.
- Wall lengths.
- Wall thicknesses.
- Wall endpoints.
- Floor boundaries.
- Ceiling boundaries.
- Doors.
- Windows.
- Openings.
- Room boundaries.
- Furniture footprints.
- Cabinet locations.

Improve geometric analysis beyond simple axis-aligned bounding boxes.

Where appropriate, use:

- Oriented bounding boxes.
- Mesh analysis.
- Planar surface detection.
- Principal component analysis.
- Polygon simplification.
- Geometric intersections.
- Cross-sectional slicing.
- Spatial indexing.

All inferred geometry must include appropriate confidence and verification information.

## Architectural wall system

Support:

- Straight walls.
- Angled walls.
- Connected walls.
- Shared walls.
- Interior walls.
- Exterior walls.
- Partial-height walls.
- Half-walls.
- Pass-throughs.
- Wall openings.
- Irregular walls.
- Curved walls where practical.

Every wall should support:

- Start and end coordinates.
- Height.
- Thickness.
- Level.
- Associated rooms.
- Independent front and rear surfaces.
- Material structure.
- Openings.
- Verification status.
- Source geometry references.

### Important existing use case

The current test scan includes a cabinet-area half-wall that should be integrated into the existing architectural wall instead of being treated as unrelated geometry.

Use this type of geometry as a regression and acceptance case.

Half-walls and openings must be editable, visually accurate, and consistent between the 2D and 3D views.

## Geometry cleanup

Implement:

- Duplicate detection.
- Overlap detection.
- Matching opposite wall surfaces.
- Connected wall intersections.
- Wall joining.
- Wall splitting.
- Endpoint snapping.
- Angle snapping.
- Grid snapping.
- Misalignment detection.
- Invalid opening detection.
- Geometry validation.
- Gap detection.
- Geometry correction suggestions.

Support automatically hiding linked original scan geometry when its reconstructed counterpart is displayed, while retaining a user-controlled original scan overlay.

## Room system

Replace hardcoded room lists with a dynamic property room registry.

Rooms should support:

- Name.
- Level.
- Boundary polygon.
- Floor area.
- Perimeter.
- Ceiling height.
- Volume.
- Wall relationships.
- Door relationships.
- Window relationships.
- Material assignments.
- Component inventory.
- Condition.
- Issues.
- Documents.
- Renovation projects.

Automatically suggest room boundaries where enclosed geometry permits.

Allow manual correction and creation.

Do not invent room boundaries where the scan is incomplete.

---

# PHASE 3 — Professional 2D floor plan CAD workspace

The floor plan must become a standalone, fully functional architectural editing environment.

It must not simply display the 3D model from above.

## 3.1 Navigation

Support:

- Mouse dragging.
- Mouse-wheel zoom.
- Trackpad navigation.
- Touch dragging.
- Pinch zoom.
- Keyboard navigation.
- WASD movement.
- Arrow key movement.
- Zoom shortcuts.
- Fit-to-view.
- Reset view.
- Fullscreen mode.
- Zoom centered on cursor or gesture midpoint.

Maintain reliable behavior during resizing and orientation changes.

## 3.2 Drawing tools

Implement:

- Wall drawing.
- Room drawing.
- Rectangle drawing.
- Polygon drawing.
- Line drawing.
- Architectural opening placement.
- Furniture placement.
- Fixture placement.
- Electrical symbol placement.
- Plumbing symbol placement.
- Annotation placement.
- Custom dimension placement.

Drawing tools must operate directly within the primary floor plan.

Eliminate the need to rely on a separate simplified inset drawing for normal editing.

## 3.3 Editing tools

Support:

- Select.
- Multi-select.
- Move.
- Rotate.
- Resize.
- Duplicate.
- Delete.
- Group.
- Ungroup.
- Split.
- Join.
- Align.
- Distribute.
- Drag endpoints.
- Drag vertices.
- Extend walls.
- Modify openings.
- Adjust dimensions numerically.
- Undo.
- Redo.

Changes must update the shared architectural data model and synchronize immediately with the 3D view.

## 3.4 Snapping

Implement configurable snapping to:

- Grid.
- Endpoints.
- Midpoints.
- Intersections.
- Existing walls.
- Wall centers.
- Room boundaries.
- Common angles.
- Parallel alignments.
- Perpendicular alignments.

Provide visual snapping indicators.

## 3.5 Measurements

Support:

- Overall plan dimensions.
- Individual wall lengths.
- Individual room lengths and widths where geometrically appropriate.
- Wall thickness.
- Door width.
- Window width.
- Opening width.
- Opening height.
- Room area.
- Perimeter.
- Floor area.
- Ceiling area.
- Distance between objects.
- Custom two-point measurements.
- Furniture clearance.
- Cabinet dimensions.

Add professional architectural dimension lines with:

- Extension lines.
- Tick marks.
- Arrowheads where appropriate.
- Legible labels.
- Collision avoidance.
- Dynamic zoom scaling.

Support imperial and metric units.

Internally use a consistent canonical unit system.

Allow configurable display precision and feet/inches formatting.

Provide individual toggles for:

- Wall dimensions.
- Room dimensions.
- Opening dimensions.
- Object dimensions.
- Overall dimensions.
- Area labels.
- Custom dimensions.
- All measurements.

Persist these preferences.

## 3.6 Architectural symbols

Implement appropriate 2D representations of:

- Walls.
- Half-walls.
- Doors.
- Door swings.
- Sliding doors.
- Windows.
- Cabinets.
- Countertops.
- Appliances.
- Furniture.
- Stairs.
- Sinks.
- Toilets.
- Bathtubs.
- Lighting.
- Outlets.
- Switches.
- HVAC vents.

Use standard, original architectural visual conventions.

## 3.7 Layers

Create configurable plan layers for:

- Original scan reference.
- Reconstructed architecture.
- Walls.
- Doors.
- Windows.
- Furniture.
- Cabinets.
- Appliances.
- Fixtures.
- Measurements.
- Room labels.
- Floor finishes.
- Ceiling finishes.
- Electrical.
- Plumbing.
- HVAC.
- Structural.
- Issues.
- Renovation changes.
- Annotations.

Support layer visibility, locking, opacity, and selection filtering.

## 3.8 Floor plan output

Implement:

- High-resolution PNG export.
- SVG export of the actual main floor plan.
- Printable PDF export.
- Print-friendly monochrome mode.
- Architectural scale indicators.
- Configurable paper size.
- Legends.
- Document titles.
- Revision information.
- Measurement inclusion options.

Ensure exports accurately represent the selected model, design version, visible layers, and measurement settings.

---

# PHASE 4 — Advanced 3D workspace

## 4.1 Rendering modes

Implement:

- Orbit view.
- Perspective view.
- Orthographic view.
- Top view.
- Front view.
- Rear view.
- Left elevation.
- Right elevation.
- Isometric view.
- Dollhouse view.
- First-person walkthrough.
- Room-isolation view.
- Architectural section view.

## 4.2 Object manipulation

Implement:

- Translation handles.
- Rotation handles.
- Scaling handles.
- Axis constraints.
- Numeric transformation values.
- Object duplication.
- Multi-selection.
- Group manipulation.
- Object alignment.
- Object snapping.
- Placement previews.
- Optional collision warnings.

## 4.3 Architectural visualization

Implement:

- Cutaway walls.
- Adjustable section planes.
- Ceiling visibility.
- Floor visibility.
- Room isolation.
- Exploded views.
- Original scan overlays.
- Reconstructed geometry overlays.
- Adjustable scan opacity.
-Component highlighting.
- Component visibility management.

Synchronize visibility controls with relevant plan layers.

## 4.4 Rendering quality

Improve:

- Ambient lighting.
- Directional lighting.
- Shadows.
- Material roughness.
- Material reflectivity.
- Texture quality.
- Exposure.
- Color management.
- Anti-aliasing.
- Lighting consistency.

Add configurable rendering quality levels for mobile and desktop.

Support:

- Daytime lighting previews.
- Nighttime lighting previews.
- Adjustable interior lighting.
- Saved lighting presets.
- Saved camera positions.

Do not claim physically accurate lighting or color reproduction unless the relevant calculations and calibration justify it.

## 4.5 Performance

Implement appropriate optimizations:

- Geometry caching.
- Bounding volume caching.
- Spatial indexing.
- Efficient raycasting.
- On-demand rendering.
- Lazy asset loading.
- Material reuse.
- Resource disposal.
- Texture optimization.
- Adaptive pixel density.
- Reduced rendering quality on constrained devices.
- WebGL context recovery.

Prevent GPU memory leaks and unnecessary animation loops.

---

# PHASE 5 — Comprehensive materials and interior design

## 5.1 Preserve existing paint catalogs

Maintain compatibility with the existing imported:

- Sherwin-Williams catalog.
- Valspar catalog.

Preserve catalog information and source attribution.

Do not fabricate product names, color codes, colors, or technical specifications.

## 5.2 Advanced painting tools

Implement:

- Paint walls individually.
- Paint entire rooms.
- Paint selected wall faces.
- Paint multiple selected components.
- Accent wall overrides.
- Paint ceilings.
- Paint baseboards.
- Paint moulding.
- Paint doors.
- Paint cabinets.
- Paint trim.

Support:

- Flat.
- Matte.
- Eggshell.
- Satin.
- Semi-gloss.
- High-gloss.

Improve visual approximation of sheen.

## 5.3 Color planning

Implement:

- Saved color palettes.
- Favorites.
- Recent colors.
- Color search.
- Manufacturer filtering.
- Color comparison.
- Adjacent-room color comparison.
- Complementary color suggestions.
- Analogous color suggestions.
- Monochromatic color suggestions.
- Saved room color schemes.
- Original versus proposed color comparison.
- Lighting preview comparisons.

## 5.4 Materials library

Create an extensible material catalog for:

- Hardwood flooring.
- Engineered wood.
- Laminate.
- Vinyl.
- Carpet.
- Ceramic tile.
- Porcelain tile.
- Natural stone.
- Concrete.
- Brick.
- Countertops.
- Cabinet finishes.
- Backsplashes.
- Wallpaper.
- Wall paneling.
- Baseboards.
- Moulding.
- Metal.
- Glass.

Material records should support:

- Manufacturer.
- Product.
- Product code.
- Category.
- Description.
- Color.
- Texture.
- Dimensions.
- Coverage.
- Unit of sale.
- Package quantity.
- Editable price.
- Source URL.
- Finish.
- Technical specifications.
- Installation notes.

## 5.5 Texture and finish application

Implement:

- Texture mapping.
- Texture rotation.
- Texture scaling.
- Pattern alignment.
- Flooring direction.
- Tile pattern configuration.
- Grout color.
- Adjustable material repeat.
- Individual surface assignments.
- Bulk room material assignments.

Use legally available textures, user-provided assets, or clearly original procedural materials.

## 5.6 Product and furniture library

Create reusable configurable objects for:

- Kitchen cabinets.
- Base cabinets.
- Wall cabinets.
- Countertops.
- Islands.
- Refrigerators.
- Ranges.
- Microwaves.
- Dishwashers.
- Sinks.
- Tables.
- Chairs.
- Sofas.
- Storage units.
- Lighting fixtures.
- Toilets.
- Vanities.
- Bathtubs.
- Other appropriate household fixtures.

Allow:

- Custom dimensions.
- Material assignments.
- Manufacturer information.
- Model information.
- GLB imports.
- Procedural fallback geometry.
- Placement.
- Rotation.
- Duplication.
- Clearance information.
- Product replacement.

Ensure imported product models are private where applicable.

---

# PHASE 6 — Renovation design variants and version management

Create a robust non-destructive renovation design system.

## 6.1 Protected baseline

The original scan and original existing-condition information must remain protected.

Renovation proposals must be stored independently.

Support:

- Original captured condition.
- Corrected existing condition.
- Proposed renovation.
- Multiple alternative renovation proposals.
- Approved renovation.
- Completed renovation documentation.

## 6.2 Design management

Implement:

- Create design.
- Rename design.
- Duplicate design.
- Archive design.
- Restore design.
- Delete design with confirmation.
- Design descriptions.
- Design status.
- Design timestamps.
- Saved design milestones.
- Version history.
- Restore previous versions.

## 6.3 Change tracking

Architectural objects should support renovation change classifications:

- Existing.
- Retained.
- Removed.
- Modified.
- Relocated.
- Replaced.
- Newly added.

Track:

- Geometry changes.
- Position changes.
- Material changes.
- Product changes.
- Quantity changes.
- Cost changes.

## 6.4 Comparison tools

Implement:

- Side-by-side 2D plan comparisons.
- Side-by-side 3D comparisons.
- Synchronized comparison cameras.
- Before-and-after sliders.
- Color-coded architectural changes.
- Material change summaries.
- Quantity change summaries.
- Cost differences.
- Demolition and construction layer comparisons.

Allow designs to be compared without altering their saved states.

---

# PHASE 7 — Measurement intelligence and construction estimation

Develop a reliable quantity takeoff engine connected to the architectural data model.

Never present scan-derived estimates as physically verified measurements.

Each quantity should identify:

- Source geometry.
- Measurement units.
- Calculation method.
- Verification status.
- Assumptions.
- Included components.
- Excluded components.

## 7.1 Measurement system

Support:

- Linear distance.
- Horizontal distance.
- Vertical distance.
- Surface area.
- Polygon area.
- Perimeter.
- Volume.
- Wall thickness.
- Floor area.
- Ceiling area.
- Opening area.
- Material coverage.
- Object clearance.

Support saved named measurements.

Allow manual measurements to coexist with geometric estimates and maintain their individual provenance.

## 7.2 Paint estimation

Improve existing paint estimates to support:

- Net wall area.
- Opening deductions.
- Ceiling area.
- Trim.
- Doors.
- Cabinets.
- Multiple coats.
- Primer.
- Adjustable product coverage.
- Adjustable waste allowance.
- Package-size rounding.
- Grouping by paint color and finish.

## 7.3 Flooring estimation

Support:

- Area by room.
- Combined floor area.
- Product coverage.
- Packages required.
- Waste percentage.
- Flooring direction.
- Transition strips.
- Underlayment.
- Estimated material price.

## 7.4 Tile estimation

Support:

- Floor tile.
- Wall tile.
- Backsplash tile.
- Individual tile dimensions.
- Layout patterns.
- Estimated tile quantities.
- Packages required.
- Waste allowance.
- Grout quantity estimates using documented assumptions.

## 7.5 Additional takeoffs

Implement quantity estimation for:

- Drywall.
- Trim.
- Baseboards.
- Moulding.
- Cabinetry.
- Countertops.
- Doors.
- Windows.
- Hardware.
- Fixtures.
- Demolition materials.

Avoid presenting structural or safety-critical estimates as engineering specifications.

## 7.6 Cost estimation

Support:

- Material unit costs.
- Package costs.
- Quantities.
- Labor estimates.
- Delivery costs.
- User-configurable tax.
- Contingency.
- Manual adjustments.
- Room-level subtotals.
- Project-level totals.
- Design variant comparisons.
- DIY versus contractor comparisons.

Use explicitly entered prices or authorized data sources. Never fabricate current retailer prices.

## 7.7 Shopping lists

Generate consolidated lists containing:

- Material.
- Product.
- Manufacturer.
- Product code.
- Required quantity.
- Purchase quantity.
- Unit price.
- Estimated total.
- Associated room.
- Associated project.
- Purchase status.
- Source link.

Support export to CSV and printable documents.

---

# PHASE 8 — Spatial building systems management

Extend the existing building systems inventory into model-connected systems management.

## 8.1 Electrical

Support records and symbols for:

- Outlets.
- Switches.
- Lighting.
- Breaker panels.
- Circuits.
- Electrical equipment.

Provide:

- Component placement on the floor plan.
- Property asset relationships.
- Circuit association.
- Breaker panel directory.
- Documented connection visualization.
- Proposed electrical layouts.
- Inspection information.
- Issue associations.

## 8.2 Plumbing

Support:

- Sinks.
- Toilets.
- Bathtubs.
- Showers.
- Faucets.
- Plumbing fixtures.
- Supply route annotation.
- Drain route annotation.
- Shutoff locations.
- Documented connections.
- Proposed plumbing layouts.

## 8.3 HVAC

Support:

- Supply vents.
- Return vents.
- Thermostats.
- Equipment.
- Documented duct routes.
- Proposed duct routes.
- Maintenance records.
- Inspection information.

## 8.4 Structural records

Support documenting:

- Structural walls.
- Beams.
- Columns.
- Joists.
- Foundation components.
- Structural observations.

Default unknown structural properties to unknown.

## 8.5 Verification requirements

Every building systems component or connection must distinguish:

- Observed.
- Inferred.
- Proposed.
- Unverified.
- Professionally verified.

Never automatically infer that concealed infrastructure or structural conditions are confirmed.

Do not present building system visualizations as approved construction plans.

---

# PHASE 9 — Property inspection and issue management

Improve the existing issue and survey functionality.

## 9.1 Component inspection

Every inspectable component should support:

- Condition.
- Material.
- Finish.
- Dimensions.
- Manufacturer.
- Product model.
- Installation information.
- Notes.
- Photographs.
- Documents.
- Verification status.
- Associated issues.
- Associated renovation tasks.
- Inspection history.

## 9.2 Issue management

Implement:

- Spatial issue markers.
- Issue categories.
- Issue severity.
- Issue priority.
- Issue status.
- Associated components.
- Associated rooms.
- Discovery date.
- Inspection information.
- Attachment support.
- Repair proposal.
- Assigned renovation project.
- Resolution date.
- Repair history.

Issue categories should include:

- Electrical.
- Plumbing.
- Structural.
- Moisture.
- Surface damage.
- Cosmetic.
- Mechanical.
- Maintenance.
- Other.

## 9.3 Inspection dashboards

Provide:

- Room inspection completeness.
- Component inspection completeness.
- Unverified measurements.
- Missing component information.
- Outstanding issues.
- Inspection history.
- Prioritized repair lists.

Clearly distinguish documentation completeness from the physical condition or safety of the property.

---

# PHASE 10 — Renovation project management

Create a fully integrated project planning workspace.

## 10.1 Project records

Projects should support:

- Name.
- Description.
- Associated rooms.
- Associated components.
- Associated design variant.
- Priority.
- Status.
- Estimated start.
- Estimated completion.
- Budget.
- Actual expenditure.
- Progress.
- Notes.

## 10.2 Task management

Implement:

- Tasks.
- Subtasks.
- Checklists.
- Dependencies.
- Milestones.
- Priorities.
- Statuses.
- Assigned responsibilities.
- Due dates.
- Estimated duration.
- Actual duration.
- Attached documents.
- Component associations.

## 10.3 Project visualization

Implement:

- List view.
- Kanban view.
- Calendar view.
- Timeline view.
- Dependency visualization.
- Progress charts.
- Room-based project grouping.

## 10.4 Resources

Manage:

- Required materials.
- Required tools.
- Purchased materials.
- Equipment.
- Contractor quotes.
- Contractor contact records.
- Product manuals.
- Instructions.
- Reference documents.
- Receipts.
- Warranties.

## 10.5 Budget management

Support:

- Estimated project budget.
- Approved budget.
- Actual costs.
- Individual expenses.
- Material expenses.
- Labor expenses.
- Delivery expenses.
- Contingency usage.
- Remaining budget.
- Over-budget indicators.
- Financial summaries.

This functionality is for organizing renovation costs, not accessing or modifying personal bank accounts.

## 10.6 Maintenance

Implement:

- Maintenance schedules.
- Repeating maintenance tasks.
- Equipment service records.
- Warranty expiration dates.
- Replacement reminders.
- Maintenance history.

---

# PHASE 11 — Unified property dashboard

Redesign the dashboard to provide useful property-wide information.

## Dashboard sections

Include:

- Property overview.
- Active digital twin.
- Recent model changes.
- Room registry.
- Architectural component inventory.
- Documentation completeness.
- Outstanding issues.
- Building systems.
- Active renovation projects.
- Design proposals.
- Materials library.
- Renovation budgets.
- Upcoming tasks.
- Maintenance requirements.

## Dedicated room pages

Each room should have a dedicated workspace displaying:

- Room name.
- Level.
- Floor plan preview.
- 3D preview.
- Dimensions.
- Floor area.
- Ceiling height.
- Walls.
- Openings.
- Fixtures.
- Furniture.
- Materials.
- Paint assignments.
- Building systems.
- Condition.
- Issues.
- Existing designs.
- Proposed designs.
- Project tasks.
- Material estimates.
- Estimated renovation cost.
- Documents.

All information must derive from the shared application data model.

## Search and navigation

Implement global searching across:

- Rooms.
- Components.
- Projects.
- Materials.
- Products.
- Paint colors.
- Systems.
- Issues.
- Documents.
- Saved measurements.

Search results should navigate directly to the relevant content and, where appropriate, highlight the associated object in the model.

---

# PHASE 12 — AI-assisted renovation functionality

Implement intelligent assistance after the core architectural engine and data model are reliable.

Prefer deterministic geometry and calculation algorithms for tasks that do not require AI.

If AI integration requires a paid API or unavailable credentials, create the necessary interfaces and continue implementing all independent functionality.

Do not embed secret API keys in client-side code.

## AI-assisted features

Develop support for:

- Suggested component classification.
- Suggested wall reconstruction.
- Suggested room boundaries.
- Suggested material assignments.
- Design inconsistency detection.
- Natural-language property search.
- Interior design suggestions.
- Color palette recommendations.
- Proposed layout alternatives.
- Renovation task suggestions.
- Material requirement summaries.
- Room reports.
- Project reports.
- Documentation summaries.

## Natural-language design workflow

Eventually support requests such as:

- Change the kitchen wall color.
- Create a second design proposal.
- Replace selected flooring.
- Compare two room color schemes.
- Estimate the materials for this room.
- Create a renovation project from this proposed design.

AI-generated design changes must be previewable and reversible.

Never automatically overwrite the protected existing-condition model.

Do not fabricate measurements, structural information, product data, or concealed building systems.

---

# PHASE 13 — Import, export, and interoperability

Implement comprehensive project portability.

## Import capabilities

Support:

- Existing GLB scans.
- GLB product assets.
- Existing architectural JSON.
- Existing survey records.
- Existing paint catalogs.
- Material catalog JSON.
- CSV component records.
- Full project backups.

Validate all imported data before applying it.

Provide a preview of significant imports.

Do not silently overwrite existing records.

## Export capabilities

Support:

- Original scan.
- Corrected architecture GLB.
- Proposed renovation GLB.
- Detailed floor plan SVG.
- Detailed floor plan PNG.
- Printable architectural PDF.
- Room schedules.
- Door schedules.
- Window schedules.
- Component inventories.
- Material schedules.
- Shopping lists.
- Cost estimates.
- Issue registers.
- Project summaries.
- Full project backups.

Evaluate DXF and IFC interoperability after the underlying architecture is stable.

Do not claim that an export format is supported until it produces valid, usable output.

---

# PHASE 14 — Security, optimization, and production reliability

## Security

Preserve the private nature of my home's data.

Requirements:

- Existing authentication must remain functional.
- Authorization must remain restricted to approved users.
- Scans must remain privately stored.
- No private scans or private property data may enter the public Git repository.
- No private property data may become publicly accessible through GitHub Pages.
- Validate storage access policies.
- Verify authorized read and write operations.
- Prevent unauthorized cross-user access.
- Keep secrets out of source control.
- Sanitize imported and user-generated content.
- Validate file types and file sizes.
- Prevent unsafe rendering of imported assets.
- Review session expiration handling.
- Review backup privacy.

Audit whether the existing Supabase policies support all required authorized update operations.

Do not weaken security policies simply to make a feature work.

## Performance

Optimize:

- Model downloads.
- Model parsing.
- Repeated file hashing.
- Database requests.
- Storage requests.
- Geometry calculations.
- Rendering loops.
- Search indexing.
- Texture loading.
- Browser memory usage.
- Mobile battery consumption.

Use Web Workers for expensive independent geometry operations when beneficial.

## Browser compatibility

Prioritize:

- Desktop Firefox.
- LibreWolf.
- Desktop Chrome.
- Microsoft Edge.
- iPhone Safari.
- Mobile Chromium-based browsers.

A WebGL-disabled browser must still support the non-3D portions of the application.

## Accessibility

Provide:

- Keyboard navigation.
- Visible focus indicators.
- Accessible control labels.
- Appropriate color contrast.
- Screen-reader-compatible interface controls.
- Reduced motion.
- Reduced transparency.
- Responsive font sizing.
- Touch-friendly controls.

---

# 6. Testing requirements

Testing is mandatory throughout development.

## Automated testing

Establish appropriate automated test infrastructure and progressively cover:

- Geometry calculations.
- Polygon areas.
- Perimeters.
- Wall lengths.
- Opening validation.
- Unit conversion.
- Measurement formatting.
- Quantity estimation.
- Cost calculations.
- Material assignment.
- Object relationships.
- Design variant isolation.
- Undo and redo.
- Data serialization.
- Data migrations.
- Storage adapters.
- Floor plan interaction.
- Project management logic.

Use deterministic synthetic fixtures where the actual private test scan cannot be accessed.

## Integration testing

Test complete workflows, including:

1. Load an existing model.
2. Display its floor plan.
3. Pan and zoom.
4. Select a component.
5. Create an architectural wall.
6. Add an opening.
7. Create a half-wall.
8. Modify geometry in 2D.
9. Verify the change in 3D.
10. Assign a room.
11. Apply materials.
12. Save changes.
13. Reload the application.
14. Verify persistence.
15. Create a renovation design.
16. Modify the design without changing the baseline.
17. Calculate material quantities.
18. Generate a cost estimate.
19. Create a renovation project.
20. Associate tasks and materials.
21. Export the resulting documentation.

## Regression testing

Explicitly protect against previously encountered issues:

- Blank or broken model viewer.
- WebGL initialization failures.
- Mobile bottom bars obstructing the model.
- Inaccessible touch controls.
- Incorrect floor plan navigation.
- Floor plans displaying the 3D canvas underneath.
- Missing measurement labels.
- Duplicate architectural and scan geometry.
- Incorrect half-wall behavior.
- Unsaved modifications.
- Loss of records when switching views.
- Loss of records after reloading.
- Compilation failures.
- Failed production deployment.

Do not claim physical-device testing when only browser emulation has been performed.

## Build requirements

After each meaningful development milestone:

- Run relevant unit tests.
- Run integration tests.
- Run TypeScript checks.
- Run the production build.
- Inspect new warnings.
- Resolve regressions.
- Verify the implemented functionality.

A successful build is necessary but does not by itself establish that a feature works correctly.

---

# 7. Git and deployment workflow

Preserve the existing Git history.

Use coherent, incremental commits with descriptive messages.

Do not bundle unrelated changes into excessively large commits.

Keep the application functional between development milestones.

Use development branches when appropriate and follow the repository's existing branch protection and deployment rules.

Do not deploy untested functionality.

When repository permissions and existing configuration allow:

1. Complete an implementation milestone.
2. Run all relevant checks.
3. Resolve failures.
4. Commit the changes.
5. Push the appropriate branch.
6. Review CI results.
7. Merge through the permitted workflow.
8. Verify GitHub Pages deployment.
9. Record the resulting status.
10. Continue development.

If CI or deployment fails, inspect the logs, fix the problem, and retry.

Do not stop merely because a deployment has been triggered.

If pushing, merging, production deployment, or infrastructure changes require unavailable authorization, document the limitation and continue independent local development.

Never bypass repository protection rules.

---

# 8. Definition of done

A feature is only considered complete when:

- Its intended functionality is implemented.
- Its interface follows the application's design system.
- It is usable on supported desktop and mobile layouts.
- It integrates with the shared data model.
- Relevant data is persisted.
- Existing features remain compatible.
- Edge cases are handled.
- Errors have appropriate feedback.
- Relevant tests pass.
- TypeScript checks pass.
- The production build passes.
- Documentation is updated.
- Known limitations are recorded.

Do not mark untested or partially implemented features as complete.

---

# 9. Overall development priority

Follow this general implementation sequence:

1. Technical reliability and shared data architecture.
2. Independent 2D floor plan functionality.
3. Remaining Liquid Glass and mobile UI improvements.
4. Intelligent architectural reconstruction.
5. Professional 2D architectural editing.
6. Advanced 3D editing and visualization.
7. Materials and interior design.
8. Non-destructive renovation design variants.
9. Measurements and material estimation.
10. Spatial building systems.
11. Property inspection and issues.
12. Renovation project management.
13. Unified property dashboard.
14. Import and export.
15. AI-assisted workflows.
16. Final integration, optimization, and quality assurance.

Adjust the order when legitimate technical dependencies require it.

Prioritize implementing complete end-to-end workflows over accumulating isolated features.

Throughout every phase, preserve the original scan, protect private data, maintain existing functionality, and prevent regressions.

---

# 10. End-state acceptance scenario

The final application should enable the following workflow entirely from the website, using the current test scan:

1. Sign in securely.
2. Open the existing private model.
3. Inspect the original scan.
4. Generate or refine an architectural reconstruction.
5. Switch between a genuine 2D floor plan and interactive 3D view.
6. Edit walls, rooms, openings, and half-walls.
7. Inspect and measure components.
8. Assign materials and finishes.
9. Create multiple renovation proposals.
10. Modify geometry, furniture, cabinets, appliances, flooring, and paint in each proposal.
11. Compare proposals with the original existing condition.
12. Review material quantities and renovation cost estimates.
13. Document relevant building systems and property issues.
14. Convert a chosen design into a renovation project.
15. Generate tasks, schedules, budgets, and shopping lists.
16. Export useful architectural and project documentation.
17. Save all changes privately.
18. Reload the project on another authorized device.
19. Resume work without losing any information.

The purpose of the application is renovation planning and property documentation. It is not a substitute for professional structural, electrical, plumbing, or other construction approval.

---

# 11. Immediate execution instructions

Begin now.

First:

- Inspect the actual repository.
- Review any existing project guidance.
- Verify the current application state.
- Establish or update the persistent roadmap and development progress tracker.
- Identify the highest-priority unfinished implementation.

Then implement it.

After completion:

- Test it.
- Fix all discovered defects.
- Update the documentation.
- Commit the work.
- Advance automatically to the next unfinished task.

Repeat this development cycle continuously.

Do not finish your assignment by simply returning a proposed implementation plan.

Do not wait for me to say "continue" after each completed feature.

If you encounter a blocker, work on other available tasks.

Only conclude when all actionable work is complete, further progress genuinely requires my involvement, or the execution environment enforces a session limit.

If the session ends before completion, record the exact files, commits, tests, remaining problems, and next implementation task so that the following Codex session can resume immediately.