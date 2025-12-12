# SPS Commerce Weekly Check-In & Tech Evaluation Tool - Design Guidelines

## Design Approach
**System**: Linear-inspired productivity design with Notion's data organization principles
**Rationale**: Internal enterprise tool requiring clarity, efficiency, and data-dense displays. Linear's clean aesthetic combined with robust table/form patterns ensures professional UX optimized for daily team use.

## Typography System
- **Primary Font**: Inter (Google Fonts) - weights 400, 500, 600
- **Monospace**: JetBrains Mono for technical data (tool names, URLs)
- **Scale**:
  - Page titles: text-2xl font-semibold
  - Section headers: text-lg font-medium
  - Form labels: text-sm font-medium
  - Body/table text: text-sm font-normal
  - Help text: text-xs

## Layout System
**Spacing Units**: Tailwind units of 2, 4, 6, 8, 12, 16
- Form field spacing: gap-6
- Section padding: p-8
- Card padding: p-6
- Table cell padding: p-4
- Component margins: mb-8 for sections, mb-4 for form groups

**Container Strategy**:
- App shell: Full-width with max-w-7xl mx-auto px-8
- Forms: max-w-2xl for optimal readability
- Tables: Full container width for data density
- Two-column layouts for dashboard stats: grid-cols-2 gap-6

## Navigation & Layout Structure

**Top Navigation Bar** (h-16, border-b, sticky top-0):
- Left: SPS Commerce logo/wordmark
- Center: Primary tabs (Submit Update | Dashboard | Tech Evaluations | Export)
- Right: User info (name, team badge)

**Main Content Area**:
- Single-column forms with left-aligned labels
- Dashboard uses card-based metric summary (4-column grid) above data tables
- Consistent py-12 for page content areas

## Component Library

**Form Components**:
- Input fields: border rounded-lg h-11 px-4 with focus ring
- Textareas: min-h-32 for accomplishments/goals/blockers
- Select dropdowns: Team/department selector, tech category
- Star rating: Interactive 1-5 star selector for tech evaluation
- Submit button: Prominent, full-width on mobile, w-auto on desktop

**Data Display**:
- Tables: Striped rows, sticky header, hover state on rows
- Columns: Name, Team, Date, Accomplishments (truncated with expand), Actions
- Tech evaluation cards: Grid layout with tool name, rating stars, category badge, description preview, external link icon
- Pagination: Bottom-aligned, shows "X-Y of Z entries"

**Dashboard Elements**:
- Metric cards: Submissions this week, Total tech evaluations, Active teams, Average tech rating
- Filter bar: Team selector, date range picker, search field (sticky below nav)
- Empty states: Centered illustrations with "No submissions yet" messaging

**Export Section**:
- Two export buttons: "Export Status Updates (CSV)" and "Export Tech Evaluations (CSV)"
- Date range selector above export buttons
- Recent exports list showing download links with timestamps

## Interactions & States
- Form validation: Inline error messages below fields (text-sm, red accent)
- Loading states: Skeleton loaders for tables, spinner for form submission
- Success notifications: Toast-style at top-right after successful submission
- Table sorting: Clickable column headers with sort direction indicators
- No hover/active states for buttons on images (N/A - no hero images)

## Images
**No hero images** - This is an internal productivity tool focused on efficiency. All visuals are functional:
- Empty state illustrations (simple line drawings for "no data" states)
- Team badge icons (small, 20x20px circular avatars)
- External link icons for tech evaluation URLs

## Accessibility
- Semantic HTML forms with proper label associations
- ARIA labels for icon-only buttons
- Keyboard navigation for all interactive elements
- Consistent focus indicators (ring-2) throughout
- Minimum touch target of 44x44px for mobile

## Distinctive Features
- **Tech rating visualization**: Star rating with fractional display (e.g., 4.2/5.0 stars with filled/half/empty star icons)
- **Quick stats dashboard**: Immediately visible metrics without scrolling
- **Dual-mode submission**: Tabbed interface allowing status OR tech evaluation submission without page reload
- **Smart filtering**: Multi-select team filter + calendar date range for precise data queries

This design prioritizes speed, clarity, and data accessibility for daily internal team use while maintaining professional SPS Commerce branding standards.