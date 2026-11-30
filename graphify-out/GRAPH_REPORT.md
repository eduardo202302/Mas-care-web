# Graph Report - max-care-web (2026-11-25)

## Corpus Check

- 367 files · ~361,055 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 3, .log 3, .css 2)

## Summary

- 3449 nodes · 11691 edges · 147 communities (142 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 160 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness

- Built from commit: `69160b5b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)

- setLiveState
- react-dom
- operations.ts
- vitest
- BoardPage.tsx
- TasksPage.tsx
- BranchForm.tsx
- Runtime Dependencies
- TypeScript App Config
- CI/CD Pipeline
- package.json
- Component Aliases Config
- TypeScript Node Config
- zod
- live-browser.js
- CompanyRelationsPanel.tsx
- phase4.spec.ts
- Build & Dev Scripts
- Fase 2 web · Tablero Kanban, existencias e incidencias
- RolesPage.tsx
- TypeScript Root Config
- PatientPrintView.tsx
- PropertiesPage.tsx
- TreatmentList.tsx
- AppLayout.tsx
- DoctorsPage.tsx
- optimize.md
- CompanyForm.tsx
- connectSSE
- router.tsx
- NoticeDialog.tsx
- el
- modern-screenshot.umd.js
- syncPageChatFocus
- AccessPage.tsx
- showToast
- new-work.md
- api
- WeeklyScheduleEditor.tsx
- lucide-react
- captureElementToBlob
- live.md
- Design System: MAS CARE
- useCan
- initGlobalBar
- treatments.ts
- handleManualEditActivity
- onboard.md
- Impeccable Asset Producer
- LabelEditor
- The Toolkit
- lib/menu.ts
- createLiveBrowserDomHelpers
- createLiveBrowserSessionState
- MedicationAttachments.tsx
- resolveLiveInjectionAnchor
- actOnAgentTarget
- MedicalSpecialtiesPage.tsx
- LabelEditor.tsx
- animate.md
- Handle `generate`
- Generate Report
- BranchesPage.tsx
- MedicationsPage.tsx
- New visual work
- UserForm.tsx
- Scan mode (approach C: auto-extract, then confirm descriptive language)
- Skeleton
- IncidentsPage.tsx
- critique.md
- Simplify the Design
- Hardening Dimensions
- DateRangeFilter.tsx
- Product
- CompanyActivityPanel.tsx
- clarify.md
- Nielsen's 10 Heuristics
- Select
- polish.md
- quieter.md
- onAnnotDown
- HealthConditionsPage.tsx
- Generate Combined Critique Report
- Init flow
- Common Cognitive Load Violations
- iOS platform
- Read
- Shape
- ConsolidatedDashboardPage.tsx
- xlsx-table.ts
- Android platform
- Generate Report
- Persona-Based Design Testing
- App.tsx
- Tables & server pagination design system
- TreatmentsPage.tsx
- MedicalCentersPage.tsx
- eslint.config.js
- Impeccable Finish Reviewer
- Impeccable Manual Edit Applier
- adapt.md
- Cognitive Load Assessment
- Impeccable Finish Reviewer
- Impeccable Manual Edit Applier
- live-browser-ignores.js
- TemplatesPage.tsx
- Diagnostic Scan
- Dialog
- @playwright/test
- phase2-board.spec.ts
- CycleTableControls.tsx
- patient.ts
- Impeccable Documenter
- react
- Heuristics Scoring Guide
- CompaniesPage.tsx
- CompanyDetailPage.tsx
- DeliveryDialog.tsx
- UsersPage.tsx
- LabelPrintDialog.tsx
- pipeline.ts
- colorize.md
- Extract Flow
- auth-client.ts
- BoardFilters
- WorkspaceSelector
- Diagnostic Scan
- bolder.md
- App.tsx
- /impeccable hooks
- Visualize: Direction Comps & Asset Production
- vite.config.ts
- Operate mode depth (and Read notes)
- createPatient.ts
- LabelTemplateFormDialog.tsx
- settings.ts
- cn
- Adaptation Strategies
- CycleTable.test.tsx
- Impeccable Documenter
- Region map
- Persuade and Experience
- Command guidance
- dotenv
- MedicationItemsEditor

## God Nodes (most connected - your core abstractions)

1. `api()` - 244 edges
2. `Button` - 224 edges
3. `react` - 152 edges
4. `Dialog()` - 152 edges
5. `lucide-react` - 142 edges
6. `@tanstack/react-query` - 125 edges
7. `Select` - 123 edges
8. `cn()` - 108 edges
9. `useCan()` - 103 edges
10. `FormActions()` - 96 edges

## Surprising Connections (you probably didn't know these)

- `Filtros` --references--> `q()` [INFERRED]
  docs/phase2-web.md → .github/skills/impeccable/scripts/modern-screenshot.umd.js
- `Named Rules` --references--> `StatusChip()` [INFERRED]
  DESIGN.md → src/components/StatusChip.tsx
- `Other behavior baked into `Dialog`` --references--> `Dialog()` [INFERRED]
  desingModal.md → src/components/ui/Dialog.tsx
- `Header` --references--> `Dialog()` [INFERRED]
  filtroAvanzadoDesing.md → src/components/ui/Dialog.tsx
- `Layout Adaptation Techniques` --references--> `clamp()` [INFERRED]
  .github/skills/impeccable/reference/adapt.md → src/features/settings/LabelTemplateFormDialog.tsx

## Import Cycles

- None detected.

## Communities (147 total, 5 thin omitted)

### Community 0 - "setLiveState"

Cohesion: 0.08
Nodes (66): applyEditing(), beginNewLiveConfiguration(), buildInsertPlaceholderSnapshotFromDom(), buildLocatorForLeaf(), buildPickedAnchorSnapshot(), cancelEditing(), cancelEditingToPicking(), cancelInsertConfigure() (+58 more)

### Community 1 - "react-dom"

Cohesion: 0.29
Nodes (6): react-dom@^19.2.0, react-dom, useDialogDirty(), MultiSelect(), MultiSelectOption, PanelPosition

### Community 2 - "operations.ts"

Cohesion: 0.05
Nodes (53): DashboardPage, cardIcons, DashboardTreatmentRow(), remainingText(), activityDetail(), activityLabels, autoImportMapping(), DashboardCardKey (+45 more)

### Community 3 - "vitest"

Cohesion: 0.08
Nodes (21): @testing-library/react, @testing-library/user-event, vitest, setup(), stages, counts, row, AvisosPage() (+13 more)

### Community 4 - "BoardPage.tsx"

Cohesion: 0.09
Nodes (44): BoardPage, appendColumnPage(), boardPath(), cardById(), cloneBoard(), CycleExpectedOnResponse, CycleMoveResponse, editCycle() (+36 more)

### Community 5 - "TasksPage.tsx"

Cohesion: 0.08
Nodes (33): BranchFilter(), PrintHeader(), DashboardPage(), ChangePassword(), Profile, ProfilePage(), VerifyEmail(), DetailTab (+25 more)

### Community 6 - "BranchForm.tsx"

Cohesion: 0.11
Nodes (22): Grouping content with `ModalSection`, Modal design system, Other behavior baked into `Dialog`, Structure and exact classes, The component, AddressMapPicker(), FormFields(), FormFooter() (+14 more)

### Community 7 - "Runtime Dependencies"

Cohesion: 0.09
Nodes (23): dependencies, better-auth@^1.4.5, class-variance-authority@^0.7.1, clsx@^2.1.1, @googlemaps/js-api-loader@^2.1.3, graphify@^1.0.0, @hookform/resolvers@^5.2.2, lucide-react@^0.552.0 (+15 more)

### Community 8 - "TypeScript App Config"

Cohesion: 0.09
Nodes (22): compilerOptions, allowImportingTsExtensions, baseUrl, jsx, lib, module, moduleDetection, moduleResolution (+14 more)

### Community 9 - "CI/CD Pipeline"

Cohesion: 0.12
Nodes (15): jobs, verify, name, run, uses, with, True, pull_request (+7 more)

### Community 10 - "package.json"

Cohesion: 0.07
Nodes (35): devDependencies, eslint@^9.39.1, jsdom@^27.1.0, openapi-typescript@^7.10.1, prettier@^3.6.2, prettier-plugin-tailwindcss@^0.7.1, tailwindcss@^4.1.16, @testing-library/jest-dom@^6.9.1 (+27 more)

### Community 11 - "Component Aliases Config"

Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 12 - "TypeScript Node Config"

Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, lib, module, moduleDetection, moduleResolution, noEmit, noFallthroughCasesInSwitch (+9 more)

### Community 13 - "zod"

Cohesion: 0.09
Nodes (18): zod, isValidPhone(), isValidRnc(), maskRncInput(), RNC_INPUT_MAX_LENGTH, AutomationSettingsFormValues, automationSettingsSchema, timeOfDay (+10 more)

### Community 14 - "live-browser.js"

Cohesion: 0.03
Nodes (132): addManualContextText(), applyGlobalBarLabelState(), applyParamDefaults(), applyParamValue(), applyPlaceholderSizingStyles(), applySavedParamValues(), bindEditBadgeProxy(), bufferToBase64() (+124 more)

### Community 15 - "CompanyRelationsPanel.tsx"

Cohesion: 0.14
Nodes (19): CollapsibleSection(), CompanyContact, CompanyRelationsPanel(), ContactCard(), Deal, DealCard(), DealCreateBody, DealList (+11 more)

### Community 16 - "phase4.spec.ts"

Cohesion: 0.21
Nodes (8): ensureLimitedRole(), LimitedRole, names, permissions, createUser(), getMe(), json(), suffix

### Community 17 - "Build & Dev Scripts"

Cohesion: 0.17
Nodes (12): scripts, build, dev, format, format:check, gen:api, lint, preview (+4 more)

### Community 18 - "Fase 2 web · Tablero Kanban, existencias e incidencias"

Cohesion: 0.09
Nodes (22): Accesibilidad, Cambios de API necesarios, Fase 2 web · Tablero Kanban, existencias e incidencias, Filtros, Incidencias, Nota de rendimiento (revisión manual), Permisos en UI (`useCan`), Puerta de salida (+14 more)

### Community 19 - "RolesPage.tsx"

Cohesion: 0.08
Nodes (40): AvisosPage, ActiveFilterChip, ActiveFilterChips(), AdvancedFilterButton(), AdvancedFilterDialog(), FilterBarRow(), filterControlClass, FilterField() (+32 more)

### Community 22 - "PatientPrintView.tsx"

Cohesion: 0.09
Nodes (26): printDialog(), PrintFrame(), conditionStatusLabels, ActivityList, CaregiverList, ConditionLink, DoctorLink, Fields() (+18 more)

### Community 23 - "PropertiesPage.tsx"

Cohesion: 0.12
Nodes (24): PropertiesPage, CustomFields(), Field(), toLocalInput(), Draft, entityLabels, PropertiesPage(), PropertyDialog() (+16 more)

### Community 24 - "TreatmentList.tsx"

Cohesion: 0.18
Nodes (18): Do:, Do's and Don'ts, Don't:, ChipsPage, StatusLabel, statusLabels, StatusChip(), styles (+10 more)

### Community 25 - "AppLayout.tsx"

Cohesion: 0.17
Nodes (17): Neutral, AppLayout(), devLink, linkClass(), SidebarGroup(), SidebarLink(), SidebarNav(), alwaysAllowedPaths (+9 more)

### Community 26 - "DoctorsPage.tsx"

Cohesion: 0.08
Nodes (28): DoctorDetailPage, PageHeader(), Doctor, DoctorDetail, DoctorDetailPage(), DoctorPatientLink, DoctorPatientList, MedicalCenterLink (+20 more)

### Community 27 - "optimize.md"

Cohesion: 0.14
Nodes (13): Animation Performance, Assess Performance Issues, Core Web Vitals Optimization, Cumulative Layout Shift (CLS < 0.1), Interaction to Next Paint (INP < 200ms), Largest Contentful Paint (LCP < 2.5s), Loading Performance, Network Optimization (+5 more)

### Community 28 - "CompanyForm.tsx"

Cohesion: 0.14
Nodes (21): CompanyForm(), handleLogoFile(), submit(), CompanyTab, imageFileToLogo(), Props, statusLabels, tabs (+13 more)

### Community 29 - "connectSSE"

Cohesion: 0.07
Nodes (69): abortSvelteComponentInjection(), applySavedSessionMeta(), checkpointPayload(), clampVariantIndex(), commitAcceptedVariantToDom(), completeParameterGenerationIfReady(), completeParameterPublication(), completeSourceInjection() (+61 more)

### Community 30 - "router.tsx"

Cohesion: 0.06
Nodes (37): react-router-dom, NotFoundPage(), RequireRoute(), mockMe(), pacientes, renderAt(), chunkErrorHints, getCopy() (+29 more)

### Community 31 - "NoticeDialog.tsx"

Cohesion: 0.15
Nodes (28): clock12(), FOLLOW_UP_CHANNELS, FOLLOW_UP_FIELD_LABELS, FOLLOW_UP_FIELDS, FOLLOW_UP_LABELS, followUpBody(), FollowUpChannel, followUpDefaults() (+20 more)

### Community 32 - "el"

Cohesion: 0.07
Nodes (59): actionLabel(), applyConfigureBarChrome(), bindConfigureCountPillTooltip(), bindConfigureInlineControlHover(), bindConfigureModifierPillHover(), buildConfigureActionControl(), buildConfigureCountControl(), buildConfigureRow() (+51 more)

### Community 33 - "modern-screenshot.umd.js"

Cohesion: 0.09
Nodes (55): ae(), be(), bt(), Ce(), s(), Ct(), de(), dt() (+47 more)

### Community 34 - "syncPageChatFocus"

Cohesion: 0.09
Nodes (48): armPageChatForTyping(), attachSteerFocusDebug(), attachSteerFocusGuard(), buildSteerProcessingDots(), buildSteerQueueHint(), clearSteerAwaitTimer(), clearSteerFocusRecoverTimer(), collapsePageChat() (+40 more)

### Community 35 - "AccessPage.tsx"

Cohesion: 0.14
Nodes (21): PasswordField, Props, AccessPage(), submit(), AuthFrame(), readRememberedEmail(), storeBrowserCredential(), writeRememberedEmail() (+13 more)

### Community 36 - "showToast"

Cohesion: 0.06
Nodes (57): abandonForeignSession(), abandonSupersededGo(), acceptedDomAlreadyClean(), applyOriginalAttrsToSvelteAnchor(), cleanup(), clearHandled(), clearHandledWrapperReloadStamp(), clearMountErrorCard() (+49 more)

### Community 37 - "new-work.md"

Cohesion: 0.07
Nodes (28): Assess Adaptation Challenge, Implement & Verify, Recommended Actions, Recommended Actions, Craft (deprecated alias), Craft floor, Refuse, Verify (+20 more)

### Community 38 - "api"

Cohesion: 0.10
Nodes (28): ForgotPasswordPage(), submit(), AutomationRule, AutomationRules(), EnrollAutomationButton(), paramField, rulesQueryKey, useAutomationRules() (+20 more)

### Community 39 - "WeeklyScheduleEditor.tsx"

Cohesion: 0.15
Nodes (18): allKeys, MINUTES, Period, TimeCell(), TimeOfDay(), weekdayKeys, WeeklyScheduleEditor(), renderField() (+10 more)

### Community 40 - "lucide-react"

Cohesion: 0.06
Nodes (53): @hookform/resolvers, lucide-react, react-hook-form, @tanstack/react-query, Option, OrganizationList, Props, Props (+45 more)

### Community 41 - "captureElementToBlob"

Cohesion: 0.12
Nodes (20): averageRgb01(), captureChromeNodes(), captureElementFromRenderedAncestor(), captureElementToBlob(), compileShader(), cssColorToRgb01(), dominantRgb01(), findBackdropAncestor() (+12 more)

### Community 42 - "live.md"

Cohesion: 0.07
Nodes (26): Step 1: Parse the request, Step 2: Reuse the page, then start, Step 3: Generate, Step 4: Accept and close, Cleanup, Exit, First-time setup, Handle `accept` (+18 more)

### Community 43 - "Design System: MAS CARE"

Cohesion: 0.08
Nodes (24): Accent / Alert, Buttons, Cards / Containers, Chips, Colors, Components, Design System: MAS CARE, Dialogs (+16 more)

### Community 44 - "useCan"

Cohesion: 0.09
Nodes (51): NewDoctorButton(), AddConditionDialog(), ConditionRowContent(), ConditionStatus, PatientConditionsPanel(), AddDoctorDialog(), DoctorLink, DoctorLinkList (+43 more)

### Community 45 - "initGlobalBar"

Cohesion: 0.07
Nodes (45): Monorepo notes, Opting out of the boot check, Step 1: Run the pass, Step 2: Act by severity, Step 3: Deprecated fields are binding, Step 4: Do not overclaim on truth drift, What this owns, and what it does not, agentHasWorkInFlight() (+37 more)

### Community 46 - "treatments.ts"

Cohesion: 0.04
Nodes (101): ActiveSchedule, CoverageSection(), Eligible, Fact(), NewCycleDialog(), Patient, ReadOnlyValue(), treatmentOptionLabel() (+93 more)

### Community 47 - "handleManualEditActivity"

Cohesion: 0.19
Nodes (24): clearStoredManualApplyState(), fetchPendingCount(), handleManualEditActivity(), hidePendingApplyDock(), manualApplyLoadingText(), manualApplyStateKey(), manualEditEventForCurrentPage(), numberOrNull() (+16 more)

### Community 48 - "onboard.md"

Cohesion: 0.09
Nodes (22): Assess Onboarding Needs, Context Over Ceremony, Contextual Help, Design Onboarding Experiences, Documentation & Help, Empty State Design, Feature Discovery & Adoption, Guided Tours & Walkthroughs (+14 more)

### Community 49 - "Impeccable Asset Producer"

Cohesion: 0.10
Nodes (18): Core Rule, Decision Comps, Impeccable Asset Producer, Input Contract, Output Contract, Review handoff, The job, Act on the receipt (+10 more)

### Community 50 - "LabelEditor"

Cohesion: 0.20
Nodes (16): createElement(), isLabelVariableKey(), nextElementId(), LabelEditor(), addElement(), duplicateSelected(), onElementPointerDown(), onKeyDown() (+8 more)

### Community 51 - "The Toolkit"

Cohesion: 0.10
Nodes (20): Animate complex properties, Assess What "Extraordinary" Means Here, For data-heavy interfaces, For functional UI, For performance-critical UI, For visual/marketing surfaces, Implement with Discipline, Interact with the device (+12 more)

### Community 52 - "lib/menu.ts"

Cohesion: 0.15
Nodes (17): fullAccess, GrantMap, setVisible(), Check(), MenuPermissionTree(), renderLeaf(), toggleGroup(), Props (+9 more)

### Community 53 - "createLiveBrowserDomHelpers"

Cohesion: 0.13
Nodes (19): createLiveBrowserDomHelpers(), activeElementDeep(), cloneWithoutChrome(), copyTextViaSelection(), cssId(), liveUiRoot(), makeFrozenAnchor(), own() (+11 more)

### Community 54 - "createLiveBrowserSessionState"

Cohesion: 0.19
Nodes (17): createLiveBrowserSessionState(), clearHandled(), clearScrollY(), clearSession(), isHandled(), loadSession(), markHandled(), nextCheckpointRevision() (+9 more)

### Community 55 - "MedicationAttachments.tsx"

Cohesion: 0.09
Nodes (37): GaugeProgress(), createMedicationFromForm(), CardOverlay(), isImage(), Item, MedicationAttachments(), addFiles(), RemovingGauge() (+29 more)

### Community 56 - "resolveLiveInjectionAnchor"

Cohesion: 0.16
Nodes (19): buildSvelteExpressionTextMap(), buildSveltePropValuesFromLiveElement(), buildSveltePropValuesV2(), cloneWithoutElements(), collectTextNodes(), collectVisibleTexts(), cssEscapeIdent(), elementMatchesOriginalMarkup() (+11 more)

### Community 57 - "actOnAgentTarget"

Cohesion: 0.20
Nodes (21): actOnAgentTarget(), agentTargetBusyReason(), agentTargetOverlayGone(), agentTargetTaken(), claimAgentTarget(), claimAndActOnAgentTarget(), declineAgentTargetBusy(), declineAgentTargetUnresolvable() (+13 more)

### Community 58 - "MedicalSpecialtiesPage.tsx"

Cohesion: 0.18
Nodes (20): DataTable(), Pagination(), TableSkeleton(), PatientTransfersPanel(), BranchList, contains(), emptyExtra, ExtraFilters (+12 more)

### Community 59 - "LabelEditor.tsx"

Cohesion: 0.14
Nodes (17): DEFAULT_LABEL_SIZE, EMPTY_VALUE_TEXT, LABEL_SIZES, LABEL_VARIABLE_GROUPS, LABEL_VARIABLE_LABELS, labelSizeChoice, LabelValues, LabelVariableGroup (+9 more)

### Community 60 - "animate.md"

Cohesion: 0.12
Nodes (14): Accessibility and control, Choose material by meaning, Find the job, Implement to the runtime, Set the motion thesis, Timing and easing, Verify, Visitor mode (+6 more)

### Community 61 - "Handle `generate`"

Cohesion: 0.12
Nodes (16): 1. Read the screenshot (if present), 2. Wrap the element, 3. Load the action's reference, 4. Plan three variants: identity first, then mode, then axes, 5. Apply the freeform prompt (if present), 6. Deliver variants, 7. Parameters (composition-sized, 0-4 per variant), 8. Signal done (+8 more)

### Community 62 - "Generate Report"

Cohesion: 0.29
Nodes (7): Audit Health Score, Detailed Findings by Severity, Executive Summary, Generate Report, Implementation Integrity Verdict, Patterns & Systemic Issues, Positive Findings

### Community 63 - "BranchesPage.tsx"

Cohesion: 0.11
Nodes (21): addressFields, addressText(), addressValues(), ArchivedFilter, archivedOptions, BranchAddressDetails, BranchesPage(), BranchFilters (+13 more)

### Community 64 - "MedicationsPage.tsx"

Cohesion: 0.14
Nodes (14): attachmentsFailedMessage(), MedicationPatientsDialog(), ArchivedFilter, archivedOptions, contains(), DEFAULT_ARCHIVED, distinctOptions(), emptyFilters (+6 more)

### Community 65 - "New visual work"

Cohesion: 0.14
Nodes (14): 1. Decide what is already true, 2. Ask what will change the work, 3. Choose the right amount of invention, 4. Commit the world, 5. Record the decision, 6. Build with full commitment, 7. Inspect and finish, Both paths (+6 more)

### Community 66 - "UserForm.tsx"

Cohesion: 0.16
Nodes (12): BranchOption, generatePassword(), generatePin(), Props, RoleOption, branches, renderForm(), roles (+4 more)

### Community 67 - "Scan mode (approach C: auto-extract, then confirm descriptive language)"

Cohesion: 0.08
Nodes (23): Component translation rules, Narrative mapping, Pitfalls, Scan mode (approach C: auto-extract, then confirm descriptive language), Schema, Seed mode, Step 1: Find the design assets, Step 1: Route through new-work's workshop (+15 more)

### Community 68 - "Skeleton"

Cohesion: 0.08
Nodes (62): recharts, ReportsIndexPage, ActivityList, EmptyState(), Skeleton(), PanelSkeleton(), PatientDetailSkeleton(), DefinitionHelp() (+54 more)

### Community 69 - "IncidentsPage.tsx"

Cohesion: 0.11
Nodes (24): ExportEntity, ExportFilters, BranchList, TableToolbarActions(), emptyExtra, extraLabels, IncidentExtraFilters, IncidentsPage() (+16 more)

### Community 70 - "critique.md"

Cohesion: 0.17
Nodes (11): Action Summary, Ask the User, Assessment A: Design Review, Assessment B: Detector + Browser Evidence, Assessment Orchestration, Deliver the Report, Hard Invariants, Persist the Snapshot (+3 more)

### Community 71 - "Simplify the Design"

Cohesion: 0.17
Nodes (11): Assess Current State, Code Simplification, Content Simplification, Document Removed Complexity, Information Architecture, Interaction Simplification, Layout Simplification, Plan Simplification (+3 more)

### Community 72 - "Hardening Dimensions"

Cohesion: 0.18
Nodes (10): Accessibility Resilience, Assess Hardening Needs, Edge Cases & Boundary Conditions, Error Handling, Hardening Dimensions, Input Validation & Sanitization, Internationalization (i18n), Performance Resilience (+2 more)

### Community 73 - "DateRangeFilter.tsx"

Cohesion: 0.36
Nodes (7): DateRange, DateRangeFilter(), pad(), Preset, presetRange(), PRESETS, toDateInput()

### Community 74 - "Product"

Cohesion: 0.17
Nodes (11): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product (+3 more)

### Community 75 - "CompanyActivityPanel.tsx"

Cohesion: 0.17
Nodes (14): InfoCard(), ActivityRow(), CompanyActivity, CompanyActivityCreateBody, CompanyActivityList, CompanyActivityPanel(), CompanyActivityType, EmptyState() (+6 more)

### Community 76 - "clarify.md"

Cohesion: 0.18
Nodes (10): Actions and navigation, Audit the language, Errors and permissions, Forms, Help and instructional text, Loading, empty, and success states, Rewrite by function, Set the message hierarchy (+2 more)

### Community 77 - "Nielsen's 10 Heuristics"

Cohesion: 0.18
Nodes (11): 10. Help and Documentation, 1. Visibility of System Status, 2. Match Between System and Real World, 3. User Control and Freedom, 4. Consistency and Standards, 5. Error Prevention, 6. Recognition Rather Than Recall, 7. Flexibility and Efficiency of Use (+3 more)

### Community 78 - "Select"

Cohesion: 0.09
Nodes (28): CustomPropertyFilter(), nativeValue(), normalize(), Option, PanelPosition, Props, readOptions(), Select (+20 more)

### Community 79 - "polish.md"

Cohesion: 0.18
Nodes (10): 1. Establish the system, 2. Gather the evidence, 3. Triage, 4. Polish the whole path, 5. Verify and finish, Color, imagery, and icons, Content and code, Flow and hierarchy (+2 more)

### Community 80 - "quieter.md"

Cohesion: 0.18
Nodes (10): Assess Current State, Color Refinement, Composition Refinement, Motion Reduction, Plan Refinement, Refine the Design, Simplification, Verify Quality (+2 more)

### Community 81 - "onAnnotDown"

Cohesion: 0.15
Nodes (21): applyPlaceholderDimensions(), beginEditPin(), buildAnnotationsForCapture(), buildPinElement(), cancelEditingPin(), clampPlaceholderSize(), finalizeEditingPin(), initAnnotOverlay() (+13 more)

### Community 82 - "HealthConditionsPage.tsx"

Cohesion: 0.07
Nodes (32): RowActions(), Cloud(), MoreBubble(), OverflowTooltip(), TruncatedText(), PurgeDialog(), StatusToggle(), ActiveFilter (+24 more)

### Community 83 - "Generate Combined Critique Report"

Cohesion: 0.20
Nodes (10): Design Health Score, Design Specificity Verdict, Generate Combined Critique Report, Minor Observations, Overall Impression, Persona Red Flags, Priority Issues, Questions to Consider (+2 more)

### Community 84 - "Init flow"

Cohesion: 0.20
Nodes (10): Completion gate, Init flow, Step 1: Load current state, Step 2: Explore the project, Step 3: Interview for product truth, Step 4: Write PRODUCT.md, Step 5: Record workflow defaults, Step 6: Wrap up or resume (+2 more)

### Community 86 - "Common Cognitive Load Violations"

Cohesion: 0.22
Nodes (9): 1. The Wall of Options, 2. The Memory Bridge, 3. The Hidden Navigation, 4. The Jargon Barrier, 5. The Visual Noise Floor, 6. The Inconsistent Pattern, 7. The Multi-Task Demand, 8. The Context Switch (+1 more)

### Community 87 - "iOS platform"

Cohesion: 0.22
Nodes (9): Color & materials, Components & controls, iOS platform, Layout & structure, Motion, The iOS slop test, Touch targets, Typography (+1 more)

### Community 88 - "Read"

Cohesion: 0.50
Nodes (3): Comps, Directions, Read

### Community 89 - "Shape"

Cohesion: 0.25
Nodes (8): Cadence, Confirm and stop, Phase 1: Discovery interview, Phase 2: Resolve the design direction, Phase 3: Write the brief, Round 1: purpose, people, and outcome, Round 2: material, behavior, and boundaries, Shape

### Community 90 - "ConsolidatedDashboardPage.tsx"

Cohesion: 0.25
Nodes (10): ConsolidatedDashboardPage, BranchRow, BranchRowCells(), ConsolidatedDashboardPage(), ConsolidatedResponse, CounterCell(), counterKeys, counterLabels (+2 more)

### Community 91 - "xlsx-table.ts"

Cohesion: 0.33
Nodes (8): buildXlsx(), columnName(), crc32(), crcTable, downloadTableXlsx(), encoder, escapeXml(), zip()

### Community 92 - "Android platform"

Cohesion: 0.25
Nodes (8): Android platform, Color & theming, Components & motion, Layout & structure, The Android slop test, Touch targets, Typography, Verifying the build

### Community 93 - "Generate Report"

Cohesion: 0.29
Nodes (7): Audit Health Score, Detailed Findings by Severity, Executive Summary, Generate Report, Patterns & Systemic Issues, Platform Conformance Verdict, Positive Findings

### Community 94 - "Persona-Based Design Testing"

Cohesion: 0.25
Nodes (8): 1. Impatient Power User: "Alex", 2. Confused First-Timer: "Jordan", 3. Accessibility-Dependent User: "Sam", 4. Deliberate Stress Tester: "Riley", 5. Distracted Mobile User: "Casey", Persona-Based Design Testing, Project-Specific Personas, Selecting Personas

### Community 95 - "App.tsx"

Cohesion: 0.23
Nodes (10): App(), router, ToastProvider(), queryClient, clear(), Field, installRequiredHints(), isField() (+2 more)

### Community 96 - "Tables & server pagination design system"

Cohesion: 0.25
Nodes (7): Branch-first ordering, Checklist for a new server-paged table, Footer layout: pagination left, page-size right, Frontend: `useQuery` with `page`/`rows` state, not `useInfiniteQuery`, Pagination contract (page + rows, not cursors), Tables & server pagination design system, Where the footer lives

### Community 97 - "TreatmentsPage.tsx"

Cohesion: 0.13
Nodes (22): BranchList, columns, contains(), deliveredLabel(), derivedOptions, DerivedStatusFilter, emptyFilters, lastPurchaseAt() (+14 more)

### Community 98 - "MedicalCentersPage.tsx"

Cohesion: 0.13
Nodes (12): SearchField(), ActiveFilter, activeLabels, addressText(), CenterFilters, centerTypeOptions, emptyFilters, MedicalCenterList (+4 more)

### Community 99 - "eslint.config.js"

Cohesion: 0.15
Nodes (12): eslint-config-prettier@^10.1.8, @eslint/js@^9.39.1, eslint-plugin-react-hooks@^5.2.0, eslint-plugin-react-refresh@^0.4.24, globals@^16.5.0, typescript-eslint@^8.46.3, eslint-config-prettier, @eslint/js (+4 more)

### Community 100 - "Impeccable Finish Reviewer"

Cohesion: 0.29
Nodes (6): Checks, in order, Disposition, Impeccable Finish Reviewer, Input Contract, Output Contract, Verdict Pass

### Community 101 - "Impeccable Manual Edit Applier"

Cohesion: 0.29
Nodes (6): Checks, Entry Atomicity, Impeccable Manual Edit Applier, Input Contract, Output Contract, Workflow

### Community 102 - "adapt.md"

Cohesion: 0.08
Nodes (24): Assess Adaptation Challenge, Content Adaptation, Desktop Adaptation (Mobile → Desktop), Detect Input Method, Not Just Screen Size, Email Adaptation (Web → Email), Implement Adaptations, Layout Adaptation Patterns, Layout Adaptation Techniques (+16 more)

### Community 103 - "Cognitive Load Assessment"

Cohesion: 0.29
Nodes (7): Cognitive Load Assessment, Cognitive Load Checklist, Extraneous Load: Bad Design, Germane Load: Learning Effort, Intrinsic Load: The Task Itself, The Working Memory Rule, Three Types of Cognitive Load

### Community 104 - "Impeccable Finish Reviewer"

Cohesion: 0.29
Nodes (6): Checks, in order, Disposition, Impeccable Finish Reviewer, Input Contract, Output Contract, Verdict Pass

### Community 105 - "Impeccable Manual Edit Applier"

Cohesion: 0.29
Nodes (6): Checks, Entry Atomicity, Impeccable Manual Edit Applier, Input Contract, Output Contract, Workflow

### Community 106 - "live-browser-ignores.js"

Cohesion: 0.52
Nodes (6): globToRegex(), matchesScope(), normalizeIgnoreRule(), normalizeIgnoreValue(), pageCandidates(), resolveDetectIgnores()

### Community 107 - "TemplatesPage.tsx"

Cohesion: 0.18
Nodes (12): LabelTemplatesTab(), BranchList, variables, WaFields, BranchList, channelMeta, TemplatesPage(), TemplatesTabKey (+4 more)

### Community 108 - "Diagnostic Scan"

Cohesion: 0.33
Nodes (6): 1. Accessibility (VoiceOver / TalkBack), 2. Performance, 3. Appearance & Theming, 4. Platform Conformance (CRITICAL), 5. Adaptivity, Diagnostic Scan

### Community 109 - "Dialog"

Cohesion: 0.05
Nodes (68): Ampliaciones recientes, ActivityHistory(), authorName(), customPropertyGroups(), CustomValuesView(), PropertiesDialog(), PropertyGroup, RecordAction (+60 more)

### Community 110 - "@playwright/test"

Cohesion: 0.20
Nodes (5): suffix, suffix, suffix, @playwright/test@^1.56.1, @playwright/test

### Community 111 - "phase2-board.spec.ts"

Cohesion: 0.33
Nodes (6): createPatient(), createTreatment(), getMe(), json(), localDate(), suffix

### Community 112 - "CycleTableControls.tsx"

Cohesion: 0.11
Nodes (31): filterChipLabel, MedicationList, UserList, cycleColumnFilterCount(), CycleColumnFilters, emptyCycleColumnFilters, matchesCycleColumnFilters(), nextActionLabels (+23 more)

### Community 113 - "patient.ts"

Cohesion: 0.24
Nodes (8): isValidDocument(), birthDateField, birthDateRule(), documentField, documentRule(), patientCreateSchema, patientSchema, todayISO()

### Community 114 - "Impeccable Documenter"

Cohesion: 0.40
Nodes (4): Impeccable Documenter, Input Contract, Output Contract, Workflow

### Community 115 - "react"

Cohesion: 0.05
Nodes (68): Checklist for any new modal, react, AddressMapDialog(), applyCoordinates(), AddressMapValue, componentValue(), DEFAULT_CENTER, fillFromGeocoderResult() (+60 more)

### Community 116 - "Heuristics Scoring Guide"

Cohesion: 0.50
Nodes (4): Heuristics Scoring Guide, Issue Severity (P0–P3), Reference Material, Score Summary

### Community 117 - "CompaniesPage.tsx"

Cohesion: 0.11
Nodes (18): StatusBadge(), columnHeaders, CompaniesPage(), closeForm(), submit(), Company, CompanyFilters, CompanyList (+10 more)

### Community 118 - "CompanyDetailPage.tsx"

Cohesion: 0.12
Nodes (17): CompanyDetailPage, InfoFact(), BehaviorMenu(), BranchList, CompanyDetail, CompanyDetailPage(), activateCompany(), goTo() (+9 more)

### Community 119 - "DeliveryDialog.tsx"

Cohesion: 0.44
Nodes (7): DeliveryDialog(), Pickup, pickupOptions, formatDateOnly(), prescriptionState, todayDateOnly(), todayInputValue()

### Community 120 - "UsersPage.tsx"

Cohesion: 0.13
Nodes (18): distinctOptions(), FilterSelect(), StatusDraftContext, StatusDraftProvider(), useStatusDraft(), EditTreatmentDialog(), BranchesCell(), BranchList (+10 more)

### Community 121 - "LabelPrintDialog.tsx"

Cohesion: 0.33
Nodes (11): LabelDesign, labelDims(), labelElementStyle(), labelElementText(), LabelPrintDialog(), pickDefaultTemplate(), toDesign(), LabelPrint() (+3 more)

### Community 122 - "pipeline.ts"

Cohesion: 0.21
Nodes (14): StagesPage, StagePicker(), columns, isNew(), StagesPage(), boardColumnLabels, columnOfStatus(), defaultStageOfColumn() (+6 more)

### Community 123 - "colorize.md"

Cohesion: 0.25
Nodes (7): Apply at system scale, Audit before choosing, Choose a strategy, Contrast and perception, Live-mode signature params, Verify, Visitor mode

### Community 124 - "Extract Flow"

Cohesion: 0.25
Nodes (7): Extract Flow, Step 1: Discover the Design System, Step 2: Identify Patterns, Step 3: Plan Extraction, Step 4: Extract & Enrich, Step 5: Migrate, Step 6: Document

### Community 125 - "auth-client.ts"

Cohesion: 0.57
Nodes (3): RequireAuth(), AppShellSkeleton(), authClient

### Community 126 - "BoardFilters"

Cohesion: 0.10
Nodes (16): Active-filter chips (outside the dialog), Advanced filter design system, Body: field grid, Checklist for a new advanced-filter panel, Every field gets the same leading-icon badge, Footer, Header, Shared control class (+8 more)

### Community 127 - "WorkspaceSelector"

Cohesion: 0.38
Nodes (5): normalize(), WorkspaceSelector(), activateOrganization(), renderOption(), selectWorkspace()

### Community 128 - "Diagnostic Scan"

Cohesion: 0.33
Nodes (6): 1. Accessibility (A11y), 2. Performance, 3. Theming, 4. Responsive Design, 5. Implementation Integrity (CRITICAL), Diagnostic Scan

### Community 129 - "bolder.md"

Cohesion: 0.33
Nodes (5): Before you finish, Scope is sovereign, The amplification, The skeleton test, Why it reads flat

### Community 130 - "App.tsx"

Cohesion: 0.14
Nodes (15): Existencias, StockPage, ToastContext, ToastContextValue, ToastItem, ToastTone, toneIcons, toneStyles (+7 more)

### Community 131 - "/impeccable hooks"

Cohesion: 0.33
Nodes (6): Constraints, Failure modes, Flow, /impeccable hooks, Routing, Triage findings

### Community 132 - "Visualize: Direction Comps & Asset Production"

Cohesion: 0.33
Nodes (5): After approval: the comp becomes a spec, Generate three compositional options, One approval point, Plates and provenance, Visualize: Direction Comps & Asset Production

### Community 133 - "vite.config.ts"

Cohesion: 0.33
Nodes (4): @tailwindcss/vite@^4.1.16, @vitejs/plugin-react@^5.0.4, @tailwindcss/vite, @vitejs/plugin-react

### Community 134 - "Operate mode depth (and Read notes)"

Cohesion: 0.22
Nodes (9): Color, Components, Layout, Motion, Operate mode depth (and Read notes), Product constraints, Product permissions, The product slop test (+1 more)

### Community 135 - "createPatient.ts"

Cohesion: 0.60
Nodes (4): createPatientFromForm(), buildPatientCreateBody(), PatientCreateResult, PatientFormValues

### Community 136 - "LabelTemplateFormDialog.tsx"

Cohesion: 0.16
Nodes (19): Breakpoints: Content-Driven, Text Overflow & Wrapping, formatInches(), LabelVariablePalette(), BranchList, clamp(), headerControl, LabelTemplateFormDialog() (+11 more)

### Community 137 - "settings.ts"

Cohesion: 0.33
Nodes (5): NoticeTimingFormValues, noticeTimingSchema, ThresholdsFormValues, thresholdsSchema, timeOfDay

### Community 138 - "cn"

Cohesion: 0.09
Nodes (36): @dnd-kit/core@^6.3.1, @dnd-kit/sortable@^10.0.0, @dnd-kit/utilities@^3.2.2, @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities, BranchTag(), DragHandle() (+28 more)

### Community 139 - "Adaptation Strategies"

Cohesion: 0.40
Nodes (5): Adaptation Strategies, Orientation & foldables, Phone → Tablet (iPad / large screens), Platform → platform (iOS ↔ Android), Web → native (porting a website or web app)

### Community 140 - "CycleTable.test.tsx"

Cohesion: 0.40
Nodes (4): Call, card(), pipeline, setup()

### Community 141 - "Impeccable Documenter"

Cohesion: 0.40
Nodes (4): Impeccable Documenter, Input Contract, Output Contract, Workflow

### Community 142 - "Region map"

Cohesion: 0.40
Nodes (4): Containment, Painted material, Region map, What varies independently

### Community 143 - "Persuade and Experience"

Cohesion: 0.50
Nodes (3): Comps, Directions, Persuade and Experience

### Community 144 - "Command guidance"

Cohesion: 0.50
Nodes (3): Command guidance, No-argument routing: the context-aware menu, Workflow questions

## Knowledge Gaps

- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions

_Questions this graph is uniquely positioned to answer:_

- **Why does `components` connect `lucide-react` to `operations.ts`, `vitest`, `BoardPage.tsx`, `createPatient.ts`, `CompanyRelationsPanel.tsx`, `RolesPage.tsx`, `PatientPrintView.tsx`, `AppLayout.tsx`, `DoctorsPage.tsx`, `CompanyForm.tsx`, `api`, `useCan`, `treatments.ts`, `Impeccable Asset Producer`, `lib/menu.ts`, `MedicationAttachments.tsx`, `BranchesPage.tsx`, `MedicationsPage.tsx`, `Scan mode (approach C: auto-extract, then confirm descriptive language)`, `Skeleton`, `IncidentsPage.tsx`, `CompanyActivityPanel.tsx`, `Select`, `HealthConditionsPage.tsx`, `ConsolidatedDashboardPage.tsx`, `MedicalCentersPage.tsx`, `Dialog`, `react`, `CompaniesPage.tsx`, `CompanyDetailPage.tsx`, `DeliveryDialog.tsx`, `UsersPage.tsx`?**
  _High betweenness centrality (0.408) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `Dialog()` (e.g. with `Checklist for any new modal` and `Modal design system`) actually correct?**
  _`Dialog()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **Should `setLiveState` be split into smaller, more focused modules?**
  _Cohesion score 0.08158508158508158 - nodes in this community are weakly interconnected._
- **Why does `Pitfalls` connect `Scan mode (approach C: auto-extract, then confirm descriptive language)` to `lucide-react`?**
  _High betweenness centrality (0.393) - this node is a cross-community bridge._
- **Should `operations.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.045372050816696916 - nodes in this community are weakly interconnected._
- **Why does `init()` connect `initGlobalBar` to `setLiveState`, `syncPageChatFocus`, `new-work.md`, `live.md`, `live-browser.js`, `handleManualEditActivity`, `onAnnotDown`, `Init flow`, `createLiveBrowserDomHelpers`, `connectSSE`?**
  _High betweenness centrality (0.308) - this node is a cross-community bridge._
- **Should `vitest` be split into smaller, more focused modules?**
  _Cohesion score 0.08292682926829269 - nodes in this community are weakly interconnected._
