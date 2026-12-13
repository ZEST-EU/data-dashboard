import { DEVICES, equipment, feedstock, fungus, media } from '../mock/catalog.js';
import { curationVariant, processVariant, severityVariant, suitabilityVariant } from '../lib/status.js';
import ExperimentChart from './ExperimentChart.jsx';

function KV({ label, value }) {
    return (
        <div className="kv">
            <span className="kv-label">{label}</span>
            <span className="kv-value">{value || '—'}</span>
        </div>
    );
}

function Stat({ value, label }) {
    return (
        <div className="stat">
            <span className="stat-value">{value}</span>
            <span className="stat-label">{label}</span>
        </div>
    );
}

export default function ExperimentDetail({ experiment, onBack, onExport }) {
    const exp = experiment;
    const fs = feedstock(exp.feedstock_id);
    const fg = fungus(exp.fungi_id);
    const mr = media(exp.media_recipe_id);
    const eq = equipment(exp.equipment_setup_id);
    const dev = DEVICES.find((d) => d.device_id === exp.device_id);
    const o = exp.outcome;

    return (
        <div className="content">
            <div className="toolbar">
                <div className="toolbar-left">
                    <button className="btn-link" type="button" onClick={onBack}>
                        ← Back to experiments
                    </button>
                </div>
                <button className="btn btn-primary" type="button" onClick={() => onExport(exp.run_id)}>
                    Export this experiment
                </button>
            </div>

            <div className="card">
                <div className="card-head">
                    <div className="card-heading">
                        <h3 className="card-title" style={{ whiteSpace: 'normal' }}>
                            {exp.run_name}
                        </h3>
                        <span className="card-sub">
                            {exp.run_id} · {exp.process_mode} · {exp.run_scale}
                            {exp.is_synthetic ? ' · synthetic' : ''}
                        </span>
                    </div>
                    <div className="badge-row">
                        <span className={`badge ${processVariant(exp.process_status)}`}>
                            {exp.process_status}
                        </span>
                        <span className={`badge ${suitabilityVariant(exp.suitability_status)}`}>
                            {exp.suitability_status}
                        </span>
                        <span className={`badge ${curationVariant(exp.curation_status)}`}>
                            {exp.curation_status}
                        </span>
                    </div>
                </div>
            </div>

            <div className="meta-grid">
                <div className="card">
                    <div className="detail-label">Feedstock &amp; fungi</div>
                    <KV label="Feedstock" value={fs && fs.feedstock_name} />
                    <KV label="Category" value={fs && fs.category} />
                    <KV label="Fungus" value={fg && fg.scientific_name} />
                    <KV label="Strain" value={fg && fg.strain_identifier} />
                </div>
                <div className="card">
                    <div className="detail-label">Media &amp; process</div>
                    <KV label="Media recipe" value={mr && mr.recipe_name} />
                    <KV label="Process mode" value={exp.process_mode} />
                    <KV label="Working volume" value={exp.working_volume_l ? `${exp.working_volume_l} L` : null} />
                    <KV label="Duration" value={exp.duration_h ? `${exp.duration_h} h` : null} />
                </div>
                <div className="card">
                    <div className="detail-label">Equipment &amp; data source</div>
                    <KV label="Reactor" value={eq && eq.reactor_type} />
                    <KV label="OPC-UA device" value={dev && dev.name} />
                    <KV label="Endpoint" value={dev && dev.endpoint} />
                    <KV label="Partner" value={exp.operator_or_partner} />
                </div>
            </div>

            <div className="section-label">Online measurements (OPC-UA → Orion)</div>
            {exp.channels && exp.channels.length > 0 ? (
                <div className="chart-grid">
                    {exp.channels.map((ch) => (
                        <ExperimentChart key={ch} runId={exp.run_id} channelKey={ch} />
                    ))}
                </div>
            ) : (
                <div className="empty">No channels linked to this experiment.</div>
            )}

            <div className="section-label">Biomass outcome</div>
            {o ? (
                <>
                    <div className="stat-grid">
                        <Stat value={`${o.wet_biomass_g_l} g/L`} label="Wet biomass" />
                        <Stat value={`${o.dry_biomass_g_l} g/L`} label="Dry biomass" />
                        <Stat value={`${o.dcw_g_l} g/L`} label="DCW" />
                        <Stat value={`${o.moisture_pct}%`} label="Moisture" />
                        <Stat value={o.yield_yxs} label="Yield (Yxs)" />
                    </div>
                    <p className="muted small">
                        Separation: {o.separation_method}. {o.interpretation}
                    </p>
                </>
            ) : (
                <div className="empty">No biomass outcome recorded yet ({exp.process_status}).</div>
            )}

            <div className="section-label">Observations &amp; deviations</div>
            {exp.observations && exp.observations.length > 0 ? (
                <div className="table-wrap">
                    <table className="dataset-table">
                        <thead>
                            <tr>
                                <th>Type</th>
                                <th>Severity</th>
                                <th>Time</th>
                                <th>Note</th>
                            </tr>
                        </thead>
                        <tbody>
                            {exp.observations.map((ob, i) => (
                                <tr key={i}>
                                    <td>{ob.type}</td>
                                    <td>
                                        <span className={`badge ${severityVariant(ob.severity)}`}>
                                            {ob.severity}
                                        </span>
                                    </td>
                                    <td className="muted small">{ob.timepoint_h}h</td>
                                    <td>{ob.text}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="empty">No observations recorded.</div>
            )}
        </div>
    );
}
