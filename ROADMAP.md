# Development roadmap

The complete acceptance specification is in [SPECIFICATION.md](SPECIFICATION.md). Statuses describe verified implementation against that specification, not merely the presence of prototype controls. Existing partial implementations are inventoried in ARCHITECTURE.md.

Allowed statuses: Not started; In progress; Implemented; Tested; Blocked; Requires user validation. Unassessed requirements remain Not started until verified.

## Active milestones

- Tested: automated synthetic viewer tests; deterministic dependency lockfile; production build.
- Tested: WebGL initialization failure leaves scan floor plan and selection usable; retry and context-loss feedback; pause hidden rendering (mocked renderer integration tests).
- Requires user validation: actual private scan and physical iPhone/Firefox WebGL-disabled validation.
- Tested: shared architectural geometry module; wall/opening and room/spatial validation; synthetic half-wall acceptance.
- In progress: remaining shared data model and persistence reliability.
- Blocked: production Supabase policy inspection and cross-user live tests require authenticated project access.

- Tested: primary SVG wall drawing, snap controls, private writes, failed-write retry, session architecture undo/redo and standalone SVG export (synthetic integration).
- Tested: real Chrome desktop and emulated mobile portrait/landscape drawing, pan/zoom controls and architectural undo/redo with WebGL disabled.
- Requires user validation: physical devices/Safari, GPU 2D/3D synchronization, private scan, live Storage UPDATE migration.

## Complete phased requirements

# PHASE 0 — Repository audit and technical foundation

## 0.1 Existing functionality audit

Inspect the implementation of:

- **Not started** — Authentication.
- **Not started** — Authorization.
- **Not started** — Supabase storage.
- **Not started** — Model uploads and downloads.
- **Not started** — GLB parsing.
- **Not started** — Three.js rendering.
- **Not started** — Interactive floor plans.
- **Not started** — Architectural wall modeling.
- **Not started** — Room boundaries.
- **Not started** — Wall openings.
- **Not started** — Component surveys.
- **Not started** — Object selection.
- **Not started** — Geometry corrections.
- **Not started** — Materials.
- **Not started** — Paint catalogs.
- **Not started** — Product assets.
- **Not started** — Building systems.
- **Not started** — Issue management.
- **Not started** — Property dashboard.
- **Not started** — Export tools.
- **Not started** — Mobile responsiveness.
- **Not started** — GitHub Actions deployments.

Identify architectural inconsistencies and technical debt.

## 0.2 Regression protection

Before substantial changes:

- **Not started** — Establish a reproducible development environment.
- **Not started** — Run the existing production build.
- **Not started** — Identify existing compilation errors.
- **Not started** — Establish automated tests.
- **Not started** — Create representative synthetic architectural test fixtures.
- **Not started** — Preserve existing data formats and compatibility.

## 0.3 Architecture restructuring

Refactor oversized components into an organized architecture where appropriate.

Separate concerns into modules such as:

- **Not started** — Geometry engine.
- **Not started** — Shared scene model.
- **Not started** — Architectural objects.
- **Not started** — 2D renderer.
- **Not started** — 3D renderer.
- **Not started** — Interaction controls.
- **Not started** — Project state.
- **Not started** — Persistence.
- **Not started** — Materials.
- **Not started** — Measurements.
- **Not started** — Inspection.
- **Not started** — Estimates.
- **Not started** — Renovation projects.
- **Not started** — Building systems.
- **Not started** — UI components.
- **Not started** — Validation.
- **Not started** — Import and export.

Avoid unnecessary rewrites. Refactor incrementally while preserving working functionality.

## 0.4 Unified data model

Develop an interconnected architectural data model capable of representing:

- **Not started** — Properties.
- **Not started** — Buildings.
- **Not started** — Levels.
- **Not started** — Rooms.
- **Not started** — Walls.
- **Not started** — Wall surfaces.
- **Not started** — Floors.
- **Not started** — Ceilings.
- **Not started** — Doors.
- **Not started** — Windows.
- **Not started** — Openings.
- **Not started** — Half-walls.
- **Not started** — Cabinets.
- **Not started** — Furniture.
- **Not started** — Appliances.
- **Not started** — Fixtures.
- **Not started** — Materials.
- **Not started** — Building systems.
- **Not started** — Measurements.
- **Not started** — Issues.
- **Not started** — Documents.
- **Not started** — Renovation projects.
- **Not started** — Design variants.
- **Not started** — Tasks.
- **Not started** — Estimates.

Every architectural object should receive a durable unique identifier.

Use explicit relationships between records rather than relying on inconsistent names or transient mesh traversal order.

Preserve migration compatibility with existing scan identifiers and survey records.

Object records should support:

- **Not started** — Unique ID.
- **Not started** — Name.
- **Not started** — Category.
- **Not started** — Geometry.
- **Not started** — Position.
- **Not started** — Orientation.
- **Not started** — Dimensions.
- **Not started** — Material assignments.
- **Not started** — Room relationships.
- **Not started** — Level relationships.
- **Not started** — Source.
- **Not started** — Verification status.
- **Not started** — Confidence.
- **Not started** — Creation date.
- **Not started** — Modification date.
- **Not started** — Version.
- **Not started** — Associated documents.
- **Not started** — Associated issues.
- **Not started** — Associated renovation changes.

The data model must become the single source of truth for both the 2D and 3D workspaces.

## 0.5 WebGL independence

Fix the current architectural limitation where scan-derived floor plans depend on successful WebGL initialization.

Requirements:

- **Not started** — GLB parsing and geometric analysis must not require an initialized WebGL renderer.
- **Not started** — The 2D floor plan must remain functional when WebGL is disabled.
- **Not started** — Architectural records, measurements, room information, estimates, and project tools must remain accessible without WebGL.
- **Not started** — Show an informative fallback when 3D rendering is unavailable.
- **Not started** — Allow users to attempt recovery without reloading the entire application.
- **Not started** — Do not continuously render a hidden 3D canvas.
- **Not started** — Handle WebGL context loss gracefully.

## 0.6 Storage and data integrity

Improve persistence with:

