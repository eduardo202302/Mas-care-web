# Graph Report - max-care-web  (2026-12-03)

## Corpus Check
- 374 files · ~365,374 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 3, .css 3, .log 3)

## Summary
- 3521 nodes · 11844 edges · 140 communities (134 shown, 6 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 165 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `80fc63ec`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- setLiveState
- documentRefForElement
- operations.ts
- DoseFrequencyRow.tsx
- Select
- CompanyForm.test.tsx
- DoctorsPage.tsx
- Runtime Dependencies
- TypeScript App Config
- CI/CD Pipeline
- package.json
- Component Aliases Config
- TypeScript Node Config
- PropertiesPage.tsx
- live-browser.js
- CompanyRelationsPanel.tsx
- CycleCard.tsx
- Build & Dev Scripts
- LabelEditor
- AvisosPage.tsx
- TypeScript Root Config
- MedicationForm.tsx
- PatientPrintView.tsx
- lucide-react
- PatientsPage.tsx
- TaskDetailDialog.tsx
- optimize.md
- lib/menu.ts
- connectSSE
- BoardPage.tsx
- NoticeDialog.tsx
- el
- modern-screenshot.umd.js
- syncPageChatFocus
- WeeklyScheduleEditor.tsx
- showToast
- SKILL.md
- PatientForm.tsx
- Dialog
- LabelTemplateFormDialog.tsx
- captureElementToBlob
- live.md
- Design System: MAS CARE
- PatientForm.tsx
- initGlobalBar
- router.tsx
- handleManualEditActivity
- onboard.md
- Impeccable Asset Producer
- CompanyDetailPage.tsx
- The Toolkit
- reports.ts
- createLiveBrowserDomHelpers
- createLiveBrowserSessionState
- api-types.ts
- CycleTableControls.tsx
- actOnAgentTarget
- HealthConditionsPage.tsx
- ConsolidatedDashboardPage.tsx
- animate.md
- Handle `generate`
- Generate Report
- useUiStore
- BranchesPage.tsx
- New visual work
- usePurchaseRegistration.tsx
- Scan mode (approach C: auto-extract, then confirm descriptive language)
- reports.ts
- UsersPage.tsx
- critique.md
- Simplify the Design
- Hardening Dimensions
- KanbanBoard.tsx
- Product
- react
- clarify.md
- Nielsen's 10 Heuristics
- MenuPage.tsx
- polish.md
- quieter.md
- onAnnotDown
- MedicationsPage.tsx
- Generate Combined Critique Report
- Init flow
- Common Cognitive Load Violations
- iOS platform
- BoardFilters
- Shape
- FormActions
- xlsx-table.ts
- Android platform
- Generate Report
- Persona-Based Design Testing
- SKILL.md
- Tables & server pagination design system
- TaskDetailDialog
- api
- treatments.ts
- Impeccable Finish Reviewer
- Impeccable Manual Edit Applier
- Responsive Design
- Cognitive Load Assessment
- NewCycleDialog.tsx
- Impeccable Manual Edit Applier
- live-browser-ignores.js
- DoctorForm.tsx
- MenuPermissionTree.tsx
- phase2-board.spec.ts
- TextAreaField
- TreatmentForm.tsx
- doctor.md
- ActivityHistory.tsx
- Impeccable Documenter
- TasksPage.tsx
- Heuristics Scoring Guide
- CompaniesPage.tsx
- Impeccable Finish Reviewer
- pipeline.ts
- phase2-board.spec.ts
- PatientDetailPage.tsx
- MyCreatedCyclesTable.tsx
- scheduleAcceptCleanup
- Operate mode depth (and Read notes)
- WorkspaceSelector.tsx
- /impeccable hooks
- Impeccable Documenter
- App.tsx
- DoctorDetailPage.tsx
- vite.config.ts
- CycleTable.test.tsx
- draft
- CompanyForm.tsx
- MenuOrderTable.tsx
- DashboardPage.test.tsx
- Region map
- Persuade and Experience
- dotenv

## God Nodes (most connected - your core abstractions)
1. `api()` - 252 edges
2. `Button` - 219 edges
3. `react` - 157 edges
4. `lucide-react` - 146 edges
5. `Dialog()` - 146 edges
6. `@tanstack/react-query` - 127 edges
7. `cn()` - 127 edges
8. `Select` - 113 edges
9. `useCan()` - 110 edges
10. `ModalSection()` - 94 edges

## Surprising Connections (you probably didn't know these)
- `Do:` --references--> `StatusChip()`  [INFERRED]
  DESIGN.md → src/components/StatusChip.tsx
- `Don't:` --references--> `StatusChip()`  [INFERRED]
  DESIGN.md → src/components/StatusChip.tsx
- `Named Rules` --references--> `StatusChip()`  [INFERRED]
  DESIGN.md → src/components/StatusChip.tsx
- `Tablero de ciclos` --references--> `StatusChip()`  [INFERRED]
  docs/phase2-web.md → src/components/StatusChip.tsx
- `Neutral` --references--> `AppLayout()`  [INFERRED]
  DESIGN.md → src/components/layout/AppLayout.tsx

## Import Cycles
- 4-file cycle: `src/features/patients/PatientForm.tsx -> src/features/patients/PatientTreatmentsPanel.tsx -> src/features/treatments/CreateTreatmentDialog.tsx -> src/features/patients/PatientQuickCreateDialog.tsx -> src/features/patients/PatientForm.tsx`
- 4-file cycle: `src/features/patients/PatientForm.tsx -> src/features/patients/PatientTreatmentsPanel.tsx -> src/features/treatments/CreateTreatmentDialog.tsx -> src/features/patients/PatientQuickEditDialog.tsx -> src/features/patients/PatientForm.tsx`
- 5-file cycle: `src/features/patients/PatientForm.tsx -> src/features/patients/PendingRelationPanels.tsx -> src/features/patients/PatientTreatmentsPanel.tsx -> src/features/treatments/CreateTreatmentDialog.tsx -> src/features/patients/PatientQuickCreateDialog.tsx -> src/features/patients/PatientForm.tsx`
- 5-file cycle: `src/features/patients/PatientForm.tsx -> src/features/patients/PendingRelationPanels.tsx -> src/features/patients/PatientTreatmentsPanel.tsx -> src/features/treatments/CreateTreatmentDialog.tsx -> src/features/patients/PatientQuickEditDialog.tsx -> src/features/patients/PatientForm.tsx`

## Communities (140 total, 6 thin omitted)

### Community 0 - "setLiveState"
Cohesion: 0.09
Nodes (67): abortSvelteComponentInjection(), applyEditing(), beginNewLiveConfiguration(), buildLocatorForLeaf(), cancelEditing(), cancelEditingToPicking(), cancelInsertConfigure(), cleanup() (+59 more)

### Community 1 - "documentRefForElement"
Cohesion: 0.06
Nodes (39): addManualContextText(), canRestoreManualEditElement(), collectEditableTextRows(), visit(), collectManualContextPieces(), walk(), contextElementForManualEdit(), copyEditContainerContext() (+31 more)

### Community 2 - "operations.ts"
Cohesion: 0.06
Nodes (39): DashboardPage, cardIcons, activityLabelFor(), activityLabels, autoImportMapping(), DashboardCardKey, dashboardCardKeys, dashboardCardMeta (+31 more)

### Community 3 - "DoseFrequencyRow.tsx"
Cohesion: 0.16
Nodes (17): DateTime12Field(), MINUTES, decode(), DoseFrequencyRow(), encode(), MINUTES, TimePicker12h(), DAY_PRESETS (+9 more)

### Community 4 - "Select"
Cohesion: 0.11
Nodes (32): TransfersPage, DataTable(), Pagination(), nativeValue(), normalize(), Option, PanelPosition, Props (+24 more)

### Community 5 - "CompanyForm.test.tsx"
Cohesion: 0.20
Nodes (10): AvisosPage(), Call, row(), setup(), branches, renderForm(), roles, UserCreateValues (+2 more)

### Community 6 - "DoctorsPage.tsx"
Cohesion: 0.11
Nodes (19): DoctorsPage, Cloud(), MoreBubble(), OverflowTooltip(), TruncatedText(), Fact(), ActiveFilter, activeOptions (+11 more)

### Community 7 - "Runtime Dependencies"
Cohesion: 0.08
Nodes (24): dependencies, better-auth@^1.4.5, class-variance-authority@^0.7.1, clsx@^2.1.1, @googlemaps/js-api-loader@^2.1.3, graphify@^1.0.0, @hookform/resolvers@^5.2.2, lucide-react@^0.552.0 (+16 more)

### Community 8 - "TypeScript App Config"
Cohesion: 0.09
Nodes (22): compilerOptions, allowImportingTsExtensions, baseUrl, jsx, lib, module, moduleDetection, moduleResolution (+14 more)

### Community 9 - "CI/CD Pipeline"
Cohesion: 0.12
Nodes (15): jobs, verify, name, run, uses, with, True, pull_request (+7 more)

### Community 10 - "package.json"
Cohesion: 0.06
Nodes (47): devDependencies, eslint@^9.39.1, eslint-config-prettier@^10.1.8, @eslint/js@^9.39.1, eslint-plugin-react-hooks@^5.2.0, eslint-plugin-react-refresh@^0.4.24, globals@^16.5.0, jsdom@^27.1.0 (+39 more)

### Community 11 - "Component Aliases Config"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 12 - "TypeScript Node Config"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, lib, module, moduleDetection, moduleResolution, noEmit, noFallthroughCasesInSwitch (+9 more)

### Community 13 - "PropertiesPage.tsx"
Cohesion: 0.17
Nodes (13): checkValue(), isDate(), isDateTime(), PropertyDef, propertyEntities, PropertyEntity, propertyKeyPattern, PropertyType (+5 more)

### Community 14 - "live-browser.js"
Cohesion: 0.03
Nodes (139): applyGlobalBarLabelState(), applyLiveBarPreference(), applyParamDefaults(), applyParamValue(), applyPlaceholderSizingStyles(), applySavedParamValues(), bindEditBadgeProxy(), bufferToBase64() (+131 more)

### Community 15 - "CompanyRelationsPanel.tsx"
Cohesion: 0.12
Nodes (21): CollapsibleSection(), CompanyContact, CompanyRelationsPanel(), ContactCard(), Deal, DealCard(), DealCreateBody, DealCreateForm() (+13 more)

### Community 16 - "CycleCard.tsx"
Cohesion: 0.08
Nodes (25): DragHandle(), CardFact(), CycleCard(), CycleCardMenu(), MenuButton(), BoardCard, BoardColumnData, BoardColumnKey (+17 more)

### Community 17 - "Build & Dev Scripts"
Cohesion: 0.17
Nodes (12): scripts, build, dev, format, format:check, gen:api, lint, preview (+4 more)

### Community 18 - "LabelEditor"
Cohesion: 0.19
Nodes (17): createElement(), isLabelVariableKey(), nextElementId(), LabelEditor(), addElement(), duplicateSelected(), onElementPointerDown(), onKeyDown() (+9 more)

### Community 19 - "AvisosPage.tsx"
Cohesion: 0.13
Nodes (20): AvisosPage, AdvancedFilterDialog(), channelLabels, contains(), emptyFilters, errorLabels, explainError(), localDay() (+12 more)

### Community 22 - "MedicationForm.tsx"
Cohesion: 0.09
Nodes (25): FormFields(), FormFooter(), MedicationForm(), MedicationOptionsDialog(), remove(), resetForm(), submit(), MedicationOptionTable() (+17 more)

### Community 23 - "PatientPrintView.tsx"
Cohesion: 0.10
Nodes (24): printDialog(), PrintFrame(), PrintHeader(), ActivityList, CaregiverList, ConditionLink, DoctorLink, Fields() (+16 more)

### Community 24 - "lucide-react"
Cohesion: 0.07
Nodes (35): lucide-react, react-dom, API_URL, Format, Entity, Field, FIELDS, Preview (+27 more)

### Community 25 - "PatientsPage.tsx"
Cohesion: 0.09
Nodes (22): react-router-dom, PatientsPage, activeFilterCount(), ArchivedFilter, archivedOptions, BranchList, columnFilterCount(), columnSortField (+14 more)

### Community 26 - "TaskDetailDialog.tsx"
Cohesion: 0.13
Nodes (21): pad(), taskControl, todayStartInput(), toLocalInput(), Draft, FollowTab, PatientList, UserList (+13 more)

### Community 27 - "optimize.md"
Cohesion: 0.14
Nodes (13): Animation Performance, Assess Performance Issues, Core Web Vitals Optimization, Cumulative Layout Shift (CLS < 0.1), Interaction to Next Paint (INP < 200ms), Largest Contentful Paint (LCP < 2.5s), Loading Performance, Network Optimization (+5 more)

### Community 28 - "lib/menu.ts"
Cohesion: 0.17
Nodes (12): RoleSavePayload, catalog, alwaysAllowedPaths, buildMenuTree(), byOrder(), isPathAllowed(), matches(), MeMenuItem (+4 more)

### Community 29 - "connectSSE"
Cohesion: 0.06
Nodes (83): applyPlaceholderDimensions(), applySavedSessionMeta(), buildParamsPanel(), checkpointPayload(), clampVariantIndex(), closedClipPath(), commitAcceptedVariantToDom(), completeParameterGenerationIfReady() (+75 more)

### Community 30 - "BoardPage.tsx"
Cohesion: 0.11
Nodes (35): DateRange, DateRangeFilter(), pad(), Preset, presetRange(), PRESETS, toDateInput(), appendColumnPage() (+27 more)

### Community 31 - "NoticeDialog.tsx"
Cohesion: 0.13
Nodes (28): clock12(), FOLLOW_UP_CHANNELS, FOLLOW_UP_FIELD_LABELS, FOLLOW_UP_FIELDS, FOLLOW_UP_LABELS, followUpBody(), FollowUpChannel, followUpDefaults() (+20 more)

### Community 32 - "el"
Cohesion: 0.07
Nodes (57): actionLabel(), applyConfigureBarChrome(), bindConfigureCountPillTooltip(), bindConfigureInlineControlHover(), bindConfigureModifierPillHover(), buildConfigureActionControl(), buildConfigureCountControl(), buildConfigureRow() (+49 more)

### Community 33 - "modern-screenshot.umd.js"
Cohesion: 0.05
Nodes (74): Accesibilidad, Cambios de API necesarios, Existencias, Fase 2 web · Tablero Kanban y existencias, Filtros, Nota de rendimiento (revisión manual), Permisos en UI (`useCan`), Puerta de salida (+66 more)

### Community 34 - "syncPageChatFocus"
Cohesion: 0.09
Nodes (49): armPageChatForTyping(), attachSteerFocusDebug(), attachSteerFocusGuard(), buildSteerProcessingDots(), buildSteerQueueHint(), clearSteerAwaitTimer(), clearSteerFocusRecoverTimer(), collapsePageChat() (+41 more)

### Community 35 - "WeeklyScheduleEditor.tsx"
Cohesion: 0.17
Nodes (15): allKeys, MINUTES, Period, TimeCell(), TimeOfDay(), weekdayKeys, WeeklyScheduleEditor(), DaySchedule (+7 more)

### Community 36 - "showToast"
Cohesion: 0.09
Nodes (34): abandonForeignSession(), abandonSupersededGo(), applyOriginalAttrsToSvelteAnchor(), clearMountErrorCard(), commitAcceptedSvelteComponentToDom(), componentModuleCandidates(), describeMountFailure(), detectDevServerBase() (+26 more)

### Community 37 - "SKILL.md"
Cohesion: 0.06
Nodes (32): 1. Accessibility (VoiceOver / TalkBack), 2. Performance, 3. Appearance & Theming, 4. Platform Conformance (CRITICAL), 5. Adaptivity, Diagnostic Scan, Recommended Actions, Craft (deprecated alias) (+24 more)

### Community 38 - "PatientForm.tsx"
Cohesion: 0.09
Nodes (37): addressText(), BranchOption, distanceKm(), moreThanOne(), nearestBranch(), normalizeCustom(), PatientForm(), commitPending() (+29 more)

### Community 39 - "Dialog"
Cohesion: 0.05
Nodes (40): Checklist for any new modal, Grouping content with `ModalSection`, Modal design system, Other behavior baked into `Dialog`, Structure and exact classes, The component, Active-filter chips (outside the dialog), Advanced filter design system (+32 more)

### Community 40 - "LabelTemplateFormDialog.tsx"
Cohesion: 0.10
Nodes (43): DEFAULT_LABEL_SIZE, EMPTY_VALUE_TEXT, formatInches(), LABEL_SIZES, LABEL_VARIABLE_GROUPS, LABEL_VARIABLE_LABELS, LabelDesign, labelDims() (+35 more)

### Community 41 - "captureElementToBlob"
Cohesion: 0.14
Nodes (19): averageRgb01(), captureAndEmit(), captureElementFromRenderedAncestor(), captureElementToBlob(), compileShader(), cssColorToRgb01(), dominantRgb01(), findBackdropAncestor() (+11 more)

### Community 42 - "live.md"
Cohesion: 0.06
Nodes (33): Apply at system scale, Audit before choosing, Choose a strategy, Contrast and perception, Live-mode signature params, Verify, Visitor mode, Step 1: Parse the request (+25 more)

### Community 43 - "Design System: MAS CARE"
Cohesion: 0.07
Nodes (28): Accent / Alert, Buttons, Cards / Containers, Chips, Colors, Components, Design System: MAS CARE, Dialogs (+20 more)

### Community 44 - "PatientForm.tsx"
Cohesion: 0.08
Nodes (48): MultiSelect(), onInputKeyDown(), toggle(), normalize(), PurchaseDraft, DoctorQuickCreateDialog(), NewDoctorButton(), AddConditionDialog() (+40 more)

### Community 45 - "initGlobalBar"
Cohesion: 0.13
Nodes (24): agentHasWorkInFlight(), agentStatusText(), barPaletteForTheme(), brandMarkSvg(), detectPageTheme(), ensureAgentPollTooltip(), ensureSpinKeyframes(), hideAgentPollTooltip() (+16 more)

### Community 46 - "router.tsx"
Cohesion: 0.07
Nodes (32): @testing-library/react, vitest, NotFoundPage(), RequireRoute(), mockMe(), pacientes, renderAt(), chunkErrorHints (+24 more)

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
Cohesion: 0.06
Nodes (48): CompanyDetailPage, createDialogHeader(), BranchList, ClientRegistrationPage(), DoctorPickerList, MedicationList, ResponsibleSlot(), BehaviorMenu() (+40 more)

### Community 51 - "The Toolkit"
Cohesion: 0.10
Nodes (20): Animate complex properties, Assess What "Extraordinary" Means Here, For data-heavy interfaces, For functional UI, For performance-critical UI, For visual/marketing surfaces, Implement with Discipline, Interact with the device (+12 more)

### Community 52 - "reports.ts"
Cohesion: 0.13
Nodes (26): ReportsIndexPage, AdvancedFilterButton(), presetFromFilters(), ReportFilterBar(), apply(), removeChip(), setDraftPreset(), useReportFilters() (+18 more)

### Community 53 - "createLiveBrowserDomHelpers"
Cohesion: 0.16
Nodes (15): createLiveBrowserDomHelpers(), activeElementDeep(), cloneWithoutChrome(), copyTextViaSelection(), cssId(), liveUiRoot(), makeFrozenAnchor(), raiseHitModal() (+7 more)

### Community 54 - "createLiveBrowserSessionState"
Cohesion: 0.19
Nodes (17): createLiveBrowserSessionState(), clearHandled(), clearScrollY(), clearSession(), isHandled(), loadSession(), markHandled(), nextCheckpointRevision() (+9 more)

### Community 55 - "api-types.ts"
Cohesion: 0.12
Nodes (31): GaugeProgress(), createMedicationFromForm(), CardOverlay(), isImage(), Item, MedicationAttachments(), addFiles(), RemovingGauge() (+23 more)

### Community 56 - "CycleTableControls.tsx"
Cohesion: 0.12
Nodes (31): matchesCycleColumnFilters(), norm(), columnSortField, CycleTable(), defaultColumnKeys, localDateOnly(), actionLabels, BatchAction (+23 more)

### Community 57 - "actOnAgentTarget"
Cohesion: 0.29
Nodes (17): actOnAgentTarget(), agentTargetBusyReason(), agentTargetOverlayGone(), agentTargetTaken(), claimAgentTarget(), claimAndActOnAgentTarget(), declineAgentTargetBusy(), declineAgentTargetUnresolvable() (+9 more)

### Community 58 - "HealthConditionsPage.tsx"
Cohesion: 0.05
Nodes (58): HealthConditionsPage, MedicalCentersPage, MedicalSpecialtiesPage, RolesPage, RowActions(), ActiveFilterChips(), FilterBarRow(), ConfirmDialog() (+50 more)

### Community 59 - "ConsolidatedDashboardPage.tsx"
Cohesion: 0.25
Nodes (10): ConsolidatedDashboardPage, BranchRow, BranchRowCells(), ConsolidatedDashboardPage(), ConsolidatedResponse, CounterCell(), counterKeys, counterLabels (+2 more)

### Community 60 - "animate.md"
Cohesion: 0.12
Nodes (14): Accessibility and control, Choose material by meaning, Find the job, Implement to the runtime, Set the motion thesis, Timing and easing, Verify, Visitor mode (+6 more)

### Community 61 - "Handle `generate`"
Cohesion: 0.12
Nodes (16): 1. Read the screenshot (if present), 2. Wrap the element, 3. Load the action's reference, 4. Plan three variants: identity first, then mode, then axes, 5. Apply the freeform prompt (if present), 6. Deliver variants, 7. Parameters (composition-sized, 0-4 per variant), 8. Signal done (+8 more)

### Community 62 - "Generate Report"
Cohesion: 0.13
Nodes (14): 1. Accessibility (A11y), 2. Performance, 3. Theming, 4. Responsive Design, 5. Implementation Integrity (CRITICAL), Audit Health Score, Detailed Findings by Severity, Diagnostic Scan (+6 more)

### Community 63 - "useUiStore"
Cohesion: 0.32
Nodes (10): AppLayout(), linkClass(), SidebarGroup(), SidebarLink(), SidebarNav(), BoardView, readSidebarHidden(), ReportCsvSeparator (+2 more)

### Community 64 - "BranchesPage.tsx"
Cohesion: 0.12
Nodes (16): BranchesPage, addressFields, addressText(), addressValues(), ArchivedFilter, archivedOptions, BranchAddressDetails, BranchesPage() (+8 more)

### Community 65 - "New visual work"
Cohesion: 0.14
Nodes (14): 1. Decide what is already true, 2. Ask what will change the work, 3. Choose the right amount of invention, 4. Commit the world, 5. Record the decision, 6. Build with full commitment, 7. Inspect and finish, Both paths (+6 more)

### Community 66 - "usePurchaseRegistration.tsx"
Cohesion: 0.16
Nodes (17): InfoHint(), options, PurchaseType, PurchaseTypeSelect(), addDaysTo(), applyRemainingStock(), BranchList, CreatedTreatment (+9 more)

### Community 67 - "Scan mode (approach C: auto-extract, then confirm descriptive language)"
Cohesion: 0.08
Nodes (23): Component translation rules, Narrative mapping, Pitfalls, Scan mode (approach C: auto-extract, then confirm descriptive language), Schema, Seed mode, Step 1: Find the design assets, Step 1: Route through new-work's workshop (+15 more)

### Community 68 - "reports.ts"
Cohesion: 0.16
Nodes (31): recharts, EmptyState(), DefinitionHelp(), API_URL, buildExportUrl(), ExportButton(), handleExport(), separatorLabels (+23 more)

### Community 69 - "UsersPage.tsx"
Cohesion: 0.13
Nodes (18): UsersPage, ActiveFilterChip, distinctOptions(), filterControlClass, FilterField(), FilterFieldIcon(), FilterSegmented(), FilterSelect() (+10 more)

### Community 70 - "critique.md"
Cohesion: 0.17
Nodes (11): Action Summary, Ask the User, Assessment A: Design Review, Assessment B: Detector + Browser Evidence, Assessment Orchestration, Deliver the Report, Hard Invariants, Persist the Snapshot (+3 more)

### Community 71 - "Simplify the Design"
Cohesion: 0.17
Nodes (11): Assess Current State, Code Simplification, Content Simplification, Document Removed Complexity, Information Architecture, Interaction Simplification, Layout Simplification, Plan Simplification (+3 more)

### Community 72 - "Hardening Dimensions"
Cohesion: 0.09
Nodes (22): Breakpoints: Content-Driven, Content Adaptation, Implement Adaptations, Layout Adaptation Techniques, Navigation Adaptation, Responsive Breakpoints, Touch Adaptation, Accessibility Resilience (+14 more)

### Community 73 - "KanbanBoard.tsx"
Cohesion: 0.14
Nodes (14): @dnd-kit/core@^6.3.1, @dnd-kit/sortable@^10.0.0, @dnd-kit/utilities@^3.2.2, @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities, DragHandleProps, KanbanBoard() (+6 more)

### Community 74 - "Product"
Cohesion: 0.17
Nodes (11): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product (+3 more)

### Community 75 - "react"
Cohesion: 0.12
Nodes (28): react, PasswordField, Props, Props, TextField, AccessPage(), submit(), AuthFrame() (+20 more)

### Community 76 - "clarify.md"
Cohesion: 0.18
Nodes (10): Actions and navigation, Audit the language, Errors and permissions, Forms, Help and instructional text, Loading, empty, and success states, Rewrite by function, Set the message hierarchy (+2 more)

### Community 77 - "Nielsen's 10 Heuristics"
Cohesion: 0.18
Nodes (11): 10. Help and Documentation, 1. Visibility of System Status, 2. Match Between System and Real World, 3. User Control and Freedom, 4. Consistency and Standards, 5. Error Prevention, 6. Recognition Rather Than Recall, 7. Flexibility and Efficiency of Use (+3 more)

### Community 78 - "MenuPage.tsx"
Cohesion: 0.26
Nodes (8): emptyValues, MenuItemForm(), ParentOption, Props, SelectField(), MenuList, menuItemFormSchema, MenuItemFormValues

### Community 79 - "polish.md"
Cohesion: 0.18
Nodes (10): 1. Establish the system, 2. Gather the evidence, 3. Triage, 4. Polish the whole path, 5. Verify and finish, Color, imagery, and icons, Content and code, Flow and hierarchy (+2 more)

### Community 80 - "quieter.md"
Cohesion: 0.18
Nodes (10): Assess Current State, Color Refinement, Composition Refinement, Motion Reduction, Plan Refinement, Refine the Design, Simplification, Verify Quality (+2 more)

### Community 81 - "onAnnotDown"
Cohesion: 0.24
Nodes (15): beginEditPin(), buildAnnotationsForCapture(), buildPinElement(), cancelEditingPin(), finalizeEditingPin(), initAnnotOverlay(), localCoords(), onAnnotDown() (+7 more)

### Community 82 - "MedicationsPage.tsx"
Cohesion: 0.13
Nodes (17): MedicationsPage, ArchivedFilter, archivedOptions, contains(), contentOf(), DEFAULT_ARCHIVED, distinctOptions(), emptyFilters (+9 more)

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
Cohesion: 0.10
Nodes (20): Body: field grid, Every field gets the same leading-icon badge, Shared control class, BoardFilters(), branchLabel(), chipValue(), derivedLabel(), medicationLabel() (+12 more)

### Community 89 - "Shape"
Cohesion: 0.22
Nodes (8): Cadence, Confirm and stop, Phase 1: Discovery interview, Phase 2: Resolve the design direction, Phase 3: Write the brief, Round 1: purpose, people, and outcome, Round 2: material, behavior, and boundaries, Shape

### Community 90 - "FormActions"
Cohesion: 0.11
Nodes (24): @hookform/resolvers, FormActions(), useToast(), setStockMark(), BoardNoticeDialog(), StockOutDialog(), NoticeDialog(), renderField() (+16 more)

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

### Community 95 - "SKILL.md"
Cohesion: 0.07
Nodes (22): Before you finish, Scope is sovereign, The amplification, The skeleton test, Why it reads flat, Craft floor, Refuse, Verify (+14 more)

### Community 96 - "Tables & server pagination design system"
Cohesion: 0.22
Nodes (8): Board page layout tweaks that came with this pass, Branch-first ordering, Checklist for a new server-paged table, Footer layout: pagination left, page-size right, Frontend: `useQuery` with `page`/`rows` state, not `useInfiniteQuery`, Pagination contract (page + rows, not cursors), Tables & server pagination design system, Where the footer lives

### Community 97 - "TaskDetailDialog"
Cohesion: 0.24
Nodes (9): draftOf(), EditField(), Field(), TaskDetailDialog(), changeType(), startEdit(), update(), formatDateTime() (+1 more)

### Community 98 - "api"
Cohesion: 0.05
Nodes (67): @tanstack/react-query, @testing-library/user-event, ExportButton(), Button, PageHeader(), StatusBadge(), submit(), submit() (+59 more)

### Community 99 - "treatments.ts"
Cohesion: 0.05
Nodes (80): StatusLabel, statusLabels, StatusChip(), styles, DashboardTreatmentRow(), remainingText(), CaregiverList, ConditionLink (+72 more)

### Community 100 - "Impeccable Finish Reviewer"
Cohesion: 0.29
Nodes (6): Checks, in order, Disposition, Impeccable Finish Reviewer, Input Contract, Output Contract, Verdict Pass

### Community 101 - "Impeccable Manual Edit Applier"
Cohesion: 0.29
Nodes (6): Checks, Entry Atomicity, Impeccable Manual Edit Applier, Input Contract, Output Contract, Workflow

### Community 102 - "Responsive Design"
Cohesion: 0.07
Nodes (25): Assess Adaptation Challenge, Desktop Adaptation (Mobile → Desktop), Detect Input Method, Not Just Screen Size, Email Adaptation (Web → Email), Layout Adaptation Patterns, Mobile Adaptation (Desktop → Mobile), Mobile-First: Write It Right, Adaptation Strategies (+17 more)

### Community 103 - "Cognitive Load Assessment"
Cohesion: 0.29
Nodes (7): Cognitive Load Assessment, Cognitive Load Checklist, Extraneous Load: Bad Design, Germane Load: Learning Effort, Intrinsic Load: The Task Itself, The Working Memory Rule, Three Types of Cognitive Load

### Community 104 - "NewCycleDialog.tsx"
Cohesion: 0.11
Nodes (23): ActiveSchedule, CoverageSection(), Eligible, isValidNotice(), NewCycleDialog(), Patient, ReadOnlyValue(), treatmentOptionLabel() (+15 more)

### Community 105 - "Impeccable Manual Edit Applier"
Cohesion: 0.29
Nodes (6): Checks, Entry Atomicity, Impeccable Manual Edit Applier, Input Contract, Output Contract, Workflow

### Community 106 - "live-browser-ignores.js"
Cohesion: 0.52
Nodes (6): globToRegex(), matchesScope(), normalizeIgnoreRule(), normalizeIgnoreValue(), pageCandidates(), resolveDetectIgnores()

### Community 107 - "DoctorForm.tsx"
Cohesion: 0.06
Nodes (40): react-hook-form, zod, StatusDraftContext, useStatusDraftChanged(), AddButton(), DoctorForm(), DoctorRecord, MedicalCenterList (+32 more)

### Community 108 - "MenuPermissionTree.tsx"
Cohesion: 0.36
Nodes (8): fullAccess, GrantMap, setVisible(), Check(), MenuPermissionTree(), renderLeaf(), toggleGroup(), menuIcon()

### Community 109 - "phase2-board.spec.ts"
Cohesion: 0.33
Nodes (6): createPatient(), createTreatment(), getMe(), json(), localDate(), suffix

### Community 110 - "TextAreaField"
Cohesion: 0.07
Nodes (42): AddressMapDialog(), applyCoordinates(), AddressMapPicker(), AddressMapValue, componentValue(), composeAddress(), DEFAULT_CENTER, Draft (+34 more)

### Community 111 - "TreatmentForm.tsx"
Cohesion: 0.09
Nodes (35): addDaysToDateString(), DoseScheduleCard(), loadFrequencyFromSchedule(), prefillForm(), resetFrequencyFields(), scheduleFields(), openFile(), scheduleFormKey() (+27 more)

### Community 112 - "doctor.md"
Cohesion: 0.25
Nodes (7): Monorepo notes, Opting out of the boot check, Step 1: Run the pass, Step 2: Act by severity, Step 3: Deprecated fields are binding, Step 4: Do not overclaim on truth drift, What this owns, and what it does not

### Community 113 - "ActivityHistory.tsx"
Cohesion: 0.31
Nodes (7): ActivityHistory(), ActivityList, authorName(), activityDetail(), activityTitleFor(), describeScheduleMetadata(), formatChanges()

### Community 114 - "Impeccable Documenter"
Cohesion: 0.40
Nodes (4): Impeccable Documenter, Input Contract, Output Contract, Workflow

### Community 115 - "TasksPage.tsx"
Cohesion: 0.15
Nodes (15): TasksPage, BranchFilter(), CycleTasksPanel(), TaskFormDialog(), columns, tabPill(), TasksPage(), useCycleTasks() (+7 more)

### Community 116 - "Heuristics Scoring Guide"
Cohesion: 0.50
Nodes (4): Heuristics Scoring Guide, Issue Severity (P0–P3), Reference Material, Score Summary

### Community 117 - "CompaniesPage.tsx"
Cohesion: 0.09
Nodes (25): CompaniesPage, ExportEntity, ExportFilters, BranchList, TableToolbarActions(), columnHeaders, CompaniesPage(), closeForm() (+17 more)

### Community 118 - "Impeccable Finish Reviewer"
Cohesion: 0.29
Nodes (6): Checks, in order, Disposition, Impeccable Finish Reviewer, Input Contract, Output Contract, Verdict Pass

### Community 119 - "pipeline.ts"
Cohesion: 0.39
Nodes (7): columnOfStatus(), defaultStageOfColumn(), effectiveStage(), Pipeline, pipelineQueryKey, PipelineStage, stagesOfColumn()

### Community 120 - "phase2-board.spec.ts"
Cohesion: 0.11
Nodes (13): suffix, suffix, ensureLimitedRole(), LimitedRole, names, permissions, createUser(), getMe() (+5 more)

### Community 121 - "PatientDetailPage.tsx"
Cohesion: 0.08
Nodes (47): Ampliaciones recientes, CustomFields(), CustomPropertyFilter(), customPropertyGroups(), CustomValuesView(), Field(), toLocalInput(), PropertiesDialog() (+39 more)

### Community 122 - "MyCreatedCyclesTable.tsx"
Cohesion: 0.24
Nodes (13): BranchTag(), CardDose, CardExtra, Column, columns, doseText(), escapeHtml(), extraOf() (+5 more)

### Community 123 - "scheduleAcceptCleanup"
Cohesion: 0.31
Nodes (11): acceptedDomAlreadyClean(), clearHandledWrapperReloadStamp(), deferredRecoverySuperseded(), ensureAcceptedDomClean(), findAcceptedRuntimeWrappers(), handledWrapperReloadKey(), reloadAfterMissingAcceptedDom(), restoreAcceptedDomFromSnapshot() (+3 more)

### Community 124 - "Operate mode depth (and Read notes)"
Cohesion: 0.22
Nodes (9): Color, Components, Layout, Motion, Operate mode depth (and Read notes), Product constraints, Product permissions, The product slop test (+1 more)

### Community 125 - "WorkspaceSelector.tsx"
Cohesion: 0.21
Nodes (9): RequireAuth(), normalize(), Option, OrganizationList, WorkspaceSelector(), activateOrganization(), renderOption(), selectWorkspace() (+1 more)

### Community 126 - "/impeccable hooks"
Cohesion: 0.29
Nodes (7): Constraints, Failure modes, Flow, /impeccable hooks, Routing, Triage findings, reset()

### Community 127 - "Impeccable Documenter"
Cohesion: 0.40
Nodes (4): Impeccable Documenter, Input Contract, Output Contract, Workflow

### Community 128 - "App.tsx"
Cohesion: 0.12
Nodes (19): App(), router, ToastContext, ToastContextValue, ToastItem, ToastProvider(), ToastTone, toneIcons (+11 more)

### Community 129 - "DoctorDetailPage.tsx"
Cohesion: 0.15
Nodes (14): InfoCard(), InfoFact(), Doctor, DoctorDetail, DoctorDetailPage(), DoctorPatientLink, DoctorPatientList, MedicalCenterLink (+6 more)

### Community 130 - "vite.config.ts"
Cohesion: 0.33
Nodes (4): @tailwindcss/vite@^4.1.16, @vitejs/plugin-react@^5.0.4, @tailwindcss/vite, @vitejs/plugin-react

### Community 131 - "CycleTable.test.tsx"
Cohesion: 0.40
Nodes (4): Call, card(), pipeline, setup()

### Community 132 - "draft"
Cohesion: 0.50
Nodes (4): Footer, applyDraft(), draft(), submit()

### Community 134 - "CompanyForm.tsx"
Cohesion: 0.14
Nodes (20): CompanyForm(), handleLogoFile(), submit(), CompanyTab, imageFileToLogo(), Props, statusLabels, tabs (+12 more)

### Community 137 - "MenuOrderTable.tsx"
Cohesion: 0.44
Nodes (10): ChildRow(), columns, DragHandle(), Group(), ItemRow(), MenuOrderTable(), Node, reorderedIds() (+2 more)

### Community 139 - "Region map"
Cohesion: 0.40
Nodes (4): Containment, Painted material, Region map, What varies independently

### Community 141 - "Persuade and Experience"
Cohesion: 0.50
Nodes (3): Comps, Directions, Persuade and Experience

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `components` connect `PatientForm.tsx` to `DoctorDetailPage.tsx`, `operations.ts`, `CompanyForm.tsx`, `DoctorsPage.tsx`, `CompanyRelationsPanel.tsx`, `CycleCard.tsx`, `MedicationForm.tsx`, `PatientPrintView.tsx`, `PatientsPage.tsx`, `lib/menu.ts`, `PatientForm.tsx`, `Dialog`, `router.tsx`, `Impeccable Asset Producer`, `CompanyDetailPage.tsx`, `reports.ts`, `api-types.ts`, `HealthConditionsPage.tsx`, `ConsolidatedDashboardPage.tsx`, `BranchesPage.tsx`, `Scan mode (approach C: auto-extract, then confirm descriptive language)`, `UsersPage.tsx`, `react`, `MedicationsPage.tsx`, `FormActions`, `api`, `treatments.ts`, `NewCycleDialog.tsx`, `DoctorForm.tsx`, `TextAreaField`, `TreatmentForm.tsx`, `CompaniesPage.tsx`, `PatientDetailPage.tsx`?**
  _High betweenness centrality (0.405) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `Dialog()` (e.g. with `Checklist for any new modal` and `Modal design system`) actually correct?**
  _`Dialog()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **Should `setLiveState` be split into smaller, more focused modules?**
  _Cohesion score 0.09226594301221167 - nodes in this community are weakly interconnected._
- **Why does `Pitfalls` connect `Scan mode (approach C: auto-extract, then confirm descriptive language)` to `PatientForm.tsx`?**
  _High betweenness centrality (0.381) - this node is a cross-community bridge._
- **Should `documentRefForElement` be split into smaller, more focused modules?**
  _Cohesion score 0.0620782726045884 - nodes in this community are weakly interconnected._
- **Why does `init()` connect `setLiveState` to `el`, `syncPageChatFocus`, `live.md`, `initGlobalBar`, `live-browser.js`, `handleManualEditActivity`, `doctor.md`, `onAnnotDown`, `Init flow`, `connectSSE`, `SKILL.md`?**
  _High betweenness centrality (0.299) - this node is a cross-community bridge._
- **Should `operations.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05758582502768549 - nodes in this community are weakly interconnected._