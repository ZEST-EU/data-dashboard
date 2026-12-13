// MOCK data client for the proposal pages (Experiments + Export). Frontend-only:
// every function resolves local fixtures instead of calling a backend. The shapes
// and names mirror zest-data-api, so each call can later be swapped for a real
// fetch (the mapped endpoint is noted in each JSDoc) with no change to callers.
//
// Mirrors the style of ./datasets.js (named async functions, resolve on success).

import {
    CHANNELS,
    CURATION_STATUSES,
    DEVICES,
    EQUIPMENT,
    FEEDSTOCKS,
    FUNGI,
    MEDIA_RECIPES,
    PROCESS_MODES,
    RUN_SCALES,
    SUITABILITY_STATUSES
} from '../mock/catalog.js';
import { EXPERIMENTS, makeSeries } from '../mock/experiments.js';

// In-memory working copy so "Define experiment" can append during a session.
const store = [...EXPERIMENTS];

const delay = (ms = 120) => new Promise((r) => setTimeout(r, ms));

/** Reference data for selects/filters. Real: GET /feedstocks, /fungal-strains, … */
export async function listCatalog() {
    await delay();
    return {
        feedstocks: FEEDSTOCKS,
        fungi: FUNGI,
        media: MEDIA_RECIPES,
        equipment: EQUIPMENT,
        devices: DEVICES,
        channels: CHANNELS,
        processModes: PROCESS_MODES,
        runScales: RUN_SCALES,
        suitabilityStatuses: SUITABILITY_STATUSES,
        curationStatuses: CURATION_STATUSES
    };
}

/** List experiments (runs). Real: GET /runs. */
export async function listExperiments() {
    await delay();
    return [...store];
}

/** One experiment with details. Real: GET /runs/{run_id} (+ outcomes/observations). */
export async function getExperiment(runId) {
    await delay();
    const exp = store.find((e) => e.run_id === runId);
    if (!exp) throw new Error(`Experiment '${runId}' not found`);
    return exp;
}

/** Time-series for a run's channel. Real: GET /runs/{run_id}/measurements?property=… */
export async function getExperimentSeries(runId, channelKey) {
    await delay(60);
    const exp = store.find((e) => e.run_id === runId);
    const duration = exp ? exp.duration_h : 120;
    return makeSeries(runId, channelKey, duration);
}

/** Create a draft experiment (session-only). Real: POST /runs (+ /combinations). */
export async function createExperiment(payload) {
    await delay();
    const run_id =
        payload.run_id ||
        `EXP-${String(store.length + 1).padStart(3, '0')}`;
    const exp = {
        run_id,
        run_name: payload.run_name || run_id,
        feedstock_id: payload.feedstock_id || null,
        fungi_id: payload.fungi_id || null,
        media_recipe_id: payload.media_recipe_id || null,
        equipment_setup_id: payload.equipment_setup_id || null,
        device_id: payload.device_id || null,
        process_mode: payload.process_mode || null,
        run_scale: payload.run_scale || null,
        operator_or_partner: payload.operator_or_partner || '',
        start_date: payload.start_date || null,
        end_date: payload.end_date || null,
        duration_h: Number(payload.duration_h) || 0,
        working_volume_l: Number(payload.working_volume_l) || 0,
        process_status: 'planned',
        suitability_status: 'under evaluation',
        curation_status: 'Draft',
        channels: payload.channels || [],
        outcome: null,
        observations: [],
        notes: payload.notes || ''
    };
    store.unshift(exp);
    return exp;
}