- **Not started** — Automatic saving.
- **Not started** — Explicit save indicators.
- **Not started** — Dirty-state tracking.
- **Not started** — Undo and redo.
- **Not started** — Version history.
- **Not started** — Conflict detection.
- **Not started** — Recovery after interrupted saves.
- **Not started** — Validated data loading.
- **Not started** — Clear handling of malformed records.
- **Not started** — Schema versioning.
- **Not started** — Backward-compatible migrations.
- **Not started** — Private backup and restoration.

Evaluate whether structured Supabase database tables would improve the current JSON-based system.

If introducing database migrations:

- **Not started** — Preserve all existing private records.
- **Not started** — Provide documented migrations.
- **Not started** — Test against non-production data first.
- **Not started** — Do not drop or overwrite existing user data.
- **Not started** — Do not execute destructive production migrations without explicit approval.
- **Not started** — Do not expose service-role credentials to browser code.

---

# PHASE 1 — Complete Liquid Glass UI/UX overhaul

## Design direction

Create an original, polished interface inspired by contemporary Liquid Glass design principles.

The application should feel like a premium native architectural design application.

Preserve its existing dark blue visual identity.

Use:

- **Not started** — Translucent surfaces.
- **Not started** — Frosted glass effects.
- **Not started** — Background blur.
- **Not started** — Subtle refraction-inspired highlights.
- **Not started** — Layered glass panels.
- **Not started** — Rounded corners.
- **Not started** — Soft shadows.
- **Not started** — Thin translucent borders.
- **Not started** — Spatial depth.
- **Not started** — Smooth, purposeful transitions.
- **Not started** — Minimal visual clutter.

Do not make transparency so excessive that information becomes difficult to read.

Avoid creating an exact copy of an existing proprietary application's interface.

## Required improvements

Implement:

- **Not started** — Shared design tokens.
- **Not started** — Reusable glass UI components.
- **Not started** — Consistent typography.
- **Not started** — Consistent iconography.
- **Not started** — Consistent spacing.
- **Not started** — Consistent buttons.
- **Not started** — Floating toolbars.
- **Not started** — Collapsible sidebars.
- **Not started** — Adjustable inspector panels.
- **Not started** — Unified property inspector.
- **Not started** — Context-sensitive tools.
- **Not started** — Right-click context menus.
- **Not started** — Mobile long-press actions.
- **Not started** — Global search.
- **Not started** — Breadcrumb navigation.
- **Not started** — Collapsible tool sections.
- **Not started** — Fullscreen modeling mode.
- **Not started** — Distraction-free presentation mode.
- **Not started** — Toast notifications.
- **Not started** — Loading states.
- **Not started** — Error recovery interfaces.
- **Not started** — Saved and unsaved indicators.
- **Not started** — Keyboard shortcut reference.
- **Not started** — User interface preferences.
- **Not started** — Light mode.
- **Not started** — Dark mode.
- **Not started** — Reduced-transparency mode.
- **Not started** — Reduced-motion support.

## Mobile requirements

The mobile experience is a first-class product requirement.

Optimize specifically for:

- **Not started** — iPhone Safari.
- **Not started** — Touch interaction.
- **Not started** — Portrait orientation.
- **Not started** — Landscape orientation.
- **Not started** — Dynamic mobile browser viewport heights.
- **Not started** — Safe-area insets.
- **Not started** — Touch target sizes.

Floating menus, panels, and bottom toolbars must not block required modeling interactions.

Support:

- **Not started** — One-finger dragging.
- **Not started** — Two-finger gestures.
- **Not started** — Pinch zoom.
- **Not started** — Touch object selection.
- **Not started** — Long-press context menus.
- **Not started** — Collapsible tool panels.
- **Not started** — Mobile-friendly editing controls.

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

- **Not started** — Wall positions.
- **Not started** — Wall orientations.
- **Not started** — Wall lengths.
- **Not started** — Wall thicknesses.
- **Not started** — Wall endpoints.
- **Not started** — Floor boundaries.
- **Not started** — Ceiling boundaries.
- **Not started** — Doors.
- **Not started** — Windows.
- **Not started** — Openings.
- **Not started** — Room boundaries.
- **Not started** — Furniture footprints.
- **Not started** — Cabinet locations.

Improve geometric analysis beyond simple axis-aligned bounding boxes.

Where appropriate, use:

- **Not started** — Oriented bounding boxes.
- **Not started** — Mesh analysis.
- **Not started** — Planar surface detection.
- **Not started** — Principal component analysis.
- **Not started** — Polygon simplification.
- **Not started** — Geometric intersections.
- **Not started** — Cross-sectional slicing.
- **Not started** — Spatial indexing.

All inferred geometry must include appropriate confidence and verification information.

## Architectural wall system

Support:

- **Not started** — Straight walls.
- **Not started** — Angled walls.
- **Not started** — Connected walls.
- **Not started** — Shared walls.
- **Not started** — Interior walls.
- **Not started** — Exterior walls.
- **Not started** — Partial-height walls.
- **Not started** — Half-walls.
- **Not started** — Pass-throughs.
- **Not started** — Wall openings.
- **Not started** — Irregular walls.
- **Not started** — Curved walls where practical.

Every wall should support:

- **Not started** — Start and end coordinates.
- **Not started** — Height.
- **Not started** — Thickness.
- **Not started** — Level.
- **Not started** — Associated rooms.
- **Not started** — Independent front and rear surfaces.
- **Not started** — Material structure.
- **Not started** — Openings.
- **Not started** — Verification status.
- **Not started** — Source geometry references.

### Important existing use case

The current test scan includes a cabinet-area half-wall that should be integrated into the existing architectural wall instead of being treated as unrelated geometry.

Use this type of geometry as a regression and acceptance case.

Half-walls and openings must be editable, visually accurate, and consistent between the 2D and 3D views.

## Geometry cleanup

Implement:

