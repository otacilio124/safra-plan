# Requirements: SafraPlan

**Defined:** 2026-03-24
**Core Value:** Brazilian producers can map talhoes, understand planting risk, and monitor crop conditions from weather and satellite data in one integrated platform.

## v1 Requirements

### Authentication

- [ ] **AUTH-01**: User can create an account with email and password.
- [ ] **AUTH-02**: User can log in with email and password and receive a JWT-backed session.
- [ ] **AUTH-03**: User can keep an authenticated session across page refreshes.

### Farms and Talhoes

- [ ] **FARM-01**: User can register one or more farms with identifying information.
- [ ] **FARM-02**: User can create, edit, and delete talhoes within a farm.
- [ ] **FARM-03**: User can draw talhao polygons on an interactive map.
- [ ] **FARM-04**: User can edit existing talhao polygons and save the updated geometry.
- [ ] **FARM-05**: User can delete a talhao polygon from the map and persisted storage.
- [ ] **FARM-06**: User can view the calculated talhao area in hectares.
- [ ] **FARM-07**: User can persist talhao geometry as GeoJSON in PostGIS.

### Agronomic Details

- [ ] **AGRO-01**: User can store crop type for each talhao.
- [ ] **AGRO-02**: User can store crop variety for each talhao.
- [ ] **AGRO-03**: User can store planting date for each talhao.
- [ ] **AGRO-04**: User can store expected harvest window for each talhao.
- [ ] **AGRO-05**: User can store soil type for each talhao.
- [ ] **AGRO-06**: User can store historical yield notes for each talhao.

### Planning Calendar

- [ ] **PLAN-01**: User can view crop planning windows based on ZARC-oriented rules.
- [ ] **PLAN-02**: User can define custom phenological stages for each talhao.
- [ ] **PLAN-03**: User can visualize planting and harvest windows on a planning calendar.

### Weather

- [ ] **WTHR-01**: User can view daily weather forecast for a talhao based on polygon centroid.
- [ ] **WTHR-02**: User can view hourly rain forecast when supported by the provider.
- [ ] **WTHR-03**: User can view rain probability and accumulated rain for the forecast period.

### Satellite Monitoring

- [ ] **SAT-01**: User can overlay Sentinel-2 true-color imagery on the map.
- [ ] **SAT-02**: User can overlay NDVI imagery on the map.
- [ ] **SAT-03**: User can click a talhao and view average NDVI for the polygon.
- [ ] **SAT-04**: User can view NDVI history over time for a talhao.
- [ ] **SAT-05**: User can compare NDVI evolution with rain data.

### Alerts and Dashboard

- [ ] **ALRT-01**: User can receive an alert when planting window is close to closing.
- [ ] **ALRT-02**: User can receive an alert when NDVI drop is detected for a talhao.
- [ ] **ALRT-03**: User can receive an alert for heavy rain forecast.
- [ ] **DASH-01**: User can view farms and talhoes in a status dashboard.
- [ ] **DASH-02**: User can view color-coded health, risk, and readiness indicators.

### Export

- [ ] **EXPT-01**: User can export a safra planning report as PDF.
- [ ] **EXPT-02**: User can export talhao data as KML.
- [ ] **EXPT-03**: User can export talhao data as Shapefile.

### Platform Quality

- [ ] **PLAT-01**: User can use the application on mobile-first responsive layouts.
- [ ] **PLAT-02**: User can keep basic map drawing flows available offline in a PWA-ready architecture.
- [ ] **PLAT-03**: Developers can run the platform with Docker multi-service setup.
- [ ] **PLAT-04**: Developers can follow detailed documentation for setup, deployment, and integrations.

## v2 Requirements

### Authentication

- **AUTH-04**: User receives email verification after signup.
- **AUTH-05**: User can reset password by email flow.

### Planning Intelligence

- **PLAN-04**: User can simulate alternate planting dates and compare outcomes.
- **PLAN-05**: User can attach operational cost assumptions to a safra plan.

### Alerts

- **ALRT-04**: User can configure alert thresholds per crop or farm.
- **ALRT-05**: User can receive alert digests by email or messaging channels.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Native Android or iOS apps | Web-first delivery is faster for MVP validation. |
| Paid-only satellite providers as a hard dependency | The project prioritizes free or affordable access. |
| Complex enterprise ERP integration in v1 | Important later, but not core to proving the product value. |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| AUTH-01 | Phase 3 | In Progress |
| AUTH-02 | Phase 3 | In Progress |
| AUTH-03 | Phase 3 | In Progress |
| FARM-01 | Phase 4 | Pending |
| FARM-02 | Phase 4 | Pending |
| FARM-03 | Phase 4 | Pending |
| FARM-04 | Phase 4 | Pending |
| FARM-05 | Phase 4 | Pending |
| FARM-06 | Phase 4 | Pending |
| FARM-07 | Phase 4 | Pending |
| AGRO-01 | Phase 4 | Pending |
| AGRO-02 | Phase 4 | Pending |
| AGRO-03 | Phase 4 | Pending |
| AGRO-04 | Phase 4 | Pending |
| AGRO-05 | Phase 4 | Pending |
| AGRO-06 | Phase 4 | Pending |
| PLAN-01 | Phase 5 | Pending |
| PLAN-02 | Phase 5 | Pending |
| PLAN-03 | Phase 5 | Pending |
| WTHR-01 | Phase 5 | Pending |
| WTHR-02 | Phase 5 | Pending |
| WTHR-03 | Phase 5 | Pending |
| SAT-01 | Phase 6 | Pending |
| SAT-02 | Phase 6 | Pending |
| SAT-03 | Phase 6 | Pending |
| SAT-04 | Phase 6 | Pending |
| SAT-05 | Phase 6 | Pending |
| ALRT-01 | Phase 7 | Pending |
| ALRT-02 | Phase 7 | Pending |
| ALRT-03 | Phase 7 | Pending |
| DASH-01 | Phase 7 | Pending |
| DASH-02 | Phase 7 | Pending |
| EXPT-01 | Phase 7 | Pending |
| EXPT-02 | Phase 7 | Pending |
| EXPT-03 | Phase 7 | Pending |
| PLAT-01 | Phase 7 | Pending |
| PLAT-02 | Phase 7 | Pending |
| PLAT-03 | Phase 2 | Complete |
| PLAT-04 | Phase 1 | Complete |

**Coverage:**
- v1 requirements: 39 total
- Mapped to phases: 39
- Unmapped: 0

---
*Requirements defined: 2026-03-24*
*Last updated: 2026-03-24 after initial definition*
