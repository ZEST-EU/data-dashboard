import { useEffect, useMemo, useState } from 'react';
import { listExperiments } from '../api/experiments.js';
import { feedstock, fungus } from '../mock/catalog.js';
import { curationVariant } from '../lib/status.js';

// Export is restricted to records that have cleared curation (D1.4 record
// lifecycle / access control): only "Approved public" may leave the platform.
const APPROVED_PUBLIC = 'Approved public';
const canExport = (e) => e.curation_status === APPROVED_PUBLIC;

const SCOPES = [
    { id: 'filtered', label: 'Filtered', hint: 'Only the experiments you select below.' },
    { id: 'ml', label: 'ML-ready', hint: 'Joined tables (metadata + measurements) for WP3 modelling.' },
    { id: 'public', label: 'Public', hint: 'Only records approved for public release.' }
];
const FORMATS = ['CSV', 'JSON', 'Excel'];

// Build one flat export row per experiment from the selected field groups.
function buildRow(exp, include) {
    const fs = feedstock(exp.feedstock_id);
    const fg = fungus(exp.fungi_id);
    const row = {};
    if (include.metadata) {
        Object.assign(row, {
            run_id: exp.run_id,
            run_name: exp.run_name,
            feedstock: fs ? fs.feedstock_name : '',
            fungus: fg ? fg.scientific_name : '',
            process_mode: exp.process_mode,
            run_scale: exp.run_scale,
            start_date: exp.start_date || '',
            end_date: exp.end_date || '',
            working_volume_l: exp.working_volume_l,
            process_status: exp.process_status,
            suitability_status: exp.suitability_status,
            curation_status: exp.curation_status
        });
    }
    if (include.outcomes) {
        const o = exp.outcome || {};
        Object.assign(row, {
            wet_biomass_g_l: o.wet_biomass_g_l ?? '',
            dry_biomass_g_l: o.dry_biomass_g_l ?? '',
            dcw_g_l: o.dcw_g_l ?? '',
            moisture_pct: o.moisture_pct ?? '',
            yield_yxs: o.yield_yxs ?? '',
            separation_method: o.separation_method ?? ''
        });
    }
    if (include.measurements) {
        row.channels = (exp.channels || []).join('|');
        row.n_channels = (exp.channels || []).length;
    }
    if (include.observations) {
        row.n_observations = (exp.observations || []).length;
    }
    return row;
}