- **Not started** — Duplicate detection.
- **Not started** — Overlap detection.
- **Not started** — Matching opposite wall surfaces.
- **Not started** — Connected wall intersections.
- **Not started** — Wall joining.
- **Not started** — Wall splitting.
- **Not started** — Endpoint snapping.
- **Not started** — Angle snapping.
- **Not started** — Grid snapping.
- **Not started** — Misalignment detection.
- **Not started** — Invalid opening detection.
- **Not started** — Geometry validation.
- **Not started** — Gap detection.
- **Not started** — Geometry correction suggestions.

Support automatically hiding linked original scan geometry when its reconstructed counterpart is displayed, while retaining a user-controlled original scan overlay.

## Room system

Replace hardcoded room lists with a dynamic property room registry.

Rooms should support:

- **Not started** — Name.
- **Not started** — Level.
- **Not started** — Boundary polygon.
- **Not started** — Floor area.
- **Not started** — Perimeter.
- **Not started** — Ceiling height.
- **Not started** — Volume.
- **Not started** — Wall relationships.
- **Not started** — Door relationships.
- **Not started** — Window relationships.
- **Not started** — Material assignments.
- **Not started** — Component inventory.
- **Not started** — Condition.
- **Not started** — Issues.
- **Not started** — Documents.
- **Not started** — Renovation projects.

Automatically suggest room boundaries where enclosed geometry permits.

Allow manual correction and creation.

Do not invent room boundaries where the scan is incomplete.

---

# PHASE 3 — Professional 2D floor plan CAD workspace

The floor plan must become a standalone, fully functional architectural editing environment.

It must not simply display the 3D model from above.

## 3.1 Navigation

Support:

- **Not started** — Mouse dragging.
- **Not started** — Mouse-wheel zoom.
- **Not started** — Trackpad navigation.
- **Not started** — Touch dragging.
- **Not started** — Pinch zoom.
- **Not started** — Keyboard navigation.
- **Not started** — WASD movement.
- **Not started** — Arrow key movement.
- **Not started** — Zoom shortcuts.
- **Not started** — Fit-to-view.
- **Not started** — Reset view.
- **Not started** — Fullscreen mode.
- **Not started** — Zoom centered on cursor or gesture midpoint.

Maintain reliable behavior during resizing and orientation changes.

## 3.2 Drawing tools

Implement:

- **Not started** — Wall drawing.
- **Not started** — Room drawing.
- **Not started** — Rectangle drawing.
- **Not started** — Polygon drawing.
- **Not started** — Line drawing.
- **Not started** — Architectural opening placement.
- **Not started** — Furniture placement.
- **Not started** — Fixture placement.
- **Not started** — Electrical symbol placement.
- **Not started** — Plumbing symbol placement.
- **Not started** — Annotation placement.
- **Not started** — Custom dimension placement.

Drawing tools must operate directly within the primary floor plan.

Eliminate the need to rely on a separate simplified inset drawing for normal editing.

## 3.3 Editing tools

Support:

- **Not started** — Select.
- **Not started** — Multi-select.
- **Not started** — Move.
- **Not started** — Rotate.
- **Not started** — Resize.
- **Not started** — Duplicate.
- **Not started** — Delete.
- **Not started** — Group.
- **Not started** — Ungroup.
- **Not started** — Split.
- **Not started** — Join.
- **Not started** — Align.
- **Not started** — Distribute.
- **Not started** — Drag endpoints.
- **Not started** — Drag vertices.
- **Not started** — Extend walls.
- **Not started** — Modify openings.
- **Not started** — Adjust dimensions numerically.
- **Not started** — Undo.
- **Not started** — Redo.

Changes must update the shared architectural data model and synchronize immediately with the 3D view.

## 3.4 Snapping

Implement configurable snapping to:

- **Not started** — Grid.
- **Not started** — Endpoints.
- **Not started** — Midpoints.
- **Not started** — Intersections.
- **Not started** — Existing walls.
- **Not started** — Wall centers.
- **Not started** — Room boundaries.
- **Not started** — Common angles.
- **Not started** — Parallel alignments.
- **Not started** — Perpendicular alignments.

Provide visual snapping indicators.

## 3.5 Measurements

Support:

- **Not started** — Overall plan dimensions.
- **Not started** — Individual wall lengths.
- **Not started** — Individual room lengths and widths where geometrically appropriate.
- **Not started** — Wall thickness.
- **Not started** — Door width.
- **Not started** — Window width.
- **Not started** — Opening width.
- **Not started** — Opening height.
- **Not started** — Room area.
- **Not started** — Perimeter.
- **Not started** — Floor area.
- **Not started** — Ceiling area.
- **Not started** — Distance between objects.
- **Not started** — Custom two-point measurements.
- **Not started** — Furniture clearance.
- **Not started** — Cabinet dimensions.

Add professional architectural dimension lines with:

- **Not started** — Extension lines.
- **Not started** — Tick marks.
- **Not started** — Arrowheads where appropriate.
- **Not started** — Legible labels.
- **Not started** — Collision avoidance.
- **Not started** — Dynamic zoom scaling.

Support imperial and metric units.

Internally use a consistent canonical unit system.

Allow configurable display precision and feet/inches formatting.

Provide individual toggles for:

- **Not started** — Wall dimensions.
- **Not started** — Room dimensions.
- **Not started** — Opening dimensions.
- **Not started** — Object dimensions.
- **Not started** — Overall dimensions.
- **Not started** — Area labels.
- **Not started** — Custom dimensions.
- **Not started** — All measurements.

Persist these preferences.

## 3.6 Architectural symbols

Implement appropriate 2D representations of:

- **Not started** — Walls.
- **Not started** — Half-walls.
- **Not started** — Doors.
- **Not started** — Door swings.
- **Not started** — Sliding doors.
- **Not started** — Windows.
- **Not started** — Cabinets.
- **Not started** — Countertops.
- **Not started** — Appliances.
- **Not started** — Furniture.
- **Not started** — Stairs.
- **Not started** — Sinks.
- **Not started** — Toilets.
- **Not started** — Bathtubs.
- **Not started** — Lighting.
- **Not started** — Outlets.
- **Not started** — Switches.
- **Not started** — HVAC vents.

Use standard, original architectural visual conventions.

## 3.7 Layers

Create configurable plan layers for:

