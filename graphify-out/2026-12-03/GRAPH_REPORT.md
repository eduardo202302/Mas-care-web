# Graph Report - max-care-web  (2026-12-03)

## Corpus Check
- 375 files · ~366,171 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 3, .css 3, .log 3)

## Summary
- 3528 nodes · 11886 edges · 143 communities (137 shown, 6 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 166 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4ca8d3b6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- setLiveState
- documentRefForElement
- PatientPrintView.tsx
- CompanyForm.tsx
- react-router-dom
- AvisosPage.tsx
- LabelTemplateFormDialog.tsx
- Runtime Dependencies
- TypeScript App Config
- CI/CD Pipeline
- package.json
- Component Aliases Config
- TypeScript Node Config
- custom-properties-core.ts
- live-browser.js
- CompanyRelationsPanel.tsx
- board.ts
- Build & Dev Scripts
- LabelEditor
- HealthConditionsPage.tsx
- TypeScript Root Config
- AddressMapPicker.tsx
- react
- TreatmentForm.tsx
- PatientsPage.tsx
- TaskDetailDialog.tsx
- optimize.md
- RouteError.tsx
- connectSSE
- BoardPage.tsx
- NoticeDialog.tsx
- el
- modern-screenshot.umd.js
- syncPageChatFocus
- LabelPrintHost.tsx
- showToast
- SKILL.md
- api
- Dialog
- LabelTemplateFormDialog.tsx
- captureElementToBlob
- live.md
- Design System: MAS CARE
- PatientDoctorsPanel.tsx
- initGlobalBar
- router.tsx
- handleManualEditActivity
- onboard.md
- Impeccable Asset Producer
- CompanyDetailPage.tsx
- The Toolkit
- RolesPage.tsx
- createLiveBrowserDomHelpers
- createLiveBrowserSessionState
- MedicationsPage.tsx
- CycleTableControls.tsx
- actOnAgentTarget
- RoleForm.tsx
- UserForm.tsx
- animate.md
- Handle `generate`
- Generate Report
- PatientForm.tsx
- BranchesPage.tsx
- New visual work
- permissions.ts
- Scan mode (approach C: auto-extract, then confirm descriptive language)
- reports.ts
- DoctorsPage.tsx
- critique.md
- Simplify the Design
- adapt.md
- KanbanBoard.tsx
- Product
- react
- clarify.md
- Nielsen's 10 Heuristics
- vitest
- polish.md
- quieter.md
- onAnnotDown
- MedicalCentersPage.tsx
- Generate Combined Critique Report
- Init flow
- Common Cognitive Load Violations
- iOS platform
- BoardFilters
- Shape
- lucide-react
- xlsx-table.ts
- Android platform
- Generate Report
- Persona-Based Design Testing
- Extract Flow
- Tables & server pagination design system
- BoardCard
- MedicationsPage.tsx
- ConversationDialog.tsx
- Impeccable Finish Reviewer
- Impeccable Manual Edit Applier
- Operate mode depth (and Read notes)
- Cognitive Load Assessment
- Diagnostic Scan
- Impeccable Manual Edit Applier
- live-browser-ignores.js
- BranchForm.tsx
- colorize.md
- Hardening Dimensions
- useCan
- treatments.ts
- eslint.config.js
- Visualize: Direction Comps & Asset Production
- Impeccable Documenter
- doctor.md
- Heuristics Scoring Guide
- CompaniesPage.tsx
- Impeccable Finish Reviewer
- @playwright/test
- phase4.spec.ts
- PatientDetailPage.tsx
- MedicalCenterForm.tsx
- scheduleAcceptCleanup
- SKILL.md
- pipeline.ts
- CycleCardMenu
- MenuItemForm.tsx
- App.tsx
- DoctorForm.tsx
- vite.config.ts
- CycleTable
- phase2-board.spec.ts
- treatmentMutations.ts
- /impeccable hooks
- Responsive Design
- Impeccable Documenter
- cn
- TransferDialog.tsx
- Region map
- ProfilePage.tsx
- dotenv

## God Nodes (most connected - your core abstractions)
1. `api()` - 254 edges
2. `Button` - 221 edges
3. `react` - 158 edges
4. `Dialog()` - 148 edges
5. `lucide-react` - 147 edges
6. `@tanstack/react-query` - 128 edges
7. `cn()` - 127 edges
8. `Select` - 113 edges
9. `useCan()` - 112 edges
10. `ModalSection()` - 94 edges

## Surprising Connections (you probably didn't know these)
- `Filtros` --references--> `q()`  [INFERRED]
  docs/phase2-web.md → .github/skills/impeccable/scripts/modern-screenshot.umd.js
- `Named Rules` --references--> `StatusChip()`  [INFERRED]
  DESIGN.md → src/components/StatusChip.tsx
- `Tablero de ciclos` --references--> `StatusChip()`  [INFERRED]
  docs/phase2-web.md → src/components/StatusChip.tsx
- `Neutral` --references--> `AppLayout()`  [INFERRED]
  DESIGN.md → src/components/layout/AppLayout.tsx
- `Board page layout tweaks that came with this pass` --references--> `AppLayout()`  [INFERRED]
  tablasYPaginacionDesign.md → src/components/layout/AppLayout.tsx

## Import Cycles
- 4-file cycle: `src/features/patients/PatientForm.tsx -> src/features/patients/PatientTreatmentsPanel.tsx -> src/features/treatments/CreateTreatmentDialog.tsx -> src/features/patients/PatientQuickCreateDialog.tsx -> src/features/patients/PatientForm.tsx`
- 4-file cycle: `src/features/patients/PatientForm.tsx -> src/features/patients/PatientTreatmentsPanel.tsx -> src/features/treatments/CreateTreatmentDialog.tsx -> src/features/patients/PatientQuickEditDialog.tsx -> src/features/patients/PatientForm.tsx`
- 5-file cycle: `src/features/patients/PatientForm.tsx -> src/features/patients/PendingRelationPanels.tsx -> src/features/patients/PatientTreatmentsPanel.tsx -> src/features/treatments/CreateTreatmentDialog.tsx -> src/features/patients/PatientQuickCreateDialog.tsx -> src/features/patients/PatientForm.tsx`
- 5-file cycle: `src/features/patients/PatientForm.tsx -> src/features/patients/PendingRelationPanels.tsx -> src/features/patients/PatientTreatmentsPanel.tsx -> src/features/treatments/CreateTreatmentDialog.tsx -> src/features/patients/PatientQuickEditDialog.tsx -> src/features/patients/PatientForm.tsx`

## Communities (143 total, 6 thin omitted)

### Community 0 - "setLiveState"
Cohesion: 0.09
Nodes (67): abortSvelteComponentInjection(), applyEditing(), beginNewLiveConfiguration(), buildLocatorForLeaf(), cancelEditing(), cancelEditingToPicking(), cancelInsertConfigure(), cleanup() (+59 more)

### Community 1 - "documentRefForElement"
Cohesion: 0.06
Nodes (39): addManualContextText(), canRestoreManualEditElement(), collectEditableTextRows(), visit(), collectManualContextPieces(), walk(), contextElementForManualEdit(), copyEditContainerContext() (+31 more)

### Community 2 - "PatientPrintView.tsx"
Cohesion: 0.16
Nodes (15): ActivityHistory(), authorName(), ActivityList, CaregiverList, ConditionLink, DoctorLink, Fields(), PatientPrintView() (+7 more)

### Community 3 - "CompanyForm.tsx"
Cohesion: 0.13
Nodes (21): CompanyForm(), handleLogoFile(), submit(), CompanyTab, imageFileToLogo(), Props, statusLabels, tabs (+13 more)

### Community 4 - "react-router-dom"
Cohesion: 0.08
Nodes (40): Do:, Do's and Don'ts, Don't:, StatusLabel, statusLabels, StatusChip(), styles, CardFact() (+32 more)

### Community 5 - "AvisosPage.tsx"
Cohesion: 0.14
Nodes (21): FilterBarRow(), AssignDialog(), AvisosPage(), channelLabels, contains(), emptyFilters, errorLabels, explainError() (+13 more)

### Community 6 - "LabelTemplateFormDialog.tsx"
Cohesion: 0.17
Nodes (18): formatInches(), labelSizeChoice, LabelVariablePalette(), BranchList, headerControl, LabelTemplateFormDialog(), changeSize(), commitCustomSize() (+10 more)

### Community 7 - "Runtime Dependencies"
Cohesion: 0.07
Nodes (30): dependencies, better-auth@^1.4.5, class-variance-authority@^0.7.1, clsx@^2.1.1, @dnd-kit/core@^6.3.1, @dnd-kit/sortable@^10.0.0, @dnd-kit/utilities@^3.2.2, @googlemaps/js-api-loader@^2.1.3 (+22 more)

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

### Community 13 - "custom-properties-core.ts"
Cohesion: 0.14
Nodes (19): PropertiesPage, Draft, entityLabels, slug(), checkValue(), isDate(), isDateTime(), isEmpty() (+11 more)

### Community 14 - "live-browser.js"
Cohesion: 0.03
Nodes (139): applyGlobalBarLabelState(), applyLiveBarPreference(), applyParamDefaults(), applyParamValue(), applyPlaceholderSizingStyles(), applySavedParamValues(), bindEditBadgeProxy(), bufferToBase64() (+131 more)

### Community 15 - "CompanyRelationsPanel.tsx"
Cohesion: 0.14
Nodes (18): CollapsibleSection(), CompanyContact, CompanyRelationsPanel(), ContactCard(), Deal, DealCard(), DealCreateBody, DealList (+10 more)

### Community 16 - "board.ts"
Cohesion: 0.10
Nodes (26): useToast(), setStockMark(), CycleCloseDialog(), Origin, options, StockMarkDialog(), MedicationList, StockMarkList (+18 more)

### Community 17 - "Build & Dev Scripts"
Cohesion: 0.17
Nodes (12): scripts, build, dev, format, format:check, gen:api, lint, preview (+4 more)

### Community 18 - "LabelEditor"
Cohesion: 0.19
Nodes (17): createElement(), isLabelVariableKey(), nextElementId(), LabelEditor(), addElement(), duplicateSelected(), onElementPointerDown(), onKeyDown() (+9 more)

### Community 19 - "HealthConditionsPage.tsx"
Cohesion: 0.07
Nodes (29): ActiveFilterChips(), TruncatedText(), SearchField(), StatusDraftContext, StatusDraftProvider(), useStatusDraft(), DoctorDetailPage(), ActiveFilter (+21 more)

### Community 22 - "AddressMapPicker.tsx"
Cohesion: 0.27
Nodes (11): AddressMapDialog(), applyCoordinates(), AddressMapPicker(), AddressMapValue, componentValue(), composeAddress(), DEFAULT_CENTER, Draft (+3 more)

### Community 23 - "react"
Cohesion: 0.14
Nodes (17): react, react-dom, defaultTitleStyle, DirtyContext, DialogFooterContext, FormOwnerContext, printDialog(), PrintFrame() (+9 more)

### Community 24 - "TreatmentForm.tsx"
Cohesion: 0.07
Nodes (41): CustomFields(), Cloud(), InfoHint(), MoreBubble(), OverflowTooltip(), ActiveSchedule, CoverageSection(), Eligible (+33 more)

### Community 25 - "PatientsPage.tsx"
Cohesion: 0.09
Nodes (22): CustomPropertyFilter(), AdvancedFilterButton(), activeFilterCount(), ArchivedFilter, archivedOptions, BranchList, columnFilterCount(), columnSortField (+14 more)

### Community 26 - "TaskDetailDialog.tsx"
Cohesion: 0.04
Nodes (90): DashboardPage, TasksPage, BranchFilter(), cardIcons, CycleTasksPanel(), pad(), taskControl, todayStartInput() (+82 more)

### Community 27 - "optimize.md"
Cohesion: 0.14
Nodes (13): Animation Performance, Assess Performance Issues, Core Web Vitals Optimization, Cumulative Layout Shift (CLS < 0.1), Interaction to Next Paint (INP < 200ms), Largest Contentful Paint (LCP < 2.5s), Loading Performance, Network Optimization (+5 more)

### Community 28 - "RouteError.tsx"
Cohesion: 0.53
Nodes (4): chunkErrorHints, getCopy(), isChunkLoadError(), RouteError()

### Community 29 - "connectSSE"
Cohesion: 0.06
Nodes (83): applyPlaceholderDimensions(), applySavedSessionMeta(), buildParamsPanel(), checkpointPayload(), clampVariantIndex(), closedClipPath(), commitAcceptedVariantToDom(), completeParameterGenerationIfReady() (+75 more)

### Community 30 - "BoardPage.tsx"
Cohesion: 0.09
Nodes (41): DateRange, DateRangeFilter(), pad(), Preset, presetRange(), PRESETS, toDateInput(), appendColumnPage() (+33 more)

### Community 31 - "NoticeDialog.tsx"
Cohesion: 0.11
Nodes (36): DateTime12Field(), MINUTES, clock12(), FOLLOW_UP_CHANNELS, FOLLOW_UP_FIELD_LABELS, FOLLOW_UP_FIELDS, FOLLOW_UP_LABELS, followUpBody() (+28 more)

### Community 32 - "el"
Cohesion: 0.07
Nodes (57): actionLabel(), applyConfigureBarChrome(), bindConfigureCountPillTooltip(), bindConfigureInlineControlHover(), bindConfigureModifierPillHover(), buildConfigureActionControl(), buildConfigureCountControl(), buildConfigureRow() (+49 more)

### Community 33 - "modern-screenshot.umd.js"
Cohesion: 0.09
Nodes (55): ae(), be(), bt(), Ce(), s(), Ct(), de(), dt() (+47 more)

### Community 34 - "syncPageChatFocus"
Cohesion: 0.09
Nodes (49): armPageChatForTyping(), attachSteerFocusDebug(), attachSteerFocusGuard(), buildSteerProcessingDots(), buildSteerQueueHint(), clearSteerAwaitTimer(), clearSteerFocusRecoverTimer(), collapsePageChat() (+41 more)

### Community 35 - "LabelPrintHost.tsx"
Cohesion: 0.22
Nodes (16): Listener, listeners, onLabelPrintRequest(), LabelDesign, labelDims(), labelElementStyle(), labelElementText(), LabelPrintDialog() (+8 more)

### Community 36 - "showToast"
Cohesion: 0.09
Nodes (34): abandonForeignSession(), abandonSupersededGo(), applyOriginalAttrsToSvelteAnchor(), clearMountErrorCard(), commitAcceptedSvelteComponentToDom(), componentModuleCandidates(), describeMountFailure(), detectDevServerBase() (+26 more)

### Community 37 - "SKILL.md"
Cohesion: 0.07
Nodes (24): Recommended Actions, Craft (deprecated alias), Apply, Live-mode signature params, Set the spatial thesis, Two isolated assessments, Verify, Visitor mode (+16 more)

### Community 38 - "api"
Cohesion: 0.14
Nodes (21): AutomationRule, AutomationRules(), EnrollAutomationButton(), paramField, rulesQueryKey, useAutomationRules(), AutomationSettings, AutomationSettingsPage() (+13 more)

### Community 39 - "Dialog"
Cohesion: 0.10
Nodes (22): Checklist for any new modal, Modal design system, Other behavior baked into `Dialog`, Structure and exact classes, The component, Dialog(), nativeValue(), normalize() (+14 more)

### Community 40 - "LabelTemplateFormDialog.tsx"
Cohesion: 0.18
Nodes (15): DEFAULT_LABEL_SIZE, EMPTY_VALUE_TEXT, LABEL_SIZES, LABEL_VARIABLE_GROUPS, LABEL_VARIABLE_LABELS, LabelValues, LabelVariableGroup, NewElementInput (+7 more)

### Community 41 - "captureElementToBlob"
Cohesion: 0.14
Nodes (19): averageRgb01(), captureAndEmit(), captureElementFromRenderedAncestor(), captureElementToBlob(), compileShader(), cssColorToRgb01(), dominantRgb01(), findBackdropAncestor() (+11 more)

### Community 42 - "live.md"
Cohesion: 0.07
Nodes (26): Step 1: Parse the request, Step 2: Reuse the page, then start, Step 3: Generate, Step 4: Accept and close, Cleanup, Exit, First-time setup, Handle `accept` (+18 more)

### Community 43 - "Design System: MAS CARE"
Cohesion: 0.08
Nodes (25): Accent / Alert, Buttons, Cards / Containers, Chips, Colors, Components, Design System: MAS CARE, Dialogs (+17 more)

### Community 44 - "PatientDoctorsPanel.tsx"
Cohesion: 0.12
Nodes (34): MultiSelect(), onInputKeyDown(), toggle(), AddConditionDialog(), ConditionLink, ConditionLinkList, ConditionRowContent(), CreateConditionDialog() (+26 more)

### Community 45 - "initGlobalBar"
Cohesion: 0.13
Nodes (24): agentHasWorkInFlight(), agentStatusText(), barPaletteForTheme(), brandMarkSvg(), detectPageTheme(), ensureAgentPollTooltip(), ensureSpinKeyframes(), hideAgentPollTooltip() (+16 more)

### Community 46 - "router.tsx"
Cohesion: 0.06
Nodes (33): NotFoundPage(), RequireRoute(), mockMe(), pacientes, renderAt(), AccessPage, AutomationSettingsPage, AvisosPage (+25 more)

### Community 47 - "handleManualEditActivity"
Cohesion: 0.19
Nodes (24): clearStoredManualApplyState(), fetchPendingCount(), handleManualEditActivity(), hidePendingApplyDock(), manualApplyLoadingText(), manualApplyStateKey(), manualEditEventForCurrentPage(), numberOrNull() (+16 more)

### Community 48 - "onboard.md"
Cohesion: 0.09
Nodes (22): Assess Onboarding Needs, Context Over Ceremony, Contextual Help, Design Onboarding Experiences, Documentation & Help, Empty State Design, Feature Discovery & Adoption, Guided Tours & Walkthroughs (+14 more)

### Community 49 - "Impeccable Asset Producer"
Cohesion: 0.10
Nodes (18): Core Rule, Decision Comps, Impeccable Asset Producer, Input Contract, Output Contract, Review handoff, The job, Act on the receipt (+10 more)

### Community 50 - "CompanyDetailPage.tsx"
Cohesion: 0.05
Nodes (45): CompanyDetailPage, InfoCard(), InfoFact(), ActivityRow(), CompanyActivity, CompanyActivityCreateBody, CompanyActivityList, CompanyActivityPanel() (+37 more)

### Community 51 - "The Toolkit"
Cohesion: 0.10
Nodes (20): Animate complex properties, Assess What "Extraordinary" Means Here, For data-heavy interfaces, For functional UI, For performance-critical UI, For visual/marketing surfaces, Implement with Discipline, Interact with the device (+12 more)

### Community 52 - "RolesPage.tsx"
Cohesion: 0.10
Nodes (32): DataTable(), Pagination(), AdvancedFilterDialog(), distinctOptions(), emptyFilters, kindOptions, roleColumns, RoleDto (+24 more)

### Community 53 - "createLiveBrowserDomHelpers"
Cohesion: 0.16
Nodes (15): createLiveBrowserDomHelpers(), activeElementDeep(), cloneWithoutChrome(), copyTextViaSelection(), cssId(), liveUiRoot(), makeFrozenAnchor(), raiseHitModal() (+7 more)

### Community 54 - "createLiveBrowserSessionState"
Cohesion: 0.19
Nodes (17): createLiveBrowserSessionState(), clearHandled(), clearScrollY(), clearSession(), isHandled(), loadSession(), markHandled(), nextCheckpointRevision() (+9 more)

### Community 55 - "MedicationsPage.tsx"
Cohesion: 0.10
Nodes (34): GaugeProgress(), createMedicationFromForm(), CardOverlay(), isImage(), Item, MedicationAttachments(), addFiles(), RemovingGauge() (+26 more)

### Community 56 - "CycleTableControls.tsx"
Cohesion: 0.16
Nodes (21): actionLabels, BatchAction, BatchBar(), CheckList(), Chip(), Named, SavedViewsBar(), TableFilterPanel() (+13 more)

### Community 57 - "actOnAgentTarget"
Cohesion: 0.29
Nodes (17): actOnAgentTarget(), agentTargetBusyReason(), agentTargetOverlayGone(), agentTargetTaken(), claimAgentTarget(), claimAndActOnAgentTarget(), declineAgentTargetBusy(), declineAgentTargetUnresolvable() (+9 more)

### Community 58 - "RoleForm.tsx"
Cohesion: 0.13
Nodes (16): ExtraPermissionKey, extraPermissionOptions, fullAccess, GrantMap, Props, RoleDto, RoleForm(), RoleSavePayload (+8 more)

### Community 59 - "UserForm.tsx"
Cohesion: 0.12
Nodes (19): react-hook-form, zod, TemplateTestSendDialog(), BranchOption, generatePassword(), generatePin(), Props, RoleOption (+11 more)

### Community 60 - "animate.md"
Cohesion: 0.12
Nodes (14): Accessibility and control, Choose material by meaning, Find the job, Implement to the runtime, Set the motion thesis, Timing and easing, Verify, Visitor mode (+6 more)

### Community 61 - "Handle `generate`"
Cohesion: 0.12
Nodes (16): 1. Read the screenshot (if present), 2. Wrap the element, 3. Load the action's reference, 4. Plan three variants: identity first, then mode, then axes, 5. Apply the freeform prompt (if present), 6. Deliver variants, 7. Parameters (composition-sized, 0-4 per variant), 8. Signal done (+8 more)

### Community 62 - "Generate Report"
Cohesion: 0.13
Nodes (14): 1. Accessibility (A11y), 2. Performance, 3. Theming, 4. Responsive Design, 5. Implementation Integrity (CRITICAL), Audit Health Score, Detailed Findings by Severity, Diagnostic Scan (+6 more)

### Community 63 - "PatientForm.tsx"
Cohesion: 0.09
Nodes (38): registerPurchase(), register(), addressText(), BranchOption, distanceKm(), moreThanOne(), nearestBranch(), normalizeCustom() (+30 more)

### Community 64 - "BranchesPage.tsx"
Cohesion: 0.08
Nodes (35): BranchTag(), Button, PageHeader(), StatusBadge(), StatusToggle(), addressFields, addressText(), addressValues() (+27 more)

### Community 65 - "New visual work"
Cohesion: 0.14
Nodes (14): 1. Decide what is already true, 2. Ask what will change the work, 3. Choose the right amount of invention, 4. Commit the world, 5. Record the decision, 6. Build with full commitment, 7. Inspect and finish, Both paths (+6 more)

### Community 66 - "permissions.ts"
Cohesion: 0.07
Nodes (45): BranchList, ClientRegistrationPage(), DoctorPickerList, MedicationList, ResponsibleSlot(), PurchaseTypeSelect(), addDaysTo(), applyRemainingStock() (+37 more)

### Community 67 - "Scan mode (approach C: auto-extract, then confirm descriptive language)"
Cohesion: 0.08
Nodes (23): Component translation rules, Narrative mapping, Pitfalls, Scan mode (approach C: auto-extract, then confirm descriptive language), Schema, Seed mode, Step 1: Find the design assets, Step 1: Route through new-work's workshop (+15 more)

### Community 68 - "reports.ts"
Cohesion: 0.07
Nodes (64): recharts, ReportsIndexPage, EmptyState(), HistoryResponse, HistoryRow, STAGES, useDebounced(), DefinitionHelp() (+56 more)

### Community 69 - "DoctorsPage.tsx"
Cohesion: 0.08
Nodes (35): RowActions(), ActiveFilterChip, distinctOptions(), filterControlClass, FilterField(), FilterFieldIcon(), FilterSelect(), ActiveFilter (+27 more)

### Community 70 - "critique.md"
Cohesion: 0.17
Nodes (11): Action Summary, Ask the User, Assessment A: Design Review, Assessment B: Detector + Browser Evidence, Assessment Orchestration, Deliver the Report, Hard Invariants, Persist the Snapshot (+3 more)

### Community 71 - "Simplify the Design"
Cohesion: 0.17
Nodes (11): Assess Current State, Code Simplification, Content Simplification, Document Removed Complexity, Information Architecture, Interaction Simplification, Layout Simplification, Plan Simplification (+3 more)

### Community 72 - "adapt.md"
Cohesion: 0.11
Nodes (16): Assess Adaptation Challenge, Desktop Adaptation (Mobile → Desktop), Email Adaptation (Web → Email), Mobile Adaptation (Desktop → Mobile), Adaptation Strategies, Assess Adaptation Challenge, Implement & Verify, Orientation & foldables (+8 more)

### Community 73 - "KanbanBoard.tsx"
Cohesion: 0.21
Nodes (9): DragHandle(), DragHandleProps, KanbanBoard(), columnFor(), handleDragEnd(), KanbanColumn, KanbanColumnView(), KanbanMove (+1 more)

### Community 74 - "Product"
Cohesion: 0.17
Nodes (11): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product (+3 more)

### Community 75 - "react"
Cohesion: 0.11
Nodes (27): react-router-dom, Props, PasswordField, Props, AccessPage(), submit(), AuthFrame(), readRememberedEmail() (+19 more)

### Community 76 - "clarify.md"
Cohesion: 0.18
Nodes (10): Actions and navigation, Audit the language, Errors and permissions, Forms, Help and instructional text, Loading, empty, and success states, Rewrite by function, Set the message hierarchy (+2 more)

### Community 77 - "Nielsen's 10 Heuristics"
Cohesion: 0.18
Nodes (11): 10. Help and Documentation, 1. Visibility of System Status, 2. Match Between System and Real World, 3. User Control and Freedom, 4. Consistency and Standards, 5. Error Prevention, 6. Recognition Rather Than Recall, 7. Flexibility and Efficiency of Use (+3 more)

### Community 78 - "vitest"
Cohesion: 0.14
Nodes (13): @testing-library/react, @testing-library/user-event, vitest, counts, row, Call, row(), setup() (+5 more)

### Community 79 - "polish.md"
Cohesion: 0.18
Nodes (10): 1. Establish the system, 2. Gather the evidence, 3. Triage, 4. Polish the whole path, 5. Verify and finish, Color, imagery, and icons, Content and code, Flow and hierarchy (+2 more)

### Community 80 - "quieter.md"
Cohesion: 0.18
Nodes (10): Assess Current State, Color Refinement, Composition Refinement, Motion Reduction, Plan Refinement, Refine the Design, Simplification, Verify Quality (+2 more)

### Community 81 - "onAnnotDown"
Cohesion: 0.24
Nodes (15): beginEditPin(), buildAnnotationsForCapture(), buildPinElement(), cancelEditingPin(), finalizeEditingPin(), initAnnotOverlay(), localCoords(), onAnnotDown() (+7 more)

### Community 82 - "MedicalCentersPage.tsx"
Cohesion: 0.14
Nodes (13): ConfirmDialog(), PurgeDialog(), ActiveFilter, activeLabels, addressText(), CenterFilters, centerTypeOptions, emptyFilters (+5 more)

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

### Community 88 - "BoardFilters"
Cohesion: 0.09
Nodes (20): Active-filter chips (outside the dialog), Advanced filter design system, Body: field grid, Checklist for a new advanced-filter panel, Every field gets the same leading-icon badge, Footer, Header, Shared control class (+12 more)

### Community 89 - "Shape"
Cohesion: 0.22
Nodes (8): Cadence, Confirm and stop, Phase 1: Discovery interview, Phase 2: Resolve the design direction, Phase 3: Write the brief, Round 1: purpose, people, and outcome, Round 2: material, behavior, and boundaries, Shape

### Community 90 - "lucide-react"
Cohesion: 0.06
Nodes (47): lucide-react, @tanstack/react-query, DoctorDetailPage, ThresholdsPage, ActivityList, Option, OrganizationList, BranchRow (+39 more)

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

### Community 95 - "Extract Flow"
Cohesion: 0.25
Nodes (7): Extract Flow, Step 1: Discover the Design System, Step 2: Identify Patterns, Step 3: Plan Extraction, Step 4: Extract & Enrich, Step 5: Migrate, Step 6: Document

### Community 96 - "Tables & server pagination design system"
Cohesion: 0.22
Nodes (8): Board page layout tweaks that came with this pass, Branch-first ordering, Checklist for a new server-paged table, Footer layout: pagination left, page-size right, Frontend: `useQuery` with `page`/`rows` state, not `useInfiniteQuery`, Pagination contract (page + rows, not cursors), Tables & server pagination design system, Where the footer lives

### Community 97 - "BoardCard"
Cohesion: 0.10
Nodes (19): Accesibilidad, Cambios de API necesarios, Existencias, Fase 2 web · Tablero Kanban y existencias, Filtros, Nota de rendimiento (revisión manual), Permisos en UI (`useCan`), Puerta de salida (+11 more)

### Community 98 - "MedicationsPage.tsx"
Cohesion: 0.12
Nodes (21): createDialogHeader(), attachmentsFailedMessage(), MedicationForm(), printMedication(), MedicationPatientsDialog(), MedicationQuickCreateDialog(), ArchivedFilter, archivedOptions (+13 more)

### Community 99 - "ConversationDialog.tsx"
Cohesion: 0.20
Nodes (7): buttonLabels, channelLabels, ConversationDialog(), Item, Page, statusLabels, Call

### Community 100 - "Impeccable Finish Reviewer"
Cohesion: 0.29
Nodes (6): Checks, in order, Disposition, Impeccable Finish Reviewer, Input Contract, Output Contract, Verdict Pass

### Community 101 - "Impeccable Manual Edit Applier"
Cohesion: 0.29
Nodes (6): Checks, Entry Atomicity, Impeccable Manual Edit Applier, Input Contract, Output Contract, Workflow

### Community 102 - "Operate mode depth (and Read notes)"
Cohesion: 0.22
Nodes (9): Color, Components, Layout, Motion, Operate mode depth (and Read notes), Product constraints, Product permissions, The product slop test (+1 more)

### Community 103 - "Cognitive Load Assessment"
Cohesion: 0.29
Nodes (7): Cognitive Load Assessment, Cognitive Load Checklist, Extraneous Load: Bad Design, Germane Load: Learning Effort, Intrinsic Load: The Task Itself, The Working Memory Rule, Three Types of Cognitive Load

### Community 104 - "Diagnostic Scan"
Cohesion: 0.33
Nodes (6): 1. Accessibility (VoiceOver / TalkBack), 2. Performance, 3. Appearance & Theming, 4. Platform Conformance (CRITICAL), 5. Adaptivity, Diagnostic Scan

### Community 105 - "Impeccable Manual Edit Applier"
Cohesion: 0.29
Nodes (6): Checks, Entry Atomicity, Impeccable Manual Edit Applier, Input Contract, Output Contract, Workflow

### Community 106 - "live-browser-ignores.js"
Cohesion: 0.52
Nodes (6): globToRegex(), matchesScope(), normalizeIgnoreRule(), normalizeIgnoreValue(), pageCandidates(), resolveDetectIgnores()

### Community 107 - "BranchForm.tsx"
Cohesion: 0.10
Nodes (24): TabItem, Tabs(), allKeys, MINUTES, Period, TimeCell(), TimeOfDay(), weekdayKeys (+16 more)

### Community 108 - "colorize.md"
Cohesion: 0.25
Nodes (7): Apply at system scale, Audit before choosing, Choose a strategy, Contrast and perception, Live-mode signature params, Verify, Visitor mode

### Community 109 - "Hardening Dimensions"
Cohesion: 0.18
Nodes (10): Accessibility Resilience, Assess Hardening Needs, Edge Cases & Boundary Conditions, Error Handling, Hardening Dimensions, Input Validation & Sanitization, Internationalization (i18n), Performance Resilience (+2 more)

### Community 110 - "useCan"
Cohesion: 0.10
Nodes (31): API_URL, ExportButton(), ExportEntity, ExportFilters, Format, BranchList, TableToolbarActions(), BranchList (+23 more)

### Community 111 - "treatments.ts"
Cohesion: 0.05
Nodes (69): CardDose, CardExtra, Column, columns, doseText(), extraOf(), MyCreatedCyclesTable(), printHeaders (+61 more)

### Community 112 - "eslint.config.js"
Cohesion: 0.15
Nodes (12): eslint-config-prettier@^10.1.8, @eslint/js@^9.39.1, eslint-plugin-react-hooks@^5.2.0, eslint-plugin-react-refresh@^0.4.24, globals@^16.5.0, typescript-eslint@^8.46.3, eslint-config-prettier, @eslint/js (+4 more)

### Community 113 - "Visualize: Direction Comps & Asset Production"
Cohesion: 0.33
Nodes (5): After approval: the comp becomes a spec, Generate three compositional options, One approval point, Plates and provenance, Visualize: Direction Comps & Asset Production

### Community 114 - "Impeccable Documenter"
Cohesion: 0.40
Nodes (4): Impeccable Documenter, Input Contract, Output Contract, Workflow

### Community 115 - "doctor.md"
Cohesion: 0.25
Nodes (7): Monorepo notes, Opting out of the boot check, Step 1: Run the pass, Step 2: Act by severity, Step 3: Deprecated fields are binding, Step 4: Do not overclaim on truth drift, What this owns, and what it does not

### Community 116 - "Heuristics Scoring Guide"
Cohesion: 0.50
Nodes (4): Heuristics Scoring Guide, Issue Severity (P0–P3), Reference Material, Score Summary

### Community 117 - "CompaniesPage.tsx"
Cohesion: 0.12
Nodes (18): columnHeaders, CompaniesPage(), closeForm(), submit(), Company, CompanyFilters, CompanyList, CompanyQuery (+10 more)

### Community 118 - "Impeccable Finish Reviewer"
Cohesion: 0.29
Nodes (6): Checks, in order, Disposition, Impeccable Finish Reviewer, Input Contract, Output Contract, Verdict Pass

### Community 119 - "@playwright/test"
Cohesion: 0.20
Nodes (5): suffix, suffix, suffix, @playwright/test@^1.56.1, @playwright/test

### Community 120 - "phase4.spec.ts"
Cohesion: 0.21
Nodes (8): ensureLimitedRole(), LimitedRole, names, permissions, createUser(), getMe(), json(), suffix

### Community 121 - "PatientDetailPage.tsx"
Cohesion: 0.05
Nodes (71): Ampliaciones recientes, customPropertyGroups(), CustomValuesView(), Field(), toLocalInput(), Entity, Field, FIELDS (+63 more)

### Community 122 - "MedicalCenterForm.tsx"
Cohesion: 0.30
Nodes (7): isValidRnc(), maskRncInput(), RNC_INPUT_MAX_LENGTH, MedicalCenterFormValues, medicalCenterSchema, medicalCenterTypeLabels, medicalCenterTypes

### Community 123 - "scheduleAcceptCleanup"
Cohesion: 0.31
Nodes (11): acceptedDomAlreadyClean(), clearHandledWrapperReloadStamp(), deferredRecoverySuperseded(), ensureAcceptedDomClean(), findAcceptedRuntimeWrappers(), handledWrapperReloadKey(), reloadAfterMissingAcceptedDom(), restoreAcceptedDomFromSnapshot() (+3 more)

### Community 124 - "SKILL.md"
Cohesion: 0.10
Nodes (15): Before you finish, Scope is sovereign, The amplification, The skeleton test, Why it reads flat, Craft floor, Refuse, Verify (+7 more)

### Community 125 - "pipeline.ts"
Cohesion: 0.39
Nodes (7): columnOfStatus(), defaultStageOfColumn(), effectiveStage(), Pipeline, pipelineQueryKey, PipelineStage, stagesOfColumn()

### Community 127 - "MenuItemForm.tsx"
Cohesion: 0.28
Nodes (7): emptyValues, ParentOption, Props, SelectField(), menuIcons, menuItemFormSchema, MenuItemFormValues

### Community 128 - "App.tsx"
Cohesion: 0.15
Nodes (15): App(), router, ToastContext, ToastContextValue, ToastItem, ToastProvider(), ToastTone, toneIcons (+7 more)

### Community 129 - "DoctorForm.tsx"
Cohesion: 0.10
Nodes (27): Grouping content with `ModalSection`, @hookform/resolvers, FormFields(), FormFooter(), useStatusDraftChanged(), Props, AddButton(), DoctorForm() (+19 more)

### Community 130 - "vite.config.ts"
Cohesion: 0.33
Nodes (4): @tailwindcss/vite@^4.1.16, @vitejs/plugin-react@^5.0.4, @tailwindcss/vite, @vitejs/plugin-react

### Community 131 - "CycleTable"
Cohesion: 0.12
Nodes (26): filterChipLabel, MedicationList, UserList, CycleColumnFilters, emptyCycleColumnFilters, matchesCycleColumnFilters(), nextActionLabels, norm() (+18 more)

### Community 132 - "phase2-board.spec.ts"
Cohesion: 0.33
Nodes (6): createPatient(), createTreatment(), getMe(), json(), localDate(), suffix

### Community 133 - "treatmentMutations.ts"
Cohesion: 0.53
Nodes (5): AFFECTED_QUERIES, invalidateTreatmentQueries(), setTreatmentActive(), useTreatmentActiveToggle(), useTreatmentPurge()

### Community 134 - "/impeccable hooks"
Cohesion: 0.29
Nodes (7): Constraints, Failure modes, Flow, /impeccable hooks, Routing, Triage findings, reset()

### Community 135 - "Responsive Design"
Cohesion: 0.11
Nodes (18): Breakpoints: Content-Driven, Content Adaptation, Detect Input Method, Not Just Screen Size, Implement Adaptations, Layout Adaptation Patterns, Layout Adaptation Techniques, Mobile-First: Write It Right, Navigation Adaptation (+10 more)

### Community 136 - "Impeccable Documenter"
Cohesion: 0.40
Nodes (4): Impeccable Documenter, Input Contract, Output Contract, Workflow

### Community 137 - "cn"
Cohesion: 0.10
Nodes (39): AppLayout(), linkClass(), SidebarGroup(), SidebarLink(), SidebarNav(), normalize(), WorkspaceSelector(), activateOrganization() (+31 more)

### Community 138 - "TransferDialog.tsx"
Cohesion: 0.15
Nodes (15): Branch, TransferDialog(), newIdempotencyKey(), GlobalTransferList, isTransferPending(), PatientTransferList, Transfer, TransferGlobalRow (+7 more)

### Community 139 - "Region map"
Cohesion: 0.40
Nodes (4): Containment, Painted material, Region map, What varies independently

### Community 142 - "ProfilePage.tsx"
Cohesion: 0.17
Nodes (11): RequireAuth(), ProfilePage, ChangePassword(), Profile, ProfilePage(), baseProfile, changePassword, sendVerificationEmail (+3 more)

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `components` connect `lucide-react` to `DoctorForm.tsx`, `CompanyForm.tsx`, `react-router-dom`, `cn`, `TransferDialog.tsx`, `CompanyRelationsPanel.tsx`, `board.ts`, `HealthConditionsPage.tsx`, `TreatmentForm.tsx`, `PatientsPage.tsx`, `TaskDetailDialog.tsx`, `BoardPage.tsx`, `api`, `PatientDoctorsPanel.tsx`, `Impeccable Asset Producer`, `CompanyDetailPage.tsx`, `RolesPage.tsx`, `MedicationsPage.tsx`, `RoleForm.tsx`, `PatientForm.tsx`, `BranchesPage.tsx`, `permissions.ts`, `Scan mode (approach C: auto-extract, then confirm descriptive language)`, `reports.ts`, `DoctorsPage.tsx`, `MedicalCentersPage.tsx`, `MedicationsPage.tsx`, `treatments.ts`, `CompaniesPage.tsx`, `PatientDetailPage.tsx`, `MedicalCenterForm.tsx`?**
  _High betweenness centrality (0.409) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `Dialog()` (e.g. with `Checklist for any new modal` and `Modal design system`) actually correct?**
  _`Dialog()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **Should `setLiveState` be split into smaller, more focused modules?**
  _Cohesion score 0.09226594301221167 - nodes in this community are weakly interconnected._
- **Why does `Pitfalls` connect `Scan mode (approach C: auto-extract, then confirm descriptive language)` to `lucide-react`?**
  _High betweenness centrality (0.387) - this node is a cross-community bridge._
- **Should `documentRefForElement` be split into smaller, more focused modules?**
  _Cohesion score 0.0620782726045884 - nodes in this community are weakly interconnected._
- **Why does `init()` connect `setLiveState` to `el`, `syncPageChatFocus`, `live.md`, `initGlobalBar`, `live-browser.js`, `handleManualEditActivity`, `onAnnotDown`, `doctor.md`, `Init flow`, `SKILL.md`, `connectSSE`?**
  _High betweenness centrality (0.299) - this node is a cross-community bridge._
- **Should `CompanyForm.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12807881773399016 - nodes in this community are weakly interconnected._