function toCSV(rows) {
    if (!rows.length) return '';
    const cols = Object.keys(rows[0]);
    const esc = (v) => {
        const s = String(v ?? '');
        return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    return [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
}

function download(filename, text, mime) {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

export default function ExportPage({ navContext }) {
    const [experiments, setExperiments] = useState([]);
    const [selected, setSelected] = useState(() => new Set(navContext?.experimentIds || []));
    const [scope, setScope] = useState('filtered');
    const [format, setFormat] = useState('CSV');
    const [include, setInclude] = useState({
        metadata: true,
        measurements: true,
        outcomes: true,
        observations: false
    });
    const [banner, setBanner] = useState(null);

    useEffect(() => {
        listExperiments().then(setExperiments);
    }, []);

    // Preselect when arriving from an experiment's "Export this experiment".
    useEffect(() => {
        if (navContext?.experimentIds?.length) setSelected(new Set(navContext.experimentIds));
    }, [navContext]);

    // Restriction: only Approved-public records are ever exportable, in any scope.
    const exportable = useMemo(() => experiments.filter(canExport), [experiments]);
    const blockedCount = experiments.length - exportable.length;

    const chosen = useMemo(() => {
        if (scope === 'filtered') return exportable.filter((e) => selected.has(e.run_id));
        return exportable; // ml / public → the whole approved-public set
    }, [exportable, selected, scope]);

    const effectiveInclude = useMemo(
        () => (scope === 'ml' ? { ...include, metadata: true, measurements: true } : include),
        [include, scope]
    );

    const rows = useMemo(
        () => chosen.map((e) => buildRow(e, effectiveInclude)),
        [chosen, effectiveInclude]
    );
    const columns = rows[0] ? Object.keys(rows[0]) : [];

    const toggleSel = (id) =>
        setSelected((cur) => {
            const next = new Set(cur);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });

    function doExport() {
        if (!rows.length) {
            setBanner({
                kind: 'error',
                text: 'Nothing to export — only "Approved public" records can be exported; select at least one.'
            });
            return;
        }
        const stamp = chosen.length === 1 ? chosen[0].run_id : `zest-export-${scope}`;
        if (format === 'CSV') {
            download(`${stamp}.csv`, toCSV(rows), 'text/csv');
        } else if (format === 'JSON') {
            download(`${stamp}.json`, JSON.stringify(rows, null, 2), 'application/json');
        } else {
            setBanner({
                kind: 'ok',
                text: `Excel export prepared for ${rows.length} experiment(s) (mock — CSV/JSON download now; .xlsx would be generated server-side).`
            });
            return;
        }
        setBanner({ kind: 'ok', text: `Exported ${rows.length} experiment(s) as ${format}.` });
    }

    function saveToMinio() {
        setBanner({
            kind: 'ok',
            text: `Saved a ${format} export of ${rows.length} experiment(s) as a MinIO dataset (mock) — it would appear under the Datasets tab.`
        });
    }

    const scopeHint = SCOPES.find((s) => s.id === scope)?.hint;

    return (
        <div className="content">
            <div className="banner banner-note">
                <strong>🔒 Export restricted to “Approved public” records</strong>
                <span className="small">
                    Only experiments with curation status{' '}
                    <span className="badge badge-good">Approved public</span> can be exported (D1.4
                    access control &amp; record lifecycle).
                    {blockedCount > 0
                        ? ` ${blockedCount} of ${experiments.length} record(s) are not yet approved and are shown but disabled below.`
                        : ''}
                </span>
            </div>

            <div className="card">
                <div className="card-head">
                    <div className="card-heading">
                        <h3 className="card-title">Export centre</h3>
                        <span className="card-sub">
                            Export experiment data for WP3 modelling or download (CSV / JSON / Excel).
                        </span>
                    </div>
                </div>

                <div className="detail-label">Scope</div>
                <div className="segmented">
                    {SCOPES.map((s) => (
                        <button
                            key={s.id}
                            type="button"
                            className={`seg${scope === s.id ? ' is-active' : ''}`}
                            onClick={() => setScope(s.id)}
                        >
                            {s.label}
                        </button>
                    ))}
                </div>
                <p className="muted small">{scopeHint}</p>

                <div className="export-cols">
                    <div>
                        <div className="detail-label">Format</div>
                        <div className="segmented">
                            {FORMATS.map((f) => (
                                <button
                                    key={f}
                                    type="button"
                                    className={`seg${format === f ? ' is-active' : ''}`}
                                    onClick={() => setFormat(f)}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <div className="detail-label">Include</div>
                        <div className="check-grid">
                            {['metadata', 'measurements', 'outcomes', 'observations'].map((k) => (
                                <label key={k} className="check-item">
                                    <input
                                        type="checkbox"
                                        checked={!!effectiveInclude[k]}
                                        disabled={scope === 'ml' && (k === 'metadata' || k === 'measurements')}
                                        onChange={() =>
                                            setInclude((i) => ({ ...i, [k]: !i[k] }))
                                        }
                                    />
                                    <span>{k}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {scope === 'filtered' && (
                <div className="card">
                    <div className="detail-label">
                        Select experiments ({chosen.length} selected · only Approved public are selectable)
                    </div>
                    <div className="check-grid">
                        {experiments.map((e) => {
                            const ok = canExport(e);
                            return (
                                <label
                                    key={e.run_id}
                                    className={`check-item${ok ? '' : ' is-disabled'}`}
                                    title={ok ? '' : 'Only “Approved public” records can be exported'}
                                >
                                    <input
                                        type="checkbox"
                                        checked={ok && selected.has(e.run_id)}
                                        disabled={!ok}
                                        onChange={() => toggleSel(e.run_id)}
                                    />
                                    <span>
                                        {e.run_name} <span className="muted">({e.run_id})</span>{' '}
                                        <span className={`badge ${curationVariant(e.curation_status)}`}>
                                            {e.curation_status}
                                        </span>
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                </div>
            )}

            <div className="card">
                <div className="card-head">
                    <div className="card-heading">
                        <h3 className="card-title" style={{ whiteSpace: 'normal' }}>
                            Preview
                        </h3>
                        <span className="card-sub">
                            {rows.length} row(s) · {columns.length} column(s) · scope: {scope}
                        </span>
                    </div>
                </div>
                {rows.length === 0 ? (
                    <div className="empty">Select experiments to preview the export.</div>
                ) : (
                    <div className="table-wrap">
                        <table className="dataset-table">
                            <thead>
                                <tr>
                                    {columns.map((c) => (
                                        <th key={c}>{c}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {rows.slice(0, 6).map((r, i) => (
                                    <tr key={i}>
                                        {columns.map((c) => (
                                            <td key={c}>{String(r[c] ?? '')}</td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {banner && (
                <div className={`banner ${banner.kind === 'error' ? 'banner-error' : 'banner-ok'}`}>
                    <span className="small">{banner.text}</span>
                </div>
            )}

            <div className="toolbar">
                <span className="muted small">
                    Real export would call <code>GET /exports</code> on zest-data-api (joined
                    PostgreSQL data).
                </span>
                <div className="row-actions">
                    <button className="btn" type="button" onClick={saveToMinio} disabled={!rows.length}>
                        Save to MinIO dataset
                    </button>
                    <button className="btn btn-primary" type="button" onClick={doExport}>
                        Download export
                    </button>
                </div>
            </div>
        </div>
    );
}