- **Not started** — Original scan reference.
- **Not started** — Reconstructed architecture.
- **Not started** — Walls.
- **Not started** — Doors.
- **Not started** — Windows.
- **Not started** — Furniture.
- **Not started** — Cabinets.
- **Not started** — Appliances.
- **Not started** — Fixtures.
- **Not started** — Measurements.
- **Not started** — Room labels.
- **Not started** — Floor finishes.
- **Not started** — Ceiling finishes.
- **Not started** — Electrical.
- **Not started** — Plumbing.
- **Not started** — HVAC.
- **Not started** — Structural.
- **Not started** — Issues.
- **Not started** — Renovation changes.
- **Not started** — Annotations.

Support layer visibility, locking, opacity, and selection filtering.

## 3.8 Floor plan output

Implement:

- **Not started** — High-resolution PNG export.
- **Not started** — SVG export of the actual main floor plan.
- **Not started** — Printable PDF export.
- **Not started** — Print-friendly monochrome mode.
- **Not started** — Architectural scale indicators.
- **Not started** — Configurable paper size.
- **Not started** — Legends.
- **Not started** — Document titles.
- **Not started** — Revision information.
- **Not started** — Measurement inclusion options.

Ensure exports accurately represent the selected model, design version, visible layers, and measurement settings.

---

# PHASE 4 — Advanced 3D workspace

## 4.1 Rendering modes

Implement:

- **Not started** — Orbit view.
- **Not started** — Perspective view.
- **Not started** — Orthographic view.
- **Not started** — Top view.
- **Not started** — Front view.
- **Not started** — Rear view.
- **Not started** — Left elevation.
- **Not started** — Right elevation.
- **Not started** — Isometric view.
- **Not started** — Dollhouse view.
- **Not started** — First-person walkthrough.
- **Not started** — Room-isolation view.
- **Not started** — Architectural section view.

## 4.2 Object manipulation

Implement:

- **Not started** — Translation handles.
- **Not started** — Rotation handles.
- **Not started** — Scaling handles.
- **Not started** — Axis constraints.
- **Not started** — Numeric transformation values.
- **Not started** — Object duplication.
- **Not started** — Multi-selection.
- **Not started** — Group manipulation.
- **Not started** — Object alignment.
- **Not started** — Object snapping.
- **Not started** — Placement previews.
- **Not started** — Optional collision warnings.

## 4.3 Architectural visualization

Implement:

- **Not started** — Cutaway walls.
- **Not started** — Adjustable section planes.
- **Not started** — Ceiling visibility.
- **Not started** — Floor visibility.
- **Not started** — Room isolation.
- **Not started** — Exploded views.
- **Not started** — Original scan overlays.
- **Not started** — Reconstructed geometry overlays.
- **Not started** — Adjustable scan opacity.
-Component highlighting.
- **Not started** — Component visibility management.

Synchronize visibility controls with relevant plan layers.

## 4.4 Rendering quality

Improve:

- **Not started** — Ambient lighting.
- **Not started** — Directional lighting.
- **Not started** — Shadows.
- **Not started** — Material roughness.
- **Not started** — Material reflectivity.
- **Not started** — Texture quality.
- **Not started** — Exposure.
- **Not started** — Color management.
- **Not started** — Anti-aliasing.
- **Not started** — Lighting consistency.

Add configurable rendering quality levels for mobile and desktop.

Support:

- **Not started** — Daytime lighting previews.
- **Not started** — Nighttime lighting previews.
- **Not started** — Adjustable interior lighting.
- **Not started** — Saved lighting presets.
- **Not started** — Saved camera positions.

Do not claim physically accurate lighting or color reproduction unless the relevant calculations and calibration justify it.

## 4.5 Performance

Implement appropriate optimizations:

- **Not started** — Geometry caching.
- **Not started** — Bounding volume caching.
- **Not started** — Spatial indexing.
- **Not started** — Efficient raycasting.
- **Not started** — On-demand rendering.
- **Not started** — Lazy asset loading.
- **Not started** — Material reuse.
- **Not started** — Resource disposal.
- **Not started** — Texture optimization.
- **Not started** — Adaptive pixel density.
- **Not started** — Reduced rendering quality on constrained devices.
- **Not started** — WebGL context recovery.

Prevent GPU memory leaks and unnecessary animation loops.

---

# PHASE 5 — Comprehensive materials and interior design

## 5.1 Preserve existing paint catalogs

Maintain compatibility with the existing imported:

- **Not started** — Sherwin-Williams catalog.
- **Not started** — Valspar catalog.

Preserve catalog information and source attribution.

Do not fabricate product names, color codes, colors, or technical specifications.

## 5.2 Advanced painting tools

Implement:

- **Not started** — Paint walls individually.
- **Not started** — Paint entire rooms.
- **Not started** — Paint selected wall faces.
- **Not started** — Paint multiple selected components.
- **Not started** — Accent wall overrides.
- **Not started** — Paint ceilings.
- **Not started** — Paint baseboards.
- **Not started** — Paint moulding.
- **Not started** — Paint doors.
- **Not started** — Paint cabinets.
- **Not started** — Paint trim.

Support:

- **Not started** — Flat.
- **Not started** — Matte.
- **Not started** — Eggshell.
- **Not started** — Satin.
- **Not started** — Semi-gloss.
- **Not started** — High-gloss.

Improve visual approximation of sheen.

## 5.3 Color planning

Implement:

- **Not started** — Saved color palettes.
- **Not started** — Favorites.
- **Not started** — Recent colors.
- **Not started** — Color search.
- **Not started** — Manufacturer filtering.
- **Not started** — Color comparison.
- **Not started** — Adjacent-room color comparison.
- **Not started** — Complementary color suggestions.
- **Not started** — Analogous color suggestions.
- **Not started** — Monochromatic color suggestions.
- **Not started** — Saved room color schemes.
- **Not started** — Original versus proposed color comparison.
- **Not started** — Lighting preview comparisons.

## 5.4 Materials library

Create an extensible material catalog for:

