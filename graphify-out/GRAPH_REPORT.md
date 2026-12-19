# Graph Report - max-care-web  (2026-12-19)

## Corpus Check
- 393 files · ~386,434 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 3, .css 3, .log 3)

## Summary
- 3687 nodes · 12698 edges · 145 communities (140 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 171 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d80b94e6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- setLiveState
- documentRefForElement
- settings.ts
- CompanyForm.tsx
- StatusChip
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
- PatientConsentDialog.tsx
- PatientPrintView.tsx
- AlertsTable.tsx
- PatientsPage.tsx
- operations.ts
- optimize.md
- TaskDetailDialog.tsx
- connectSSE
- BoardPage.tsx
- NoticeDialog.tsx
- el
- modern-screenshot.umd.js
- syncPageChatFocus
- LabelPrintHost.tsx
- showToast
- SKILL.md
- cn
- ProfilePage.tsx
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
- CycleTable.tsx
- actOnAgentTarget
- RoleForm.tsx
- zod
- animate.md
- Handle `generate`
- Generate Report
- PatientForm.tsx
- BranchesPage.tsx
- New visual work
- TreatmentForm.tsx
- Scan mode (approach C: auto-extract, then confirm descriptive language)
- reports.ts
- UsersPage.tsx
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
- reports.ts
- xlsx-table.ts
- Android platform
- Generate Report
- Persona-Based Design Testing
- Extract Flow
- WorkspaceSelector
- MedicalSpecialtiesPage.tsx
- MedicationsPage.tsx
- PatientDetailPage.tsx
- Impeccable Finish Reviewer
- Impeccable Manual Edit Applier
- Operate mode depth (and Read notes)
- Cognitive Load Assessment
- Diagnostic Scan
- Impeccable Manual Edit Applier
- live-browser-ignores.js
- WeeklyScheduleEditor.tsx
- react-router-dom
- Hardening Dimensions
- useCan
- treatments.ts
- react
- Visualize: Direction Comps & Asset Production
- Impeccable Documenter
- eslint.config.js
- Heuristics Scoring Guide
- CompaniesPage.tsx
- Impeccable Finish Reviewer
- react-router-dom
- phase4.spec.ts
- Button
- @playwright/test
- scheduleAcceptCleanup
- SKILL.md
- AddressMapPicker.tsx
- MyCreatedCyclesTable.tsx
- TransferDetails.tsx
- App.tsx
- http.ts
- vite.config.ts
- PatientTreatmentsPanel.tsx
- phase2-board.spec.ts
- PatientActivityTab.tsx
- usePurchaseRegistration.tsx
- Implement Adaptations
- Impeccable Documenter
- useUiStore
- Responsive Design
- Region map
- ReportChart.tsx
- api
- dotenv
- Select

## God Nodes (most connected - your core abstractions)
1. `api()` - 272 edges
2. `Button` - 234 edges
3. `react` - 168 edges
4. `Dialog()` - 159 edges
5. `lucide-react` - 158 edges
6. `cn()` - 144 edges
7. `@tanstack/react-query` - 136 edges
8. `Select` - 121 edges
9. `useCan()` - 118 edges
10. `ModalSection()` - 98 edges

## Surprising Connections (you probably didn't know these)
- `Named Rules` --references--> `StatusChip()`  [INFERRED]
  DESIGN.md → src/components/StatusChip.tsx
- `Tablero de ciclos` --references--> `StatusChip()`  [INFERRED]
  docs/phase2-web.md → src/components/StatusChip.tsx
- `Header` --references--> `Dialog()`  [INFERRED]
  filtroAvanzadoDesing.md → src/components/ui/Dialog.tsx
- `Existencias` --references--> `StockMarkDialog()`  [INFERRED]
  docs/phase2-web.md → src/features/settings/StockMarkDialog.tsx
- `Assemble and review` --references--> `components`  [INFERRED]
  .github/skills/impeccable/reference/component-review.md → src/lib/api-types.ts

## Import Cycles
- 4-file cycle: `src/features/patients/PatientForm.tsx -> src/features/patients/PatientTreatmentsPanel.tsx -> src/features/treatments/CreateTreatmentDialog.tsx -> src/features/patients/PatientQuickCreateDialog.tsx -> src/features/patients/PatientForm.tsx`
- 4-file cycle: `src/features/patients/PatientForm.tsx -> src/features/patients/PatientTreatmentsPanel.tsx -> src/features/treatments/CreateTreatmentDialog.tsx -> src/features/patients/PatientQuickEditDialog.tsx -> src/features/patients/PatientForm.tsx`
- 5-file cycle: `src/features/patients/PatientForm.tsx -> src/features/patients/PendingRelationPanels.tsx -> src/features/patients/PatientTreatmentsPanel.tsx -> src/features/treatments/CreateTreatmentDialog.tsx -> src/features/patients/PatientQuickCreateDialog.tsx -> src/features/patients/PatientForm.tsx`
- 5-file cycle: `src/features/patients/PatientForm.tsx -> src/features/patients/PendingRelationPanels.tsx -> src/features/patients/PatientTreatmentsPanel.tsx -> src/features/treatments/CreateTreatmentDialog.tsx -> src/features/patients/PatientQuickEditDialog.tsx -> src/features/patients/PatientForm.tsx`

## Communities (145 total, 5 thin omitted)

### Community 0 - "setLiveState"
Cohesion: 0.09
Nodes (67): abortSvelteComponentInjection(), applyEditing(), beginNewLiveConfiguration(), buildLocatorForLeaf(), cancelEditing(), cancelEditingToPicking(), cancelInsertConfigure(), cleanup() (+59 more)

### Community 1 - "documentRefForElement"
Cohesion: 0.06
Nodes (39): addManualContextText(), canRestoreManualEditElement(), collectEditableTextRows(), visit(), collectManualContextPieces(), walk(), contextElementForManualEdit(), copyEditContainerContext() (+31 more)

### Community 2 - "settings.ts"
Cohesion: 0.33
Nodes (5): NoticeTimingFormValues, noticeTimingSchema, ThresholdsFormValues, thresholdsSchema, timeOfDay

### Community 3 - "CompanyForm.tsx"
Cohesion: 0.10
Nodes (28): CompanyForm(), handleLogoFile(), submit(), CompanyTab, imageFileToLogo(), Props, statusLabels, tabs (+20 more)

### Community 4 - "StatusChip"
Cohesion: 0.26
Nodes (9): Do:, Do's and Don'ts, Don't:, StatusLabel, statusLabels, StatusChip(), styles, DashboardTreatmentRow() (+1 more)

### Community 5 - "AvisosPage.tsx"
Cohesion: 0.12
Nodes (21): AvisosPage, ActiveFilterChips(), channelLabels, contains(), emptyFilters, errorLabels, explainError(), localDay() (+13 more)

### Community 6 - "LabelTemplateFormDialog.tsx"
Cohesion: 0.20
Nodes (13): LABEL_SIZES, labelSizeChoice, LabelVariablePalette(), BranchList, headerControl, LabelTemplateFormDialog(), addVariable(), MedicationList (+5 more)

### Community 7 - "Runtime Dependencies"
Cohesion: 0.07
Nodes (28): dependencies, better-auth@^1.4.5, class-variance-authority@^0.7.1, clsx@^2.1.1, @dnd-kit/sortable@^10.0.0, @dnd-kit/utilities@^3.2.2, @googlemaps/js-api-loader@^2.1.3, graphify@^1.0.0 (+20 more)

### Community 8 - "TypeScript App Config"
Cohesion: 0.09
Nodes (22): compilerOptions, allowImportingTsExtensions, baseUrl, jsx, lib, module, moduleDetection, moduleResolution (+14 more)

### Community 9 - "CI/CD Pipeline"
Cohesion: 0.12
Nodes (15): jobs, verify, name, run, uses, with, True, pull_request (+7 more)

### Community 10 - "package.json"
Cohesion: 0.07
Nodes (36): @dnd-kit/core@^6.3.1, devDependencies, eslint@^9.39.1, jsdom@^27.1.0, openapi-typescript@^7.10.1, prettier@^3.6.2, prettier-plugin-tailwindcss@^0.7.1, tailwindcss@^4.1.16 (+28 more)

### Community 11 - "Component Aliases Config"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 12 - "TypeScript Node Config"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, lib, module, moduleDetection, moduleResolution, noEmit, noFallthroughCasesInSwitch (+9 more)

### Community 13 - "custom-properties-core.ts"
Cohesion: 0.12
Nodes (26): CustomFields(), customPropertyGroups(), CustomValuesView(), Draft, entityLabels, PropertiesPage(), PropertyDialog(), slug() (+18 more)

### Community 14 - "live-browser.js"
Cohesion: 0.03
Nodes (139): applyGlobalBarLabelState(), applyLiveBarPreference(), applyParamDefaults(), applyParamValue(), applyPlaceholderSizingStyles(), applySavedParamValues(), bindEditBadgeProxy(), bufferToBase64() (+131 more)

### Community 15 - "CompanyRelationsPanel.tsx"
Cohesion: 0.11
Nodes (23): TabItem, Tabs(), CollapsibleSection(), CompanyContact, CompanyRelationsPanel(), ContactCard(), Deal, DealCard() (+15 more)

### Community 16 - "board.ts"
Cohesion: 0.07
Nodes (35): DragHandle(), appendColumnPage(), cardById(), cloneBoard(), CycleExpectedOnResponse, CycleMoveResponse, editCycle(), insertCard() (+27 more)

### Community 17 - "Build & Dev Scripts"
Cohesion: 0.17
Nodes (12): scripts, build, dev, format, format:check, gen:api, lint, preview (+4 more)

### Community 18 - "LabelEditor"
Cohesion: 0.19
Nodes (17): createElement(), isLabelVariableKey(), nextElementId(), displayNumber(), LabelEditor(), addElement(), duplicateSelected(), onElementPointerDown() (+9 more)

### Community 19 - "HealthConditionsPage.tsx"
Cohesion: 0.06
Nodes (48): RowActions(), createDialogHeader(), MoreBubble(), TruncatedText(), PageHeader(), PurgeDialog(), StatusDraftContext, StatusDraftProvider() (+40 more)

### Community 22 - "PatientConsentDialog.tsx"
Cohesion: 0.09
Nodes (34): ConfirmDialog(), CHANNELS, ConsentChannel, PAYMENT_METHODS, ConsentEvidenceField(), Consent, ConsentBadge(), consentForTreatment() (+26 more)

### Community 23 - "PatientPrintView.tsx"
Cohesion: 0.10
Nodes (22): ActivityList, CaregiverList, ConditionLink, DoctorLink, Fields(), PatientPrintView(), PrintSection, Section() (+14 more)

### Community 24 - "AlertsTable.tsx"
Cohesion: 0.19
Nodes (19): AlertsTable(), columns, normalize(), tabPill(), treatmentLabel(), CycleTasksPanel(), useCycleTasks(), alertStatusLabel() (+11 more)

### Community 25 - "PatientsPage.tsx"
Cohesion: 0.07
Nodes (38): BranchFilter(), BranchTag(), CustomPropertyFilter(), EmptyState(), Pagination(), StatusBadge(), cardIcons, DashboardPage() (+30 more)

### Community 26 - "operations.ts"
Cohesion: 0.05
Nodes (48): activityDetail(), activityLabels, autoImportMapping(), DashboardCardKey, dashboardCardKeys, dashboardCardMeta, DashboardContact, DashboardListResponse (+40 more)

### Community 27 - "optimize.md"
Cohesion: 0.14
Nodes (13): Animation Performance, Assess Performance Issues, Core Web Vitals Optimization, Cumulative Layout Shift (CLS < 0.1), Interaction to Next Paint (INP < 200ms), Largest Contentful Paint (LCP < 2.5s), Loading Performance, Network Optimization (+5 more)

### Community 28 - "TaskDetailDialog.tsx"
Cohesion: 0.09
Nodes (24): pad(), taskControl, todayStartInput(), toLocalInput(), Draft, draftOf(), EditField(), Field() (+16 more)

### Community 29 - "connectSSE"
Cohesion: 0.06
Nodes (83): applyPlaceholderDimensions(), applySavedSessionMeta(), buildParamsPanel(), checkpointPayload(), clampVariantIndex(), closedClipPath(), commitAcceptedVariantToDom(), completeParameterGenerationIfReady() (+75 more)

### Community 30 - "BoardPage.tsx"
Cohesion: 0.11
Nodes (34): DateRange, DateRangeFilter(), pad(), Preset, presetRange(), PRESETS, toDateInput(), boardPath() (+26 more)

### Community 31 - "NoticeDialog.tsx"
Cohesion: 0.11
Nodes (38): StageIcon(), DateTime12Field(), MINUTES, clock12(), FOLLOW_UP_CHANNELS, FOLLOW_UP_DELIVERY_TYPES, FOLLOW_UP_FIELD_LABELS, FOLLOW_UP_FIELDS (+30 more)

### Community 32 - "el"
Cohesion: 0.07
Nodes (57): actionLabel(), applyConfigureBarChrome(), bindConfigureCountPillTooltip(), bindConfigureInlineControlHover(), bindConfigureModifierPillHover(), buildConfigureActionControl(), buildConfigureCountControl(), buildConfigureRow() (+49 more)

### Community 33 - "modern-screenshot.umd.js"
Cohesion: 0.05
Nodes (74): Accesibilidad, Cambios de API necesarios, Existencias, Fase 2 web · Tablero Kanban y existencias, Filtros, Nota de rendimiento (revisión manual), Permisos en UI (`useCan`), Puerta de salida (+66 more)

### Community 34 - "syncPageChatFocus"
Cohesion: 0.09
Nodes (49): armPageChatForTyping(), attachSteerFocusDebug(), attachSteerFocusGuard(), buildSteerProcessingDots(), buildSteerQueueHint(), clearSteerAwaitTimer(), clearSteerFocusRecoverTimer(), collapsePageChat() (+41 more)

### Community 35 - "LabelPrintHost.tsx"
Cohesion: 0.35
Nodes (13): formatInches(), LabelDesign, labelDims(), LabelPrintDialog(), pickDefaultTemplate(), toDesign(), LabelPrintJob(), TemplateChoice() (+5 more)

### Community 36 - "showToast"
Cohesion: 0.09
Nodes (34): abandonForeignSession(), abandonSupersededGo(), applyOriginalAttrsToSvelteAnchor(), clearMountErrorCard(), commitAcceptedSvelteComponentToDom(), componentModuleCandidates(), describeMountFailure(), detectDevServerBase() (+26 more)

### Community 37 - "SKILL.md"
Cohesion: 0.06
Nodes (31): Recommended Actions, Craft (deprecated alias), Monorepo notes, Opting out of the boot check, Step 1: Run the pass, Step 2: Act by severity, Step 3: Deprecated fields are binding, Step 4: Do not overclaim on truth drift (+23 more)

### Community 38 - "cn"
Cohesion: 0.16
Nodes (22): ConsolidatedDashboardPage, FilterSegmented(), BranchRow, BranchRowCells(), ConsolidatedDashboardPage(), ConsolidatedResponse, CounterCell(), counterKeys (+14 more)

### Community 39 - "ProfilePage.tsx"
Cohesion: 0.17
Nodes (11): RequireAuth(), ProfilePage, ChangePassword(), Profile, ProfilePage(), baseProfile, changePassword, sendVerificationEmail (+3 more)

### Community 40 - "LabelTemplateFormDialog.tsx"
Cohesion: 0.18
Nodes (15): DEFAULT_LABEL_SIZE, EMPTY_VALUE_TEXT, LABEL_VARIABLE_GROUPS, LABEL_VARIABLE_LABELS, labelElementStyle(), labelElementText(), LabelValues, LabelVariableGroup (+7 more)

### Community 41 - "captureElementToBlob"
Cohesion: 0.14
Nodes (19): averageRgb01(), captureAndEmit(), captureElementFromRenderedAncestor(), captureElementToBlob(), compileShader(), cssColorToRgb01(), dominantRgb01(), findBackdropAncestor() (+11 more)

### Community 42 - "live.md"
Cohesion: 0.06
Nodes (33): Apply at system scale, Audit before choosing, Choose a strategy, Contrast and perception, Live-mode signature params, Verify, Visitor mode, Step 1: Parse the request (+25 more)

### Community 43 - "Design System: MAS CARE"
Cohesion: 0.08
Nodes (24): Accent / Alert, Buttons, Cards / Containers, Chips, Colors, Components, Design System: MAS CARE, Dialogs (+16 more)

### Community 44 - "PatientDoctorsPanel.tsx"
Cohesion: 0.08
Nodes (60): MultiSelect(), onInputKeyDown(), toggle(), normalize(), NewDoctorButton(), AddCourierDialog(), CourierUser, LastCourierDelivery() (+52 more)

### Community 45 - "initGlobalBar"
Cohesion: 0.13
Nodes (24): agentHasWorkInFlight(), agentStatusText(), barPaletteForTheme(), brandMarkSvg(), detectPageTheme(), ensureAgentPollTooltip(), ensureSpinKeyframes(), hideAgentPollTooltip() (+16 more)

### Community 46 - "router.tsx"
Cohesion: 0.06
Nodes (31): AccessPage, AutomationSettingsPage, BoardPage, BranchesPage, ClientRegistrationPage, CompaniesPage, DashboardPage, DoctorDetailPage (+23 more)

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
Cohesion: 0.09
Nodes (26): CompanyDetailPage, BehaviorMenu(), BranchList, CompanyDetail, CompanyDetailPage(), activateCompany(), goTo(), openAddPatient() (+18 more)

### Community 51 - "The Toolkit"
Cohesion: 0.10
Nodes (20): Animate complex properties, Assess What "Extraordinary" Means Here, For data-heavy interfaces, For functional UI, For performance-critical UI, For visual/marketing surfaces, Implement with Discipline, Interact with the device (+12 more)

### Community 52 - "RolesPage.tsx"
Cohesion: 0.17
Nodes (19): DataTable(), FilterBarRow(), PatientTransfersPanel(), BranchList, contains(), emptyExtra, ExtraFilters, extraLabels (+11 more)

### Community 53 - "createLiveBrowserDomHelpers"
Cohesion: 0.16
Nodes (15): createLiveBrowserDomHelpers(), activeElementDeep(), cloneWithoutChrome(), copyTextViaSelection(), cssId(), liveUiRoot(), makeFrozenAnchor(), raiseHitModal() (+7 more)

### Community 54 - "createLiveBrowserSessionState"
Cohesion: 0.19
Nodes (17): createLiveBrowserSessionState(), clearHandled(), clearScrollY(), clearSession(), isHandled(), loadSession(), markHandled(), nextCheckpointRevision() (+9 more)

### Community 55 - "MedicationsPage.tsx"
Cohesion: 0.08
Nodes (45): GaugeProgress(), attachmentsFailedMessage(), createMedicationFromForm(), CardOverlay(), isImage(), Item, MedicationAttachments(), addFiles() (+37 more)

### Community 56 - "CycleTable.tsx"
Cohesion: 0.07
Nodes (50): aliases, renderStageOption(), stageTone, tones, filterChipLabel, MedicationList, UserList, cycleColumnFilterCount() (+42 more)

### Community 57 - "actOnAgentTarget"
Cohesion: 0.29
Nodes (17): actOnAgentTarget(), agentTargetBusyReason(), agentTargetOverlayGone(), agentTargetTaken(), claimAgentTarget(), claimAndActOnAgentTarget(), declineAgentTargetBusy(), declineAgentTargetUnresolvable() (+9 more)

### Community 58 - "RoleForm.tsx"
Cohesion: 0.12
Nodes (20): ExtraPermissionKey, extraPermissionOptions, fullAccess, GrantMap, setVisible(), Check(), MenuPermissionTree(), renderLeaf() (+12 more)

### Community 59 - "zod"
Cohesion: 0.07
Nodes (26): zod, isValidPhone(), isValidRnc(), RNC_INPUT_MAX_LENGTH, AutomationSettingsFormValues, automationSettingsSchema, timeOfDay, BranchFormValues (+18 more)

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
Cohesion: 0.15
Nodes (20): isValidDocument(), ageFromBirthDate(), birthDateField, birthDateRule(), documentField, documentRule(), isAdultBirthDate(), patientAddressSchema (+12 more)

### Community 64 - "BranchesPage.tsx"
Cohesion: 0.13
Nodes (15): addressFields, addressText(), addressValues(), ArchivedFilter, archivedOptions, BranchAddressDetails, BranchesPage(), BranchFilters (+7 more)

### Community 65 - "New visual work"
Cohesion: 0.14
Nodes (14): 1. Decide what is already true, 2. Ask what will change the work, 3. Choose the right amount of invention, 4. Commit the world, 5. Record the decision, 6. Build with full commitment, 7. Inspect and finish, Both paths (+6 more)

### Community 66 - "TreatmentForm.tsx"
Cohesion: 0.05
Nodes (67): Cloud(), InfoHint(), OverflowTooltip(), ActiveSchedule, CoverageSection(), Eligible, Fact(), isValidNotice() (+59 more)

### Community 67 - "Scan mode (approach C: auto-extract, then confirm descriptive language)"
Cohesion: 0.08
Nodes (23): Component translation rules, Narrative mapping, Pitfalls, Scan mode (approach C: auto-extract, then confirm descriptive language), Schema, Seed mode, Step 1: Find the design assets, Step 1: Route through new-work's workshop (+15 more)

### Community 68 - "reports.ts"
Cohesion: 0.27
Nodes (21): DefinitionHelp(), ExportButton(), MetricCard(), SimpleMetricCard(), ReportChart(), ReportErrorState(), ReportTable(), ReportPage() (+13 more)

### Community 69 - "UsersPage.tsx"
Cohesion: 0.10
Nodes (29): ActiveFilterChip, AdvancedFilterButton(), AdvancedFilterDialog(), distinctOptions(), filterControlClass, FilterField(), FilterFieldIcon(), FilterSelect() (+21 more)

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
Cohesion: 0.24
Nodes (8): DragHandleProps, KanbanBoard(), columnFor(), handleDragEnd(), KanbanColumn, KanbanColumnView(), KanbanMove, SortableCard()

### Community 74 - "Product"
Cohesion: 0.17
Nodes (11): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product (+3 more)

### Community 75 - "react"
Cohesion: 0.15
Nodes (21): PasswordField, Props, AccessPage(), submit(), AuthFrame(), readRememberedEmail(), storeBrowserCredential(), writeRememberedEmail() (+13 more)

### Community 76 - "clarify.md"
Cohesion: 0.18
Nodes (10): Actions and navigation, Audit the language, Errors and permissions, Forms, Help and instructional text, Loading, empty, and success states, Rewrite by function, Set the message hierarchy (+2 more)

### Community 77 - "Nielsen's 10 Heuristics"
Cohesion: 0.18
Nodes (11): 10. Help and Documentation, 1. Visibility of System Status, 2. Match Between System and Real World, 3. User Control and Freedom, 4. Consistency and Standards, 5. Error Prevention, 6. Recognition Rather Than Recall, 7. Flexibility and Efficiency of Use (+3 more)

### Community 78 - "vitest"
Cohesion: 0.08
Nodes (24): @testing-library/user-event@^14.6.1, @testing-library/react, @testing-library/user-event, vitest, counts, row, AvisosPage(), Call (+16 more)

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
Cohesion: 0.12
Nodes (15): ExportEntity, ExportFilters, BranchList, TableToolbarActions(), ActiveFilter, activeLabels, addressText(), CenterFilters (+7 more)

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
Cohesion: 0.11
Nodes (15): Active-filter chips (outside the dialog), Advanced filter design system, Body: field grid, Checklist for a new advanced-filter panel, Every field gets the same leading-icon badge, Header, Shared control class, BoardFilters() (+7 more)

### Community 89 - "Shape"
Cohesion: 0.22
Nodes (8): Cadence, Confirm and stop, Phase 1: Discovery interview, Phase 2: Resolve the design direction, Phase 3: Write the brief, Round 1: purpose, people, and outcome, Round 2: material, behavior, and boundaries, Shape

### Community 90 - "reports.ts"
Cohesion: 0.14
Nodes (23): ReportsIndexPage, presetFromFilters(), setDraftPreset(), useReportFilters(), update(), reportIcons, ReportsIndexPage(), dateRangeForPreset() (+15 more)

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

### Community 96 - "WorkspaceSelector"
Cohesion: 0.12
Nodes (15): Neutral, AppLayout(), normalize(), WorkspaceSelector(), activateOrganization(), renderOption(), selectWorkspace(), Board page layout tweaks that came with this pass (+7 more)

### Community 97 - "MedicalSpecialtiesPage.tsx"
Cohesion: 0.14
Nodes (11): SearchField(), ActiveFilter, activeOptions, DEFAULT_ACTIVE, emptyFilters, MedicalSpecialtiesPage(), queryString(), SpecialtyFilters (+3 more)

### Community 98 - "MedicationsPage.tsx"
Cohesion: 0.13
Nodes (15): ArchivedFilter, archivedOptions, contains(), contentOf(), DEFAULT_ARCHIVED, distinctOptions(), emptyFilters, MedicationFilters (+7 more)

### Community 99 - "PatientDetailPage.tsx"
Cohesion: 0.07
Nodes (44): Ampliaciones recientes, ActivityHistory(), PropertiesDialog(), PropertyGroup, RecordAction, RecordActionsMenu(), openFollowUpState(), activityDialogTitle (+36 more)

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

### Community 107 - "WeeklyScheduleEditor.tsx"
Cohesion: 0.18
Nodes (14): allKeys, MINUTES, Period, TimeCell(), TimeOfDay(), weekdayKeys, WeeklyScheduleEditor(), DaySchedule (+6 more)

### Community 108 - "react-router-dom"
Cohesion: 0.23
Nodes (10): react-router-dom, NotFoundPage(), RequireRoute(), mockMe(), pacientes, renderAt(), chunkErrorHints, getCopy() (+2 more)

### Community 109 - "Hardening Dimensions"
Cohesion: 0.18
Nodes (10): Accessibility Resilience, Assess Hardening Needs, Edge Cases & Boundary Conditions, Error Handling, Hardening Dimensions, Input Validation & Sanitization, Internationalization (i18n), Performance Resilience (+2 more)

### Community 110 - "useCan"
Cohesion: 0.11
Nodes (26): ExportButton(), BranchList, columns, contains(), deliveredLabel(), derivedOptions, DerivedStatusFilter, emptyFilters (+18 more)

### Community 111 - "treatments.ts"
Cohesion: 0.07
Nodes (54): StageBadge(), decode(), DoseFrequencyRow(), encode(), MINUTES, TimePicker12h(), scheduleFields(), ActionButton() (+46 more)

### Community 112 - "react"
Cohesion: 0.05
Nodes (70): lucide-react, react, react-dom, @tanstack/react-query, ActivityList, API_URL, Format, Entity (+62 more)

### Community 113 - "Visualize: Direction Comps & Asset Production"
Cohesion: 0.33
Nodes (5): After approval: the comp becomes a spec, Generate three compositional options, One approval point, Plates and provenance, Visualize: Direction Comps & Asset Production

### Community 114 - "Impeccable Documenter"
Cohesion: 0.40
Nodes (4): Impeccable Documenter, Input Contract, Output Contract, Workflow

### Community 115 - "eslint.config.js"
Cohesion: 0.15
Nodes (12): eslint-config-prettier@^10.1.8, @eslint/js@^9.39.1, eslint-plugin-react-hooks@^5.2.0, eslint-plugin-react-refresh@^0.4.24, globals@^16.5.0, typescript-eslint@^8.46.3, eslint-config-prettier, @eslint/js (+4 more)

### Community 116 - "Heuristics Scoring Guide"
Cohesion: 0.50
Nodes (4): Heuristics Scoring Guide, Issue Severity (P0–P3), Reference Material, Score Summary

### Community 117 - "CompaniesPage.tsx"
Cohesion: 0.12
Nodes (18): columnHeaders, CompaniesPage(), closeForm(), submit(), Company, CompanyFilters, CompanyList, CompanyQuery (+10 more)

### Community 118 - "Impeccable Finish Reviewer"
Cohesion: 0.29
Nodes (6): Checks, in order, Disposition, Impeccable Finish Reviewer, Input Contract, Output Contract, Verdict Pass

### Community 119 - "react-router-dom"
Cohesion: 0.21
Nodes (14): linkClass(), SidebarGroup(), SidebarLink(), SidebarNav(), alwaysAllowedPaths, buildMenuTree(), byOrder(), isPathAllowed() (+6 more)

### Community 120 - "phase4.spec.ts"
Cohesion: 0.21
Nodes (8): ensureLimitedRole(), LimitedRole, names, permissions, createUser(), getMe(), json(), suffix

### Community 121 - "Button"
Cohesion: 0.06
Nodes (52): Checklist for any new modal, Modal design system, Other behavior baked into `Dialog`, Structure and exact classes, The component, ImportButton(), norm(), Button (+44 more)

### Community 122 - "@playwright/test"
Cohesion: 0.20
Nodes (5): suffix, suffix, suffix, @playwright/test@^1.56.1, @playwright/test

### Community 123 - "scheduleAcceptCleanup"
Cohesion: 0.31
Nodes (11): acceptedDomAlreadyClean(), clearHandledWrapperReloadStamp(), deferredRecoverySuperseded(), ensureAcceptedDomClean(), findAcceptedRuntimeWrappers(), handledWrapperReloadKey(), reloadAfterMissingAcceptedDom(), restoreAcceptedDomFromSnapshot() (+3 more)

### Community 124 - "SKILL.md"
Cohesion: 0.10
Nodes (15): Before you finish, Scope is sovereign, The amplification, The skeleton test, Why it reads flat, Craft floor, Refuse, Verify (+7 more)

### Community 125 - "AddressMapPicker.tsx"
Cohesion: 0.29
Nodes (10): AddressMapDialog(), applyCoordinates(), AddressMapValue, componentValue(), composeAddress(), DEFAULT_CENTER, Draft, fillFromGeocoderResult() (+2 more)

### Community 126 - "MyCreatedCyclesTable.tsx"
Cohesion: 0.18
Nodes (21): CardDose, CardExtra, Column, columns, daysLabel(), doseText(), extraOf(), MyCreatedCyclesTable() (+13 more)

### Community 127 - "TransferDetails.tsx"
Cohesion: 0.31
Nodes (9): accountLines(), FIELDS, filledAccounts(), hasAccountData(), hasTransferDetails(), TransferDetails, TransferDetailsActions(), copy() (+1 more)

### Community 128 - "App.tsx"
Cohesion: 0.25
Nodes (10): App(), router, ToastProvider(), LabelPrintHost(), clear(), Field, installRequiredHints(), isField() (+2 more)

### Community 129 - "http.ts"
Cohesion: 0.05
Nodes (69): Grouping content with `ModalSection`, @hookform/resolvers, react-hook-form, AddressMapPicker(), FormFields(), FormFooter(), useStatusDraftChanged(), Props (+61 more)

### Community 130 - "vite.config.ts"
Cohesion: 0.33
Nodes (4): @tailwindcss/vite@^4.1.16, @vitejs/plugin-react@^5.0.4, @tailwindcss/vite, @vitejs/plugin-react

### Community 131 - "PatientTreatmentsPanel.tsx"
Cohesion: 0.13
Nodes (16): CycleHistoryTable(), HistoryResponse, HistoryRow, STAGES, useDebounced(), BranchList, DoctorPickerList, InlineTreatmentForm() (+8 more)

### Community 132 - "phase2-board.spec.ts"
Cohesion: 0.33
Nodes (6): createPatient(), createTreatment(), getMe(), json(), localDate(), suffix

### Community 133 - "PatientActivityTab.tsx"
Cohesion: 0.21
Nodes (15): ActivityTimeline(), authorName(), ActivityKind, activityKindInfo(), ActivityKindMenu(), activityKinds, ActivityList, KindIcon() (+7 more)

### Community 134 - "usePurchaseRegistration.tsx"
Cohesion: 0.07
Nodes (39): Footer, Constraints, Failure modes, Flow, /impeccable hooks, Routing, Triage findings, applyDraft() (+31 more)

### Community 135 - "Implement Adaptations"
Cohesion: 0.18
Nodes (13): Breakpoints: Content-Driven, Content Adaptation, Implement Adaptations, Layout Adaptation Techniques, Navigation Adaptation, Responsive Breakpoints, Touch Adaptation, Text Overflow & Wrapping (+5 more)

### Community 136 - "Impeccable Documenter"
Cohesion: 0.40
Nodes (4): Impeccable Documenter, Input Contract, Output Contract, Workflow

### Community 137 - "useUiStore"
Cohesion: 0.24
Nodes (9): API_URL, buildExportUrl(), handleExport(), separatorLabels, BoardView, readSidebarHidden(), ReportCsvSeparator, UiState (+1 more)

### Community 138 - "Responsive Design"
Cohesion: 0.22
Nodes (9): Detect Input Method, Not Just Screen Size, Layout Adaptation Patterns, Mobile-First: Write It Right, Picture Element for Art Direction, Responsive Design, Responsive Images: Get It Right, Safe Areas: Handle the Notch, srcset with Width Descriptors (+1 more)

### Community 139 - "Region map"
Cohesion: 0.40
Nodes (4): Containment, Painted material, Region map, What varies independently

### Community 140 - "ReportChart.tsx"
Cohesion: 0.47
Nodes (4): recharts, ChartSeries, chartSeriesPalette, seriesColor()

### Community 141 - "api"
Cohesion: 0.05
Nodes (52): InfoCard(), InfoFact(), ForgotPasswordPage(), submit(), AutomationRule, AutomationRules(), EnrollAutomationButton(), paramField (+44 more)

### Community 146 - "Select"
Cohesion: 0.22
Nodes (13): Field(), toLocalInput(), nativeValue(), normalize(), Option, PanelPosition, Props, readNativeOptions() (+5 more)

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `own()` connect `documentRefForElement` to `setLiveState`, `createLiveBrowserDomHelpers`, `PatientConsentDialog.tsx`?**
  _High betweenness centrality (0.240) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `Dialog()` (e.g. with `Checklist for any new modal` and `Modal design system`) actually correct?**
  _`Dialog()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **Should `setLiveState` be split into smaller, more focused modules?**
  _Cohesion score 0.09226594301221167 - nodes in this community are weakly interconnected._
- **Why does `enableInlineEdit()` connect `documentRefForElement` to `setLiveState`, `live-browser.js`?**
  _High betweenness centrality (0.227) - this node is a cross-community bridge._
- **Should `documentRefForElement` be split into smaller, more focused modules?**
  _Cohesion score 0.0620782726045884 - nodes in this community are weakly interconnected._
- **Why does `components` connect `http.ts` to `CompanyForm.tsx`, `PatientTreatmentsPanel.tsx`, `api`, `CompanyRelationsPanel.tsx`, `board.ts`, `HealthConditionsPage.tsx`, `PatientConsentDialog.tsx`, `PatientPrintView.tsx`, `PatientsPage.tsx`, `operations.ts`, `cn`, `PatientDoctorsPanel.tsx`, `Impeccable Asset Producer`, `CompanyDetailPage.tsx`, `MedicationsPage.tsx`, `RoleForm.tsx`, `BranchesPage.tsx`, `TreatmentForm.tsx`, `Scan mode (approach C: auto-extract, then confirm descriptive language)`, `UsersPage.tsx`, `vitest`, `MedicalCentersPage.tsx`, `reports.ts`, `MedicalSpecialtiesPage.tsx`, `MedicationsPage.tsx`, `PatientDetailPage.tsx`, `treatments.ts`, `react`, `CompaniesPage.tsx`, `react-router-dom`?**
  _High betweenness centrality (0.171) - this node is a cross-community bridge._
- **Should `CompanyForm.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1036036036036036 - nodes in this community are weakly interconnected._