# Graph Report - max-care-web  (2026-12-02)

## Corpus Check
- 368 files · ~362,367 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 3, .css 3, .log 3)

## Summary
- 3490 nodes · 11637 edges · 141 communities (136 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 164 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `80fc63ec`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- setLiveState
- documentRefForElement
- operations.ts
- ProfilePage.tsx
- BoardPage.tsx
- CompanyDetailPage.tsx
- ModalSection
- Runtime Dependencies
- TypeScript App Config
- CI/CD Pipeline
- package.json
- Component Aliases Config
- TypeScript Node Config
- Button
- live-browser.js
- CompanyRelationsPanel.tsx
- phase2-board.spec.ts
- Build & Dev Scripts
- DoseTracking.tsx
- UsersPage.tsx
- TypeScript Root Config
- transfers.ts
- PropertiesPage.tsx
- react
- MedicalCentersPage.tsx
- DoctorsPage.tsx
- optimize.md
- schedule.ts
- connectSSE
- lib/menu.ts
- NoticeDialog.tsx
- el
- modern-screenshot.umd.js
- syncPageChatFocus
- Button
- showToast
- new-work.md
- patient.ts
- HealthConditionsPage.tsx
- api
- captureElementToBlob
- live.md
- Design System: MAS CARE
- PatientForm.tsx
- initGlobalBar
- treatments.ts
- handleManualEditActivity
- onboard.md
- Impeccable Asset Producer
- LabelEditor
- The Toolkit
- useUiStore
- createLiveBrowserDomHelpers
- createLiveBrowserSessionState
- api-types.ts
- CycleTable.tsx
- actOnAgentTarget
- AvisosPage.tsx
- LabelEditor.tsx
- animate.md
- Handle `generate`
- Generate Report
- BranchesPage.tsx
- TransfersPage.tsx
- New visual work
- NewCycleDialog
- Scan mode (approach C: auto-extract, then confirm descriptive language)
- vitest
- StatusChip
- critique.md
- Simplify the Design
- Hardening Dimensions
- lib/menu.ts
- Product
- ConsolidatedDashboardPage.tsx
- clarify.md
- Nielsen's 10 Heuristics
- PatientsPage.tsx
- polish.md
- quieter.md
- onAnnotDown
- MedicationsPage.tsx
- Generate Combined Critique Report
- Init flow
- Common Cognitive Load Violations
- iOS platform
- cn
- Shape
- EditTreatmentDialog.tsx
- xlsx-table.ts
- Android platform
- Generate Report
- Persona-Based Design Testing
- medicalCenter.ts
- Tables & server pagination design system
- TreatmentsPage.tsx
- colorize.md
- MenuOrderTable.tsx
- Impeccable Finish Reviewer
- Impeccable Manual Edit Applier
- adapt.md
- Cognitive Load Assessment
- Impeccable Finish Reviewer
- Impeccable Manual Edit Applier
- live-browser-ignores.js
- CompanyForm.tsx
- doctor.md
- PatientDetailPage
- doctor.ts
- KanbanBoard.tsx
- board.ts
- TasksPage.tsx
- Impeccable Documenter
- AutomationSettingsPage.tsx
- Heuristics Scoring Guide
- CompaniesPage.tsx
- CycleCard.tsx
- vite.config.ts
- phase4.spec.ts
- PatientPrintView.tsx
- DoctorDetailPage.tsx
- scheduleAcceptCleanup
- SKILL.md
- zod
- BoardFilters
- dotenv
- App.tsx
- adapt.native.md
- MAS CARE Web
- bolder.md
- Visualize: Direction Comps & Asset Production
- Operate
- Operate mode depth (and Read notes)
- LabelTemplateFormDialog.tsx
- router.tsx
- MenuPermissionTree.tsx
- Impeccable Documenter
- CycleTable.test.tsx

## God Nodes (most connected - your core abstractions)
1. `api()` - 247 edges
2. `Button` - 214 edges
3. `react` - 155 edges
4. `Dialog()` - 146 edges
5. `lucide-react` - 144 edges
6. `@tanstack/react-query` - 124 edges
7. `cn()` - 118 edges
8. `Select` - 110 edges
9. `useCan()` - 107 edges
10. `ModalSection()` - 95 edges

## Surprising Connections (you probably didn't know these)
- `Named Rules` --references--> `StatusChip()`  [INFERRED]
  DESIGN.md → src/components/StatusChip.tsx
- `Tablero de ciclos` --references--> `StatusChip()`  [INFERRED]
  docs/phase2-web.md → src/components/StatusChip.tsx
- `Neutral` --references--> `AppLayout()`  [INFERRED]
  DESIGN.md → src/components/layout/AppLayout.tsx
- `Board page layout tweaks that came with this pass` --references--> `AppLayout()`  [INFERRED]
  tablasYPaginacionDesign.md → src/components/layout/AppLayout.tsx
- `Header` --references--> `Dialog()`  [INFERRED]
  filtroAvanzadoDesing.md → src/components/ui/Dialog.tsx

## Import Cycles
- 4-file cycle: `src/features/patients/PatientForm.tsx -> src/features/patients/PatientTreatmentsPanel.tsx -> src/features/treatments/CreateTreatmentDialog.tsx -> src/features/patients/PatientQuickCreateDialog.tsx -> src/features/patients/PatientForm.tsx`
- 4-file cycle: `src/features/patients/PatientForm.tsx -> src/features/patients/PatientTreatmentsPanel.tsx -> src/features/treatments/CreateTreatmentDialog.tsx -> src/features/patients/PatientQuickEditDialog.tsx -> src/features/patients/PatientForm.tsx`
- 5-file cycle: `src/features/patients/PatientForm.tsx -> src/features/patients/PendingRelationPanels.tsx -> src/features/patients/PatientTreatmentsPanel.tsx -> src/features/treatments/CreateTreatmentDialog.tsx -> src/features/patients/PatientQuickCreateDialog.tsx -> src/features/patients/PatientForm.tsx`
- 5-file cycle: `src/features/patients/PatientForm.tsx -> src/features/patients/PendingRelationPanels.tsx -> src/features/patients/PatientTreatmentsPanel.tsx -> src/features/treatments/CreateTreatmentDialog.tsx -> src/features/patients/PatientQuickEditDialog.tsx -> src/features/patients/PatientForm.tsx`

## Communities (141 total, 5 thin omitted)

### Community 0 - "setLiveState"
Cohesion: 0.09
Nodes (67): abortSvelteComponentInjection(), applyEditing(), beginNewLiveConfiguration(), buildLocatorForLeaf(), cancelEditing(), cancelEditingToPicking(), cancelInsertConfigure(), cleanup() (+59 more)

### Community 1 - "documentRefForElement"
Cohesion: 0.06
Nodes (39): addManualContextText(), canRestoreManualEditElement(), collectEditableTextRows(), visit(), collectManualContextPieces(), walk(), contextElementForManualEdit(), copyEditContainerContext() (+31 more)

### Community 2 - "operations.ts"
Cohesion: 0.05
Nodes (52): DashboardPage, cardIcons, activityDetail(), activityLabels, autoImportMapping(), DashboardCardKey, dashboardCardKeys, dashboardCardMeta (+44 more)

### Community 3 - "ProfilePage.tsx"
Cohesion: 0.17
Nodes (11): RequireAuth(), ProfilePage, ChangePassword(), Profile, ProfilePage(), baseProfile, changePassword, sendVerificationEmail (+3 more)

### Community 4 - "BoardPage.tsx"
Cohesion: 0.10
Nodes (38): DateRange, DateRangeFilter(), pad(), Preset, presetRange(), PRESETS, toDateInput(), appendColumnPage() (+30 more)

### Community 5 - "CompanyDetailPage.tsx"
Cohesion: 0.11
Nodes (21): CompanyDetailPage, BehaviorMenu(), BranchList, CompanyDetail, CompanyDetailPage(), activateCompany(), goTo(), openAddPatient() (+13 more)

### Community 6 - "ModalSection"
Cohesion: 0.07
Nodes (42): Grouping content with `ModalSection`, @hookform/resolvers, lucide-react, react-hook-form, FormFields(), FormFooter(), DialogSections(), SectionsContext (+34 more)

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
Nodes (46): devDependencies, eslint@^9.39.1, eslint-config-prettier@^10.1.8, @eslint/js@^9.39.1, eslint-plugin-react-hooks@^5.2.0, eslint-plugin-react-refresh@^0.4.24, globals@^16.5.0, jsdom@^27.1.0 (+38 more)

### Community 11 - "Component Aliases Config"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 12 - "TypeScript Node Config"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, lib, module, moduleDetection, moduleResolution, noEmit, noFallthroughCasesInSwitch (+9 more)

### Community 13 - "Button"
Cohesion: 0.04
Nodes (87): Checklist for any new modal, Modal design system, Other behavior baked into `Dialog`, Structure and exact classes, The component, AddressMapDialog(), applyCoordinates(), AddressMapValue (+79 more)

### Community 14 - "live-browser.js"
Cohesion: 0.03
Nodes (139): applyGlobalBarLabelState(), applyLiveBarPreference(), applyParamDefaults(), applyParamValue(), applyPlaceholderSizingStyles(), applySavedParamValues(), bindEditBadgeProxy(), bufferToBase64() (+131 more)

### Community 15 - "CompanyRelationsPanel.tsx"
Cohesion: 0.11
Nodes (20): CollapsibleSection(), CompanyContact, CompanyRelationsPanel(), ContactCard(), Deal, DealCard(), DealCreateBody, DealList (+12 more)

### Community 16 - "phase2-board.spec.ts"
Cohesion: 0.33
Nodes (6): createPatient(), createTreatment(), getMe(), json(), localDate(), suffix

### Community 17 - "Build & Dev Scripts"
Cohesion: 0.17
Nodes (12): scripts, build, dev, format, format:check, gen:api, lint, preview (+4 more)

### Community 18 - "DoseTracking.tsx"
Cohesion: 0.08
Nodes (37): addDaysToDateString(), API_URL, DoctorList, DoseLog, DoseLogStatus, DoseSchedule, DoseScheduleCard(), loadFrequencyFromSchedule() (+29 more)

### Community 19 - "UsersPage.tsx"
Cohesion: 0.10
Nodes (26): distinctOptions(), filterControlClass, FilterField(), FilterFieldIcon(), FilterSegmented(), FilterSelect(), nativeValue(), normalize() (+18 more)

### Community 22 - "transfers.ts"
Cohesion: 0.18
Nodes (10): GlobalTransferList, PatientTransferList, Transfer, TransferGlobalRow, TransferHistoryRow, TransferInput, TransferListFilters, TransferPending (+2 more)

### Community 23 - "PropertiesPage.tsx"
Cohesion: 0.11
Nodes (30): PropertiesPage, CustomFields(), CustomPropertyFilter(), customPropertyGroups(), CustomValuesView(), Field(), toLocalInput(), Draft (+22 more)

### Community 24 - "react"
Cohesion: 0.08
Nodes (28): react, react-dom, API_URL, Format, Entity, Field, FIELDS, ImportButton() (+20 more)

### Community 25 - "MedicalCentersPage.tsx"
Cohesion: 0.13
Nodes (12): SearchField(), ActiveFilter, activeLabels, addressText(), CenterFilters, centerTypeOptions, emptyFilters, MedicalCenterList (+4 more)

### Community 26 - "DoctorsPage.tsx"
Cohesion: 0.08
Nodes (33): RowActions(), createDialogHeader(), PurgeDialog(), StatusDraftProvider(), useStatusDraft(), StatusToggle(), ActiveFilter, activeOptions (+25 more)

### Community 27 - "optimize.md"
Cohesion: 0.14
Nodes (13): Animation Performance, Assess Performance Issues, Core Web Vitals Optimization, Cumulative Layout Shift (CLS < 0.1), Interaction to Next Paint (INP < 200ms), Largest Contentful Paint (LCP < 2.5s), Loading Performance, Network Optimization (+5 more)

### Community 28 - "schedule.ts"
Cohesion: 0.12
Nodes (14): BranchFormValues, branchSchema, companyFormSchema, companyIndustries, companyStatuses, companyTypes, DaySchedule, dayScheduleSchema (+6 more)

### Community 29 - "connectSSE"
Cohesion: 0.06
Nodes (83): applyPlaceholderDimensions(), applySavedSessionMeta(), buildParamsPanel(), checkpointPayload(), clampVariantIndex(), closedClipPath(), commitAcceptedVariantToDom(), completeParameterGenerationIfReady() (+75 more)

### Community 30 - "lib/menu.ts"
Cohesion: 0.19
Nodes (10): RoleSavePayload, catalog, alwaysAllowedPaths, buildMenuTree(), byOrder(), MeMenuItem, menuIcons, MenuItemDto (+2 more)

### Community 31 - "NoticeDialog.tsx"
Cohesion: 0.10
Nodes (39): DateTime12Field(), MINUTES, BoardNoticeDialog(), StockOutDialog(), clock12(), FOLLOW_UP_CHANNELS, FOLLOW_UP_FIELD_LABELS, FOLLOW_UP_FIELDS (+31 more)

### Community 32 - "el"
Cohesion: 0.07
Nodes (57): actionLabel(), applyConfigureBarChrome(), bindConfigureCountPillTooltip(), bindConfigureInlineControlHover(), bindConfigureModifierPillHover(), buildConfigureActionControl(), buildConfigureCountControl(), buildConfigureRow() (+49 more)

### Community 33 - "modern-screenshot.umd.js"
Cohesion: 0.06
Nodes (67): Accesibilidad, Cambios de API necesarios, Existencias, Fase 2 web · Tablero Kanban y existencias, Filtros, Nota de rendimiento (revisión manual), Permisos en UI (`useCan`), Puerta de salida (+59 more)

### Community 34 - "syncPageChatFocus"
Cohesion: 0.09
Nodes (49): armPageChatForTyping(), attachSteerFocusDebug(), attachSteerFocusGuard(), buildSteerProcessingDots(), buildSteerQueueHint(), clearSteerAwaitTimer(), clearSteerFocusRecoverTimer(), collapsePageChat() (+41 more)

### Community 35 - "Button"
Cohesion: 0.09
Nodes (36): PasswordField, Props, Props, TextField, AccessPage(), submit(), AuthFrame(), readRememberedEmail() (+28 more)

### Community 36 - "showToast"
Cohesion: 0.09
Nodes (34): abandonForeignSession(), abandonSupersededGo(), applyOriginalAttrsToSvelteAnchor(), clearMountErrorCard(), commitAcceptedSvelteComponentToDom(), componentModuleCandidates(), describeMountFailure(), detectDevServerBase() (+26 more)

### Community 37 - "new-work.md"
Cohesion: 0.06
Nodes (31): 1. Accessibility (VoiceOver / TalkBack), 2. Performance, 3. Appearance & Theming, 4. Platform Conformance (CRITICAL), 5. Adaptivity, Diagnostic Scan, Recommended Actions, Craft (deprecated alias) (+23 more)

### Community 38 - "patient.ts"
Cohesion: 0.16
Nodes (18): DOCUMENT_INPUT_MAX_LENGTH, isValidDocument(), maskDocumentInput(), ageFromBirthDate(), birthDateField, birthDateRule(), documentField, documentRule() (+10 more)

### Community 39 - "HealthConditionsPage.tsx"
Cohesion: 0.07
Nodes (29): AdvancedFilterButton(), AdvancedFilterDialog(), FilterBarRow(), MoreBubble(), TruncatedText(), ActiveFilter, activeOptions, ConditionFilters (+21 more)

### Community 40 - "api"
Cohesion: 0.05
Nodes (81): @tanstack/react-query, ActivityList, Option, OrganizationList, ActiveSchedule, Eligible, Patient, BranchList (+73 more)

### Community 41 - "captureElementToBlob"
Cohesion: 0.14
Nodes (19): averageRgb01(), captureAndEmit(), captureElementFromRenderedAncestor(), captureElementToBlob(), compileShader(), cssColorToRgb01(), dominantRgb01(), findBackdropAncestor() (+11 more)

### Community 42 - "live.md"
Cohesion: 0.07
Nodes (26): Step 1: Parse the request, Step 2: Reuse the page, then start, Step 3: Generate, Step 4: Accept and close, Cleanup, Exit, First-time setup, Handle `accept` (+18 more)

### Community 43 - "Design System: MAS CARE"
Cohesion: 0.08
Nodes (25): Accent / Alert, Buttons, Cards / Containers, Chips, Colors, Components, Design System: MAS CARE, Dialogs (+17 more)

### Community 44 - "PatientForm.tsx"
Cohesion: 0.10
Nodes (44): AddConditionDialog(), ConditionLink, ConditionLinkList, ConditionRowContent(), CreateConditionDialog(), PatientConditionsPanel(), AddDoctorDialog(), DoctorLink (+36 more)

### Community 45 - "initGlobalBar"
Cohesion: 0.13
Nodes (24): agentHasWorkInFlight(), agentStatusText(), barPaletteForTheme(), brandMarkSvg(), detectPageTheme(), ensureAgentPollTooltip(), ensureSpinKeyframes(), hideAgentPollTooltip() (+16 more)

### Community 46 - "treatments.ts"
Cohesion: 0.08
Nodes (36): elapsedLabel(), decode(), DoseFrequencyRow(), encode(), MINUTES, activityLabels, addCalendarMonths(), dateFormatter (+28 more)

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
Cohesion: 0.18
Nodes (18): createElement(), isLabelVariableKey(), nextElementId(), displayNumber(), LabelEditor(), addElement(), duplicateSelected(), onElementPointerDown() (+10 more)

### Community 51 - "The Toolkit"
Cohesion: 0.10
Nodes (20): Animate complex properties, Assess What "Extraordinary" Means Here, For data-heavy interfaces, For functional UI, For performance-critical UI, For visual/marketing surfaces, Implement with Discipline, Interact with the device (+12 more)

### Community 52 - "useUiStore"
Cohesion: 0.19
Nodes (15): AppLayout(), linkClass(), SidebarGroup(), SidebarLink(), SidebarNav(), normalize(), WorkspaceSelector(), activateOrganization() (+7 more)

### Community 53 - "createLiveBrowserDomHelpers"
Cohesion: 0.16
Nodes (15): createLiveBrowserDomHelpers(), activeElementDeep(), cloneWithoutChrome(), copyTextViaSelection(), cssId(), liveUiRoot(), makeFrozenAnchor(), raiseHitModal() (+7 more)

### Community 54 - "createLiveBrowserSessionState"
Cohesion: 0.19
Nodes (17): createLiveBrowserSessionState(), clearHandled(), clearScrollY(), clearSession(), isHandled(), loadSession(), markHandled(), nextCheckpointRevision() (+9 more)

### Community 55 - "api-types.ts"
Cohesion: 0.08
Nodes (43): GaugeProgress(), attachmentsFailedMessage(), createMedicationFromForm(), CardOverlay(), isImage(), Item, MedicationAttachments(), addFiles() (+35 more)

### Community 56 - "CycleTable.tsx"
Cohesion: 0.11
Nodes (33): columnSortField, defaultColumnKeys, actionLabels, BatchAction, BatchBar(), CheckList(), Chip(), Named (+25 more)

### Community 57 - "actOnAgentTarget"
Cohesion: 0.29
Nodes (17): actOnAgentTarget(), agentTargetBusyReason(), agentTargetOverlayGone(), agentTargetTaken(), claimAgentTarget(), claimAndActOnAgentTarget(), declineAgentTargetBusy(), declineAgentTargetUnresolvable() (+9 more)

### Community 58 - "AvisosPage.tsx"
Cohesion: 0.13
Nodes (21): ActiveFilterChip, ActiveFilterChips(), AvisosPage(), channelLabels, contains(), emptyFilters, errorLabels, explainError() (+13 more)

### Community 59 - "LabelEditor.tsx"
Cohesion: 0.16
Nodes (17): DEFAULT_LABEL_SIZE, EMPTY_VALUE_TEXT, LABEL_SIZES, LABEL_VARIABLE_GROUPS, LABEL_VARIABLE_LABELS, labelElementStyle(), labelElementText(), labelSizeChoice (+9 more)

### Community 60 - "animate.md"
Cohesion: 0.12
Nodes (14): Accessibility and control, Choose material by meaning, Find the job, Implement to the runtime, Set the motion thesis, Timing and easing, Verify, Visitor mode (+6 more)

### Community 61 - "Handle `generate`"
Cohesion: 0.12
Nodes (16): 1. Read the screenshot (if present), 2. Wrap the element, 3. Load the action's reference, 4. Plan three variants: identity first, then mode, then axes, 5. Apply the freeform prompt (if present), 6. Deliver variants, 7. Parameters (composition-sized, 0-4 per variant), 8. Signal done (+8 more)

### Community 62 - "Generate Report"
Cohesion: 0.13
Nodes (14): 1. Accessibility (A11y), 2. Performance, 3. Theming, 4. Responsive Design, 5. Implementation Integrity (CRITICAL), Audit Health Score, Detailed Findings by Severity, Diagnostic Scan (+6 more)

### Community 63 - "BranchesPage.tsx"
Cohesion: 0.12
Nodes (16): addressFields, addressText(), addressValues(), ArchivedFilter, archivedOptions, BranchAddressDetails, BranchesPage(), BranchFilters (+8 more)

### Community 64 - "TransfersPage.tsx"
Cohesion: 0.13
Nodes (27): DataTable(), EmptyState(), Pagination(), CycleHistoryTable(), HistoryResponse, HistoryRow, STAGES, useDebounced() (+19 more)

### Community 65 - "New visual work"
Cohesion: 0.14
Nodes (14): 1. Decide what is already true, 2. Ask what will change the work, 3. Choose the right amount of invention, 4. Commit the world, 5. Record the decision, 6. Build with full commitment, 7. Inspect and finish, Both paths (+6 more)

### Community 66 - "NewCycleDialog"
Cohesion: 0.20
Nodes (9): CoverageSection(), isValidNotice(), NewCycleDialog(), ReadOnlyValue(), treatmentOptionLabel(), coveragePreview(), dosesPerDayFromSchedule(), parseDateOnly() (+1 more)

### Community 67 - "Scan mode (approach C: auto-extract, then confirm descriptive language)"
Cohesion: 0.08
Nodes (23): Component translation rules, Narrative mapping, Pitfalls, Scan mode (approach C: auto-extract, then confirm descriptive language), Schema, Seed mode, Step 1: Find the design assets, Step 1: Route through new-work's workshop (+15 more)

### Community 68 - "vitest"
Cohesion: 0.05
Nodes (75): @testing-library/user-event@^14.6.1, recharts, @testing-library/react, @testing-library/user-event, vitest, ReportsIndexPage, meResponse(), renderForm() (+67 more)

### Community 69 - "StatusChip"
Cohesion: 0.26
Nodes (9): Do:, Do's and Don'ts, Don't:, StatusLabel, statusLabels, StatusChip(), styles, DashboardTreatmentRow() (+1 more)

### Community 70 - "critique.md"
Cohesion: 0.17
Nodes (11): Action Summary, Ask the User, Assessment A: Design Review, Assessment B: Detector + Browser Evidence, Assessment Orchestration, Deliver the Report, Hard Invariants, Persist the Snapshot (+3 more)

### Community 71 - "Simplify the Design"
Cohesion: 0.17
Nodes (11): Assess Current State, Code Simplification, Content Simplification, Document Removed Complexity, Information Architecture, Interaction Simplification, Layout Simplification, Plan Simplification (+3 more)

### Community 72 - "Hardening Dimensions"
Cohesion: 0.18
Nodes (10): Accessibility Resilience, Assess Hardening Needs, Edge Cases & Boundary Conditions, Error Handling, Hardening Dimensions, Input Validation & Sanitization, Internationalization (i18n), Performance Resilience (+2 more)

### Community 73 - "lib/menu.ts"
Cohesion: 0.20
Nodes (12): react-router-dom, NotFoundPage(), RequireRoute(), mockMe(), pacientes, renderAt(), chunkErrorHints, getCopy() (+4 more)

### Community 74 - "Product"
Cohesion: 0.17
Nodes (11): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product (+3 more)

### Community 75 - "ConsolidatedDashboardPage.tsx"
Cohesion: 0.25
Nodes (10): ConsolidatedDashboardPage, BranchRow, BranchRowCells(), ConsolidatedDashboardPage(), ConsolidatedResponse, CounterCell(), counterKeys, counterLabels (+2 more)

### Community 76 - "clarify.md"
Cohesion: 0.18
Nodes (10): Actions and navigation, Audit the language, Errors and permissions, Forms, Help and instructional text, Loading, empty, and success states, Rewrite by function, Set the message hierarchy (+2 more)

### Community 77 - "Nielsen's 10 Heuristics"
Cohesion: 0.18
Nodes (11): 10. Help and Documentation, 1. Visibility of System Status, 2. Match Between System and Real World, 3. User Control and Freedom, 4. Consistency and Standards, 5. Error Prevention, 6. Recognition Rather Than Recall, 7. Flexibility and Efficiency of Use (+3 more)

### Community 78 - "PatientsPage.tsx"
Cohesion: 0.09
Nodes (34): BranchTag(), PageHeader(), StatusBadge(), activeFilterCount(), ArchivedFilter, archivedOptions, BranchList, columnFilterCount() (+26 more)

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
Nodes (15): ArchivedFilter, archivedOptions, contains(), contentOf(), DEFAULT_ARCHIVED, distinctOptions(), emptyFilters, MedicationFilters (+7 more)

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

### Community 88 - "cn"
Cohesion: 0.09
Nodes (28): useDialogDirty(), Cloud(), InfoHint(), OverflowTooltip(), MultiSelect(), onInputKeyDown(), toggle(), MultiSelectOption (+20 more)

### Community 89 - "Shape"
Cohesion: 0.22
Nodes (8): Cadence, Confirm and stop, Phase 1: Discovery interview, Phase 2: Resolve the design direction, Phase 3: Write the brief, Round 1: purpose, people, and outcome, Round 2: material, behavior, and boundaries, Shape

### Community 90 - "EditTreatmentDialog.tsx"
Cohesion: 0.31
Nodes (8): BranchList, DoctorPickerList, MedicationList, AFFECTED_QUERIES, invalidateTreatmentQueries(), setTreatmentActive(), useTreatmentActiveToggle(), useTreatmentPurge()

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

### Community 95 - "medicalCenter.ts"
Cohesion: 0.24
Nodes (6): isValidRnc(), RNC_INPUT_MAX_LENGTH, MedicalCenterFormValues, medicalCenterSchema, medicalCenterTypeLabels, medicalCenterTypes

### Community 96 - "Tables & server pagination design system"
Cohesion: 0.22
Nodes (8): Board page layout tweaks that came with this pass, Branch-first ordering, Checklist for a new server-paged table, Footer layout: pagination left, page-size right, Frontend: `useQuery` with `page`/`rows` state, not `useInfiniteQuery`, Pagination contract (page + rows, not cursors), Tables & server pagination design system, Where the footer lives

### Community 97 - "TreatmentsPage.tsx"
Cohesion: 0.10
Nodes (25): ExportButton(), ExportEntity, ExportFilters, BranchList, TableToolbarActions(), BranchList, columns, contains() (+17 more)

### Community 98 - "colorize.md"
Cohesion: 0.25
Nodes (7): Apply at system scale, Audit before choosing, Choose a strategy, Contrast and perception, Live-mode signature params, Verify, Visitor mode

### Community 99 - "MenuOrderTable.tsx"
Cohesion: 0.42
Nodes (9): ChildRow(), columns, DragHandle(), Group(), ItemRow(), MenuOrderTable(), Node, reorderedIds() (+1 more)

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

### Community 107 - "CompanyForm.tsx"
Cohesion: 0.09
Nodes (29): AddressMapPicker(), TabItem, Tabs(), BranchForm(), BranchTab, fieldKeys, Props, CompanyForm() (+21 more)

### Community 108 - "doctor.md"
Cohesion: 0.25
Nodes (7): Monorepo notes, Opting out of the boot check, Step 1: Run the pass, Step 2: Act by severity, Step 3: Deprecated fields are binding, Step 4: Do not overclaim on truth drift, What this owns, and what it does not

### Community 109 - "PatientDetailPage"
Cohesion: 0.11
Nodes (32): openFollowUpState(), addressText(), PatientDetailPage(), QuickAction(), Empty(), Fact(), PatientInfoPackPanel(), TreatmentDetailPage() (+24 more)

### Community 110 - "doctor.ts"
Cohesion: 0.16
Nodes (11): isValidPhone(), DoctorBaseFormValues, DoctorFormValues, doctorSchema, LICENSE_NUMBER_LENGTH, LICENSE_NUMBER_MAX_INPUT, LICENSE_NUMBER_MIN_DIGITS, phoneField (+3 more)

### Community 111 - "KanbanBoard.tsx"
Cohesion: 0.14
Nodes (14): @dnd-kit/core@^6.3.1, @dnd-kit/sortable@^10.0.0, @dnd-kit/utilities@^3.2.2, @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities, DragHandleProps, KanbanBoard() (+6 more)

### Community 112 - "board.ts"
Cohesion: 0.07
Nodes (33): StockPage, filterChipLabel, MedicationList, UserList, cycleColumnFilterCount(), CycleColumnFilters, emptyCycleColumnFilters, nextActionLabels (+25 more)

### Community 113 - "TasksPage.tsx"
Cohesion: 0.18
Nodes (11): TasksPage, BranchFilter(), statusClasses(), statusFeedback, TasksPage(), isTaskOverdue(), TaskList, TaskStatus (+3 more)

### Community 114 - "Impeccable Documenter"
Cohesion: 0.40
Nodes (4): Impeccable Documenter, Input Contract, Output Contract, Workflow

### Community 115 - "AutomationSettingsPage.tsx"
Cohesion: 0.13
Nodes (16): AutomationRule, AutomationRules(), EnrollAutomationButton(), paramField, rulesQueryKey, useAutomationRules(), AutomationSettings, AutomationSettingsPage() (+8 more)

### Community 116 - "Heuristics Scoring Guide"
Cohesion: 0.50
Nodes (4): Heuristics Scoring Guide, Issue Severity (P0–P3), Reference Material, Score Summary

### Community 117 - "CompaniesPage.tsx"
Cohesion: 0.11
Nodes (23): columnHeaders, CompaniesPage(), closeForm(), submit(), Company, CompanyFilters, CompanyList, CompanyQuery (+15 more)

### Community 118 - "CycleCard.tsx"
Cohesion: 0.20
Nodes (8): DragHandle(), CardFact(), CycleCard(), CycleCardMenu(), MenuButton(), deliveredLabel(), deliveredQuantityLabel(), formatQuantity()

### Community 119 - "vite.config.ts"
Cohesion: 0.33
Nodes (4): @tailwindcss/vite@^4.1.16, @vitejs/plugin-react@^5.0.4, @tailwindcss/vite, @vitejs/plugin-react

### Community 120 - "phase4.spec.ts"
Cohesion: 0.11
Nodes (13): suffix, suffix, ensureLimitedRole(), LimitedRole, names, permissions, createUser(), getMe() (+5 more)

### Community 121 - "PatientPrintView.tsx"
Cohesion: 0.14
Nodes (18): ActivityHistory(), authorName(), printDialog(), PrintFrame(), PrintHeader(), ActivityList, CaregiverList, ConditionLink (+10 more)

### Community 122 - "DoctorDetailPage.tsx"
Cohesion: 0.08
Nodes (29): InfoCard(), InfoFact(), ActivityRow(), CompanyActivity, CompanyActivityCreateBody, CompanyActivityList, CompanyActivityPanel(), CompanyActivityType (+21 more)

### Community 123 - "scheduleAcceptCleanup"
Cohesion: 0.31
Nodes (11): acceptedDomAlreadyClean(), clearHandledWrapperReloadStamp(), deferredRecoverySuperseded(), ensureAcceptedDomClean(), findAcceptedRuntimeWrappers(), handledWrapperReloadKey(), reloadAfterMissingAcceptedDom(), restoreAcceptedDomFromSnapshot() (+3 more)

### Community 124 - "SKILL.md"
Cohesion: 0.07
Nodes (23): Craft floor, Refuse, Verify, Extract Flow, Step 1: Discover the Design System, Step 2: Identify Patterns, Step 3: Plan Extraction, Step 4: Extract & Enrich (+15 more)

### Community 125 - "zod"
Cohesion: 0.25
Nodes (6): zod, AutomationSettingsFormValues, automationSettingsSchema, timeOfDay, menuItemFormSchema, MenuItemFormValues

### Community 126 - "BoardFilters"
Cohesion: 0.10
Nodes (18): Active-filter chips (outside the dialog), Advanced filter design system, Body: field grid, Checklist for a new advanced-filter panel, Every field gets the same leading-icon badge, Footer, Header, Shared control class (+10 more)

### Community 128 - "App.tsx"
Cohesion: 0.15
Nodes (15): App(), router, ToastContext, ToastContextValue, ToastItem, ToastProvider(), ToastTone, toneIcons (+7 more)

### Community 129 - "adapt.native.md"
Cohesion: 0.25
Nodes (7): Adaptation Strategies, Assess Adaptation Challenge, Implement & Verify, Orientation & foldables, Phone → Tablet (iPad / large screens), Platform → platform (iOS ↔ Android), Web → native (porting a website or web app)

### Community 130 - "MAS CARE Web"
Cohesion: 0.25
Nodes (8): Ampliaciones recientes, Arranque local, Comandos, MAS CARE Web, Pantallas, Pendientes conocidos, Publicación, Requisitos

### Community 131 - "bolder.md"
Cohesion: 0.33
Nodes (5): Before you finish, Scope is sovereign, The amplification, The skeleton test, Why it reads flat

### Community 132 - "Visualize: Direction Comps & Asset Production"
Cohesion: 0.33
Nodes (5): After approval: the comp becomes a spec, Generate three compositional options, One approval point, Plates and provenance, Visualize: Direction Comps & Asset Production

### Community 133 - "Operate"
Cohesion: 0.50
Nodes (3): Comps, Directions, Operate

### Community 134 - "Operate mode depth (and Read notes)"
Cohesion: 0.22
Nodes (9): Color, Components, Layout, Motion, Operate mode depth (and Read notes), Product constraints, Product permissions, The product slop test (+1 more)

### Community 136 - "LabelTemplateFormDialog.tsx"
Cohesion: 0.14
Nodes (27): Breakpoints: Content-Driven, Text Overflow & Wrapping, formatInches(), LabelDesign, labelDims(), LabelVariablePalette(), LabelPrintDialog(), pickDefaultTemplate() (+19 more)

### Community 137 - "router.tsx"
Cohesion: 0.07
Nodes (28): AccessPage, AutomationSettingsPage, AvisosPage, BoardPage, BranchesPage, ClientRegistrationPage, CompaniesPage, DoctorDetailPage (+20 more)

### Community 144 - "MenuPermissionTree.tsx"
Cohesion: 0.24
Nodes (11): fullAccess, GrantMap, setVisible(), Check(), MenuPermissionTree(), renderLeaf(), toggleGroup(), menuIcon() (+3 more)

### Community 148 - "Impeccable Documenter"
Cohesion: 0.40
Nodes (4): Impeccable Documenter, Input Contract, Output Contract, Workflow

### Community 159 - "CycleTable.test.tsx"
Cohesion: 0.25
Nodes (9): matchesCycleColumnFilters(), CycleTable(), localDateOnly(), Call, card(), pipeline, setup(), isOpenCycle() (+1 more)

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `components` connect `api` to `operations.ts`, `CompanyDetailPage.tsx`, `ModalSection`, `Button`, `CompanyRelationsPanel.tsx`, `UsersPage.tsx`, `transfers.ts`, `MedicalCentersPage.tsx`, `DoctorsPage.tsx`, `lib/menu.ts`, `NoticeDialog.tsx`, `Button`, `HealthConditionsPage.tsx`, `PatientForm.tsx`, `treatments.ts`, `Impeccable Asset Producer`, `api-types.ts`, `BranchesPage.tsx`, `Scan mode (approach C: auto-extract, then confirm descriptive language)`, `vitest`, `ConsolidatedDashboardPage.tsx`, `PatientsPage.tsx`, `MedicationsPage.tsx`, `PatientDetailPage`, `board.ts`, `AutomationSettingsPage.tsx`, `CompaniesPage.tsx`, `DoctorDetailPage.tsx`?**
  _High betweenness centrality (0.410) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `Dialog()` (e.g. with `Checklist for any new modal` and `Modal design system`) actually correct?**
  _`Dialog()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **Should `setLiveState` be split into smaller, more focused modules?**
  _Cohesion score 0.09226594301221167 - nodes in this community are weakly interconnected._
- **Why does `Pitfalls` connect `Scan mode (approach C: auto-extract, then confirm descriptive language)` to `api`?**
  _High betweenness centrality (0.393) - this node is a cross-community bridge._
- **Should `documentRefForElement` be split into smaller, more focused modules?**
  _Cohesion score 0.0620782726045884 - nodes in this community are weakly interconnected._
- **Why does `init()` connect `setLiveState` to `el`, `syncPageChatFocus`, `live.md`, `doctor.md`, `initGlobalBar`, `live-browser.js`, `handleManualEditActivity`, `onAnnotDown`, `Init flow`, `SKILL.md`, `connectSSE`?**
  _High betweenness centrality (0.303) - this node is a cross-community bridge._
- **Should `operations.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.046103896103896105 - nodes in this community are weakly interconnected._