- **Not started** — Hardwood flooring.
- **Not started** — Engineered wood.
- **Not started** — Laminate.
- **Not started** — Vinyl.
- **Not started** — Carpet.
- **Not started** — Ceramic tile.
- **Not started** — Porcelain tile.
- **Not started** — Natural stone.
- **Not started** — Concrete.
- **Not started** — Brick.
- **Not started** — Countertops.
- **Not started** — Cabinet finishes.
- **Not started** — Backsplashes.
- **Not started** — Wallpaper.
- **Not started** — Wall paneling.
- **Not started** — Baseboards.
- **Not started** — Moulding.
- **Not started** — Metal.
- **Not started** — Glass.

Material records should support:

- **Not started** — Manufacturer.
- **Not started** — Product.
- **Not started** — Product code.
- **Not started** — Category.
- **Not started** — Description.
- **Not started** — Color.
- **Not started** — Texture.
- **Not started** — Dimensions.
- **Not started** — Coverage.
- **Not started** — Unit of sale.
- **Not started** — Package quantity.
- **Not started** — Editable price.
- **Not started** — Source URL.
- **Not started** — Finish.
- **Not started** — Technical specifications.
- **Not started** — Installation notes.

## 5.5 Texture and finish application

Implement:

- **Not started** — Texture mapping.
- **Not started** — Texture rotation.
- **Not started** — Texture scaling.
- **Not started** — Pattern alignment.
- **Not started** — Flooring direction.
- **Not started** — Tile pattern configuration.
- **Not started** — Grout color.
- **Not started** — Adjustable material repeat.
- **Not started** — Individual surface assignments.
- **Not started** — Bulk room material assignments.

Use legally available textures, user-provided assets, or clearly original procedural materials.

## 5.6 Product and furniture library

Create reusable configurable objects for:

- **Not started** — Kitchen cabinets.
- **Not started** — Base cabinets.
- **Not started** — Wall cabinets.
- **Not started** — Countertops.
- **Not started** — Islands.
- **Not started** — Refrigerators.
- **Not started** — Ranges.
- **Not started** — Microwaves.
- **Not started** — Dishwashers.
- **Not started** — Sinks.
- **Not started** — Tables.
- **Not started** — Chairs.
- **Not started** — Sofas.
- **Not started** — Storage units.
- **Not started** — Lighting fixtures.
- **Not started** — Toilets.
- **Not started** — Vanities.
- **Not started** — Bathtubs.
- **Not started** — Other appropriate household fixtures.

Allow:

- **Not started** — Custom dimensions.
- **Not started** — Material assignments.
- **Not started** — Manufacturer information.
- **Not started** — Model information.
- **Not started** — GLB imports.
- **Not started** — Procedural fallback geometry.
- **Not started** — Placement.
- **Not started** — Rotation.
- **Not started** — Duplication.
- **Not started** — Clearance information.
- **Not started** — Product replacement.

Ensure imported product models are private where applicable.

---

# PHASE 6 — Renovation design variants and version management

Create a robust non-destructive renovation design system.

## 6.1 Protected baseline

The original scan and original existing-condition information must remain protected.

Renovation proposals must be stored independently.

Support:

- **Not started** — Original captured condition.
- **Not started** — Corrected existing condition.
- **Not started** — Proposed renovation.
- **Not started** — Multiple alternative renovation proposals.
- **Not started** — Approved renovation.
- **Not started** — Completed renovation documentation.

## 6.2 Design management

Implement:

- **Not started** — Create design.
- **Not started** — Rename design.
- **Not started** — Duplicate design.
- **Not started** — Archive design.
- **Not started** — Restore design.
- **Not started** — Delete design with confirmation.
- **Not started** — Design descriptions.
- **Not started** — Design status.
- **Not started** — Design timestamps.
- **Not started** — Saved design milestones.
- **Not started** — Version history.
- **Not started** — Restore previous versions.

## 6.3 Change tracking

Architectural objects should support renovation change classifications:

- **Not started** — Existing.
- **Not started** — Retained.
- **Not started** — Removed.
- **Not started** — Modified.
- **Not started** — Relocated.
- **Not started** — Replaced.
- **Not started** — Newly added.

Track:

- **Not started** — Geometry changes.
- **Not started** — Position changes.
- **Not started** — Material changes.
- **Not started** — Product changes.
- **Not started** — Quantity changes.
- **Not started** — Cost changes.

## 6.4 Comparison tools

Implement:

- **Not started** — Side-by-side 2D plan comparisons.
- **Not started** — Side-by-side 3D comparisons.
- **Not started** — Synchronized comparison cameras.
- **Not started** — Before-and-after sliders.
- **Not started** — Color-coded architectural changes.
- **Not started** — Material change summaries.
- **Not started** — Quantity change summaries.
- **Not started** — Cost differences.
- **Not started** — Demolition and construction layer comparisons.

Allow designs to be compared without altering their saved states.

---

# PHASE 7 — Measurement intelligence and construction estimation

Develop a reliable quantity takeoff engine connected to the architectural data model.

Never present scan-derived estimates as physically verified measurements.

Each quantity should identify:

- **Not started** — Source geometry.
- **Not started** — Measurement units.
- **Not started** — Calculation method.
- **Not started** — Verification status.
- **Not started** — Assumptions.
- **Not started** — Included components.
- **Not started** — Excluded components.

## 7.1 Measurement system

Support:

- **Not started** — Linear distance.
- **Not started** — Horizontal distance.
- **Not started** — Vertical distance.
- **Not started** — Surface area.
- **Not started** — Polygon area.
- **Not started** — Perimeter.
- **Not started** — Volume.
- **Not started** — Wall thickness.
- **Not started** — Floor area.
- **Not started** — Ceiling area.
- **Not started** — Opening area.
- **Not started** — Material coverage.
- **Not started** — Object clearance.

Support saved named measurements.

Allow manual measurements to coexist with geometric estimates and maintain their individual provenance.

## 7.2 Paint estimation

Improve existing paint estimates to support:

