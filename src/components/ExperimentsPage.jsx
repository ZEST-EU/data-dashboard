import { useEffect, useMemo, useState } from 'react';
import { createExperiment, listCatalog, listExperiments } from '../api/experiments.js';
import { feedstock, fungus } from '../mock/catalog.js';
import { curationVariant, processVariant, suitabilityVariant } from '../lib/status.js';
import DefineExperimentForm from './DefineExperimentForm.jsx';
import ExperimentDetail from './ExperimentDetail.jsx';

export default function ExperimentsPage({ onNavigate }) {
    const [experiments, setExperiments] = useState([]);
    const [catalog, setCatalog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [subview, setSubview] = useState('list'); // list | new | detail
    const [selectedId, setSelectedId] = useState(null);
    const [filters, setFilters] = useState({ feedstock: '', fungus: '', mode: '', status: '' });

    async function reload() {
        setLoading(true);
        const [exps, cat] = await Promise.all([listExperiments(), listCatalog()]);
        setExperiments(exps);
        setCatalog(cat);
        setLoading(false);
    }

    useEffect(() => {
        reload();
    }, []);

    const filtered = useMemo(() => {
        return experiments.filter(
            (e) =>
                (!filters.feedstock || e.feedstock_id === filters.feedstock) &&
                (!filters.fungus || e.fungi_id === filters.fungus) &&
                (!filters.mode || e.process_mode === filters.mode) &&
                (!filters.status || e.suitability_status === filters.status)
        );
    }, [experiments, filters]);

    async function handleCreate(form) {
        const created = await createExperiment(form);
        await reload();
        setSelectedId(created.run_id);
        setSubview('detail');
    }

    if (loading || !catalog) {
        return (
            <div className="content">
                <p className="muted center pad">Loading experiments…</p>
            </div>
        );
    }

    if (subview === 'new') {
        return (
            <DefineExperimentForm
                catalog={catalog}
                onCancel={() => setSubview('list')}
                onCreated={handleCreate}
            />
        );
    }

    if (subview === 'detail') {
        const exp = experiments.find((e) => e.run_id === selectedId);
        if (!exp) {
            return (
                <div className="content">
                    <button className="btn-link" type="button" onClick={() => setSubview('list')}>
                        ← Back to experiments
                    </button>
                    <div className="empty">Experiment not found.</div>
                </div>
            );
        }
        return (
            <ExperimentDetail
                experiment={exp}
                onBack={() => setSubview('list')}
                onExport={(runId) => onNavigate('export', { experimentIds: [runId] })}
            />
        );
    }

    const setFilter = (patch) => setFilters((f) => ({ ...f, ...patch }));

    return (
        <div className="content">
            <div className="toolbar">
                <div className="toolbar-left">
                    <label className="ctl">
                        <span>Feedstock</span>
                        <select
                            value={filters.feedstock}
                            onChange={(e) => setFilter({ feedstock: e.target.value })}
                        >
                            <option value="">All</option>
                            {catalog.feedstocks.map((f) => (
                                <option key={f.feedstock_id} value={f.feedstock_id}>
                                    {f.feedstock_name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="ctl">
                        <span>Fungus</span>
                        <select
                            value={filters.fungus}
                            onChange={(e) => setFilter({ fungus: e.target.value })}
                        >
                            <option value="">All</option>
                            {catalog.fungi.map((f) => (
                                <option key={f.fungi_id} value={f.fungi_id}>
                                    {f.scientific_name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="ctl">
                        <span>Mode</span>
                        <select value={filters.mode} onChange={(e) => setFilter({ mode: e.target.value })}>
                            <option value="">All</option>
                            {catalog.processModes.map((m) => (
                                <option key={m}>{m}</option>
                            ))}
                        </select>
                    </label>
                    <label className="ctl">
                        <span>Suitability</span>
                        <select
                            value={filters.status}
                            onChange={(e) => setFilter({ status: e.target.value })}
                        >
                            <option value="">All</option>
                            {catalog.suitabilityStatuses.map((s) => (
                                <option key={s}>{s}</option>
                            ))}
                        </select>
                    </label>
                </div>
                <button className="btn btn-primary" type="button" onClick={() => setSubview('new')}>
                    + Define experiment
                </button>
            </div>

            {filtered.length === 0 ? (
                <div className="empty">No experiments match the current filters.</div>
            ) : (
                <div className="table-wrap">
                    <table className="dataset-table">
                        <thead>
                            <tr>
                                <th>Experiment</th>
                                <th>Feedstock</th>
                                <th>Fungus</th>
                                <th>Mode</th>
                                <th>Scale</th>
                                <th>Yield</th>
                                <th>Status</th>
                                <th>Suitability</th>
                                <th>Curation</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((e) => {
                                const fs = feedstock(e.feedstock_id);
                                const fg = fungus(e.fungi_id);
                                return (
                                    <tr
                                        key={e.run_id}
                                        className="dataset-row"
                                        onClick={() => {
                                            setSelectedId(e.run_id);
                                            setSubview('detail');
                                        }}
                                    >
                                        <td>
                                            <div className="ds-name">{e.run_name}</div>
                                            <div className="muted small">{e.run_id}</div>
                                        </td>
                                        <td>{fs ? fs.feedstock_name : '—'}</td>
                                        <td>
                                            <em>{fg ? fg.scientific_name : '—'}</em>
                                        </td>
                                        <td>{e.process_mode}</td>
                                        <td>{e.run_scale}</td>
                                        <td>{e.outcome ? e.outcome.yield_yxs : '—'}</td>
                                        <td>
                                            <span className={`badge ${processVariant(e.process_status)}`}>
                                                {e.process_status}
                                            </span>
                                        </td>
                                        <td>
                                            <span
                                                className={`badge ${suitabilityVariant(
                                                    e.suitability_status
                                                )}`}
                                            >
                                                {e.suitability_status}
                                            </span>
                                        </td>
                                        <td>
                                            <span
                                                className={`badge ${curationVariant(e.curation_status)}`}
                                            >
                                                {e.curation_status}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