- **Not started** — Net wall area.
- **Not started** — Opening deductions.
- **Not started** — Ceiling area.
- **Not started** — Trim.
- **Not started** — Doors.
- **Not started** — Cabinets.
- **Not started** — Multiple coats.
- **Not started** — Primer.
- **Not started** — Adjustable product coverage.
- **Not started** — Adjustable waste allowance.
- **Not started** — Package-size rounding.
- **Not started** — Grouping by paint color and finish.

## 7.3 Flooring estimation

Support:

- **Not started** — Area by room.
- **Not started** — Combined floor area.
- **Not started** — Product coverage.
- **Not started** — Packages required.
- **Not started** — Waste percentage.
- **Not started** — Flooring direction.
- **Not started** — Transition strips.
- **Not started** — Underlayment.
- **Not started** — Estimated material price.

## 7.4 Tile estimation

Support:

- **Not started** — Floor tile.
- **Not started** — Wall tile.
- **Not started** — Backsplash tile.
- **Not started** — Individual tile dimensions.
- **Not started** — Layout patterns.
- **Not started** — Estimated tile quantities.
- **Not started** — Packages required.
- **Not started** — Waste allowance.
- **Not started** — Grout quantity estimates using documented assumptions.

## 7.5 Additional takeoffs

Implement quantity estimation for:

- **Not started** — Drywall.
- **Not started** — Trim.
- **Not started** — Baseboards.
- **Not started** — Moulding.
- **Not started** — Cabinetry.
- **Not started** — Countertops.
- **Not started** — Doors.
- **Not started** — Windows.
- **Not started** — Hardware.
- **Not started** — Fixtures.
- **Not started** — Demolition materials.

Avoid presenting structural or safety-critical estimates as engineering specifications.

## 7.6 Cost estimation

Support:

- **Not started** — Material unit costs.
- **Not started** — Package costs.
- **Not started** — Quantities.
- **Not started** — Labor estimates.
- **Not started** — Delivery costs.
- **Not started** — User-configurable tax.
- **Not started** — Contingency.
- **Not started** — Manual adjustments.
- **Not started** — Room-level subtotals.
- **Not started** — Project-level totals.
- **Not started** — Design variant comparisons.
- **Not started** — DIY versus contractor comparisons.

Use explicitly entered prices or authorized data sources. Never fabricate current retailer prices.

## 7.7 Shopping lists

Generate consolidated lists containing:

- **Not started** — Material.
- **Not started** — Product.
- **Not started** — Manufacturer.
- **Not started** — Product code.
- **Not started** — Required quantity.
- **Not started** — Purchase quantity.
- **Not started** — Unit price.
- **Not started** — Estimated total.
- **Not started** — Associated room.
- **Not started** — Associated project.
- **Not started** — Purchase status.
- **Not started** — Source link.

Support export to CSV and printable documents.

---

# PHASE 8 — Spatial building systems management

Extend the existing building systems inventory into model-connected systems management.

## 8.1 Electrical

Support records and symbols for:

- **Not started** — Outlets.
- **Not started** — Switches.
- **Not started** — Lighting.
- **Not started** — Breaker panels.
- **Not started** — Circuits.
- **Not started** — Electrical equipment.

Provide:

- **Not started** — Component placement on the floor plan.
- **Not started** — Property asset relationships.
- **Not started** — Circuit association.
- **Not started** — Breaker panel directory.
- **Not started** — Documented connection visualization.
- **Not started** — Proposed electrical layouts.
- **Not started** — Inspection information.
- **Not started** — Issue associations.

## 8.2 Plumbing

Support:

- **Not started** — Sinks.
- **Not started** — Toilets.
- **Not started** — Bathtubs.
- **Not started** — Showers.
- **Not started** — Faucets.
- **Not started** — Plumbing fixtures.
- **Not started** — Supply route annotation.
- **Not started** — Drain route annotation.
- **Not started** — Shutoff locations.
- **Not started** — Documented connections.
- **Not started** — Proposed plumbing layouts.

## 8.3 HVAC

Support:

- **Not started** — Supply vents.
- **Not started** — Return vents.
- **Not started** — Thermostats.
- **Not started** — Equipment.
- **Not started** — Documented duct routes.
- **Not started** — Proposed duct routes.
- **Not started** — Maintenance records.
- **Not started** — Inspection information.

## 8.4 Structural records

Support documenting:

- **Not started** — Structural walls.
- **Not started** — Beams.
- **Not started** — Columns.
- **Not started** — Joists.
- **Not started** — Foundation components.
- **Not started** — Structural observations.

Default unknown structural properties to unknown.

## 8.5 Verification requirements

Every building systems component or connection must distinguish:

- **Not started** — Observed.
- **Not started** — Inferred.
- **Not started** — Proposed.
- **Not started** — Unverified.
- **Not started** — Professionally verified.

Never automatically infer that concealed infrastructure or structural conditions are confirmed.

Do not present building system visualizations as approved construction plans.

---

# PHASE 9 — Property inspection and issue management

Improve the existing issue and survey functionality.

## 9.1 Component inspection

Every inspectable component should support:

- **Not started** — Condition.
- **Not started** — Material.
- **Not started** — Finish.
- **Not started** — Dimensions.
- **Not started** — Manufacturer.
- **Not started** — Product model.
- **Not started** — Installation information.
- **Not started** — Notes.
- **Not started** — Photographs.
- **Not started** — Documents.
- **Not started** — Verification status.
- **Not started** — Associated issues.
- **Not started** — Associated renovation tasks.
- **Not started** — Inspection history.

## 9.2 Issue management

Implement:

- **Not started** — Spatial issue markers.
- **Not started** — Issue categories.
- **Not started** — Issue severity.
- **Not started** — Issue priority.
- **Not started** — Issue status.
- **Not started** — Associated components.
- **Not started** — Associated rooms.
- **Not started** — Discovery date.
- **Not started** — Inspection information.
- **Not started** — Attachment support.
- **Not started** — Repair proposal.
- **Not started** — Assigned renovation project.
- **Not started** — Resolution date.
- **Not started** — Repair history.

Issue categories should include:

- **Not started** — Electrical.
- **Not started** — Plumbing.
- **Not started** — Structural.
- **Not started** — Moisture.
- **Not started** — Surface damage.
- **Not started** — Cosmetic.
- **Not started** — Mechanical.
- **Not started** — Maintenance.
- **Not started** — Other.

## 9.3 Inspection dashboards

Provide:

- **Not started** — Room inspection completeness.
- **Not started** — Component inspection completeness.
- **Not started** — Unverified measurements.
- **Not started** — Missing component information.
- **Not started** — Outstanding issues.
- **Not started** — Inspection history.
- **Not started** — Prioritized repair lists.

Clearly distinguish documentation completeness from the physical condition or safety of the property.

---

# PHASE 10 — Renovation project management

Create a fully integrated project planning workspace.

## 10.1 Project records

Projects should support:

- **Not started** — Name.
- **Not started** — Description.
- **Not started** — Associated rooms.
- **Not started** — Associated components.
- **Not started** — Associated design variant.
- **Not started** — Priority.
- **Not started** — Status.
- **Not started** — Estimated start.
- **Not started** — Estimated completion.
- **Not started** — Budget.
- **Not started** — Actual expenditure.
- **Not started** — Progress.
- **Not started** — Notes.

## 10.2 Task management

Implement:

- **Not started** — Tasks.
- **Not started** — Subtasks.
- **Not started** — Checklists.
- **Not started** — Dependencies.
- **Not started** — Milestones.
- **Not started** — Priorities.
- **Not started** — Statuses.
- **Not started** — Assigned responsibilities.
- **Not started** — Due dates.
- **Not started** — Estimated duration.
- **Not started** — Actual duration.
- **Not started** — Attached documents.
- **Not started** — Component associations.

## 10.3 Project visualization

Implement:

- **Not started** — List view.
- **Not started** — Kanban view.
- **Not started** — Calendar view.
- **Not started** — Timeline view.
- **Not started** — Dependency visualization.
- **Not started** — Progress charts.
- **Not started** — Room-based project grouping.

## 10.4 Resources

Manage:

- **Not started** — Required materials.
- **Not started** — Required tools.
- **Not started** — Purchased materials.
- **Not started** — Equipment.
- **Not started** — Contractor quotes.
- **Not started** — Contractor contact records.
- **Not started** — Product manuals.
- **Not started** — Instructions.
- **Not started** — Reference documents.
- **Not started** — Receipts.
- **Not started** — Warranties.

## 10.5 Budget management

Support:

- **Not started** — Estimated project budget.
- **Not started** — Approved budget.
- **Not started** — Actual costs.
- **Not started** — Individual expenses.
- **Not started** — Material expenses.
- **Not started** — Labor expenses.
- **Not started** — Delivery expenses.
- **Not started** — Contingency usage.
- **Not started** — Remaining budget.
- **Not started** — Over-budget indicators.
- **Not started** — Financial summaries.

This functionality is for organizing renovation costs, not accessing or modifying personal bank accounts.

## 10.6 Maintenance

Implement:

- **Not started** — Maintenance schedules.
- **Not started** — Repeating maintenance tasks.
- **Not started** — Equipment service records.
- **Not started** — Warranty expiration dates.
- **Not started** — Replacement reminders.
- **Not started** — Maintenance history.

---

# PHASE 11 — Unified property dashboard

Redesign the dashboard to provide useful property-wide information.

## Dashboard sections

Include:

- **Not started** — Property overview.
- **Not started** — Active digital twin.
- **Not started** — Recent model changes.
- **Not started** — Room registry.
- **Not started** — Architectural component inventory.
- **Not started** — Documentation completeness.
- **Not started** — Outstanding issues.
- **Not started** — Building systems.
- **Not started** — Active renovation projects.
- **Not started** — Design proposals.
- **Not started** — Materials library.
- **Not started** — Renovation budgets.
- **Not started** — Upcoming tasks.
- **Not started** — Maintenance requirements.

## Dedicated room pages

Each room should have a dedicated workspace displaying:

- **Not started** — Room name.
- **Not started** — Level.
- **Not started** — Floor plan preview.
- **Not started** — 3D preview.
- **Not started** — Dimensions.
- **Not started** — Floor area.
- **Not started** — Ceiling height.
- **Not started** — Walls.
- **Not started** — Openings.
- **Not started** — Fixtures.
- **Not started** — Furniture.
- **Not started** — Materials.
- **Not started** — Paint assignments.
- **Not started** — Building systems.
- **Not started** — Condition.
- **Not started** — Issues.
- **Not started** — Existing designs.
- **Not started** — Proposed designs.
- **Not started** — Project tasks.
- **Not started** — Material estimates.
- **Not started** — Estimated renovation cost.
- **Not started** — Documents.

All information must derive from the shared application data model.

## Search and navigation

Implement global searching across:

- **Not started** — Rooms.
- **Not started** — Components.
- **Not started** — Projects.
- **Not started** — Materials.
- **Not started** — Products.
- **Not started** — Paint colors.
- **Not started** — Systems.
- **Not started** — Issues.
- **Not started** — Documents.
- **Not started** — Saved measurements.

Search results should navigate directly to the relevant content and, where appropriate, highlight the associated object in the model.

---

# PHASE 12 — AI-assisted renovation functionality

Implement intelligent assistance after the core architectural engine and data model are reliable.

Prefer deterministic geometry and calculation algorithms for tasks that do not require AI.

If AI integration requires a paid API or unavailable credentials, create the necessary interfaces and continue implementing all independent functionality.

Do not embed secret API keys in client-side code.

## AI-assisted features

Develop support for:

- **Not started** — Suggested component classification.
- **Not started** — Suggested wall reconstruction.
- **Not started** — Suggested room boundaries.
- **Not started** — Suggested material assignments.
- **Not started** — Design inconsistency detection.
- **Not started** — Natural-language property search.
- **Not started** — Interior design suggestions.
- **Not started** — Color palette recommendations.
- **Not started** — Proposed layout alternatives.
- **Not started** — Renovation task suggestions.
- **Not started** — Material requirement summaries.
- **Not started** — Room reports.
- **Not started** — Project reports.
- **Not started** — Documentation summaries.

## Natural-language design workflow

Eventually support requests such as:

- **Not started** — Change the kitchen wall color.
- **Not started** — Create a second design proposal.
- **Not started** — Replace selected flooring.
- **Not started** — Compare two room color schemes.
- **Not started** — Estimate the materials for this room.
- **Not started** — Create a renovation project from this proposed design.

AI-generated design changes must be previewable and reversible.

Never automatically overwrite the protected existing-condition model.

Do not fabricate measurements, structural information, product data, or concealed building systems.

---

# PHASE 13 — Import, export, and interoperability

Implement comprehensive project portability.

## Import capabilities

Support:

- **Not started** — Existing GLB scans.
- **Not started** — GLB product assets.
- **Not started** — Existing architectural JSON.
- **Not started** — Existing survey records.
- **Not started** — Existing paint catalogs.
- **Not started** — Material catalog JSON.
- **Not started** — CSV component records.
- **Not started** — Full project backups.

Validate all imported data before applying it.

Provide a preview of significant imports.

Do not silently overwrite existing records.

## Export capabilities

Support:

- **Not started** — Original scan.
- **Not started** — Corrected architecture GLB.
- **Not started** — Proposed renovation GLB.
- **Not started** — Detailed floor plan SVG.
- **Not started** — Detailed floor plan PNG.
- **Not started** — Printable architectural PDF.
- **Not started** — Room schedules.
- **Not started** — Door schedules.
- **Not started** — Window schedules.
- **Not started** — Component inventories.
- **Not started** — Material schedules.
- **Not started** — Shopping lists.
- **Not started** — Cost estimates.
- **Not started** — Issue registers.
- **Not started** — Project summaries.
- **Not started** — Full project backups.

Evaluate DXF and IFC interoperability after the underlying architecture is stable.

Do not claim that an export format is supported until it produces valid, usable output.

---

# PHASE 14 — Security, optimization, and production reliability

## Security

Preserve the private nature of my home's data.

Requirements:

- **Not started** — Existing authentication must remain functional.
- **Not started** — Authorization must remain restricted to approved users.
- **Not started** — Scans must remain privately stored.
- **Not started** — No private scans or private property data may enter the public Git repository.
- **Not started** — No private property data may become publicly accessible through GitHub Pages.
- **Not started** — Validate storage access policies.
- **Not started** — Verify authorized read and write operations.
- **Not started** — Prevent unauthorized cross-user access.
- **Not started** — Keep secrets out of source control.
- **Not started** — Sanitize imported and user-generated content.
- **Not started** — Validate file types and file sizes.
- **Not started** — Prevent unsafe rendering of imported assets.
- **Not started** — Review session expiration handling.
- **Not started** — Review backup privacy.

Audit whether the existing Supabase policies support all required authorized update operations.

Do not weaken security policies simply to make a feature work.

## Performance

Optimize:

- **Not started** — Model downloads.
- **Not started** — Model parsing.
- **Not started** — Repeated file hashing.
- **Not started** — Database requests.
- **Not started** — Storage requests.
- **Not started** — Geometry calculations.
- **Not started** — Rendering loops.
- **Not started** — Search indexing.
- **Not started** — Texture loading.
- **Not started** — Browser memory usage.
- **Not started** — Mobile battery consumption.

Use Web Workers for expensive independent geometry operations when beneficial.

## Browser compatibility

Prioritize:

- **Not started** — Desktop Firefox.
- **Not started** — LibreWolf.
- **Not started** — Desktop Chrome.
- **Not started** — Microsoft Edge.
- **Not started** — iPhone Safari.
- **Not started** — Mobile Chromium-based browsers.

A WebGL-disabled browser must still support the non-3D portions of the application.

## Accessibility

Provide:

- **Not started** — Keyboard navigation.
- **Not started** — Visible focus indicators.
- **Not started** — Accessible control labels.
- **Not started** — Appropriate color contrast.
- **Not started** — Screen-reader-compatible interface controls.
- **Not started** — Reduced motion.
- **Not started** — Reduced transparency.
- **Not started** — Responsive font sizing.
- **Not started** — Touch-friendly controls.

---


## Latest release evidence

PRs #1 and #2 are merged and deployed. GitHub Pages run 51735083273 passed unit, browser and build checks. Production entry index-CoaeChD4.js returned HTTP 200 in Chrome with no runtime errors and deferred modeling downloads on sign-in. Current totals: 48 unit/integration tests and six emulated browser scenarios. This does not mark Phase 0 or any complete later phase as finished. Next work is durable pending-write recovery and conflict-safe persistence.

## Persistence continuation milestone

- Tested: private architectural queue/reload recovery, create-only revision graph, stale/concurrent/legacy-write detection and explicit resolution (synthetic backend).
- Tested: architectural history previews/restoration UI, draft/save/error states, and real-browser reload/stale-tab recovery across desktop/mobile emulation.
- In progress: release verification; architectural backup portability and shared scene IDs.
- Not started: durable offline-before-queue recovery and recovery/versioning of other mutable record types.
- Requires user validation: real Supabase policies and cross-device private record access; physical devices.

- Tested: architectural backup export (with history or current snapshot only), validated scope/schema/graph import, preview/review and restore as a new private revision. This is architecture-only portability, not a full property backup.
- In progress: shared scene identity and legacy survey compatibility adapters.

- Tested: scan source IDs based on unchanged GLTF node/mesh/primitive references, shared plan/3D lookup, legacy survey alias compatibility and additive entity metadata; synthetic reparse/reordering/duplicate-instance regressions pass.
- Not started: cross-scan/re-export identity correspondence; source IDs intentionally remain scoped to exact original bytes.
- In progress: shared property/level/room relationships and removal of hardcoded room/level choices.

## Verified continuation release state

PRs #3, #4 and #5 are merged and deployed. Latest merge af6be22780cdf0940b6629e6ddb7f1f48eb79253 passed Pages run 51988117844. Production login smoke: HTTP 200, index-CWf2NA5u.js, no page errors and deferred modeling bundle. Current totals: 74 unit/integration tests and 18 real Chrome browser scenarios. Resume development/room-registry-continuation for dynamic room/level registries; Phase 0 and the complete specification remain in progress.
