import { useMemo, useState } from 'react';
import { channelMeta } from '../mock/catalog.js';

const STEPS = ['Identity', 'Combination', 'Equipment', 'Data source'];

export default function DefineExperimentForm({ catalog, onCancel, onCreated }) {
    const [step, setStep] = useState(0);
    const [form, setForm] = useState({
        run_name: '',
        run_scale: 'bench',
        process_mode: 'batch',
        operator_or_partner: '',
        start_date: '',
        end_date: '',
        duration_h: 120,
        feedstock_id: '',
        fungi_id: '',
        media_recipe_id: '',
        equipment_setup_id: '',
        device_id: '',
        channels: [],
        notes: ''
    });

    const set = (patch) => setForm((f) => ({ ...f, ...patch }));

    const device = useMemo(
        () => catalog.devices.find((d) => d.device_id === form.device_id) || null,
        [catalog.devices, form.device_id]
    );

    function pickDevice(id) {
        const dev = catalog.devices.find((d) => d.device_id === id);
        set({ device_id: id, channels: dev ? [...dev.channels] : [] });
    }

    function toggleChannel(key) {
        set({
            channels: form.channels.includes(key)
                ? form.channels.filter((c) => c !== key)
                : [...form.channels, key]
        });
    }

    const canNext =
        (step === 0 && form.run_name.trim()) ||
        (step === 1 && form.feedstock_id && form.fungi_id) ||
        step === 2 ||
        step === 3;

    return (
        <div className="content">
            <div className="toolbar">
                <div className="toolbar-left">
                    <button className="btn-link" type="button" onClick={onCancel}>
                        ← Cancel
                    </button>
                </div>
            </div>

            <div className="card">
                <div className="card-head">
                    <div className="card-heading">
                        <h3 className="card-title">Define experiment</h3>
                        <span className="card-sub">
                            Register a fermentation run and link it to a live OPC-UA data source.
                        </span>
                    </div>
                </div>

                <ol className="stepper">
                    {STEPS.map((s, i) => (
                        <li
                            key={s}
                            className={`step${i === step ? ' is-active' : ''}${
                                i < step ? ' is-done' : ''
                            }`}
                        >
                            <span className="step-num">{i + 1}</span>
                            {s}
                        </li>
                    ))}
                </ol>

                {step === 0 && (
                    <div className="form-grid">
                        <label className="field">
                            <span className="file-label">Name</span>
                            <input
                                className="text-input"
                                value={form.run_name}
                                placeholder="e.g. L. squarrosulus × beet pulp"
                                onChange={(e) => set({ run_name: e.target.value })}
                            />
                        </label>
                        <label className="field">
                            <span className="file-label">Scale</span>
                            <select
                                className="select"
                                value={form.run_scale}
                                onChange={(e) => set({ run_scale: e.target.value })}
                            >
                                {catalog.runScales.map((s) => (
                                    <option key={s}>{s}</option>
                                ))}
                            </select>
                        </label>
                        <label className="field">
                            <span className="file-label">Process mode</span>
                            <select
                                className="select"
                                value={form.process_mode}
                                onChange={(e) => set({ process_mode: e.target.value })}
                            >
                                {catalog.processModes.map((s) => (
                                    <option key={s}>{s}</option>
                                ))}
                            </select>
                        </label>
                        <label className="field">
                            <span className="file-label">Partner / operator</span>
                            <input
                                className="text-input"
                                value={form.operator_or_partner}
                                onChange={(e) => set({ operator_or_partner: e.target.value })}
                            />
                        </label>
                        <label className="field">
                            <span className="file-label">Start date</span>
                            <input
                                className="text-input"
                                type="date"
                                value={form.start_date}
                                onChange={(e) => set({ start_date: e.target.value })}
                            />
                        </label>
                        <label className="field">
                            <span className="file-label">End date</span>
                            <input
                                className="text-input"
                                type="date"
                                value={form.end_date}
                                onChange={(e) => set({ end_date: e.target.value })}
                            />
                        </label>
                    </div>
                )}

                {step === 1 && (
                    <div className="form-grid">
                        <label className="field">
                            <span className="file-label">Feedstock</span>
                            <select
                                className="select"
                                value={form.feedstock_id}
                                onChange={(e) => set({ feedstock_id: e.target.value })}
                            >
                                <option value="">Select…</option>
                                {catalog.feedstocks.map((f) => (
                                    <option key={f.feedstock_id} value={f.feedstock_id}>
                                        {f.feedstock_name}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="field">
                            <span className="file-label">Fungal species / strain</span>
                            <select
                                className="select"
                                value={form.fungi_id}
                                onChange={(e) => set({ fungi_id: e.target.value })}
                            >
                                <option value="">Select…</option>
                                {catalog.fungi.map((f) => (
                                    <option key={f.fungi_id} value={f.fungi_id}>
                                        {f.scientific_name}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="field">
                            <span className="file-label">Media recipe</span>
                            <select
                                className="select"
                                value={form.media_recipe_id}
                                onChange={(e) => set({ media_recipe_id: e.target.value })}
                            >
                                <option value="">Select…</option>
                                {catalog.media.map((m) => (
                                    <option key={m.media_recipe_id} value={m.media_recipe_id}>
                                        {m.recipe_name}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>
                )}

                {step === 2 && (
                    <div className="form-grid">
                        <label className="field">
                            <span className="file-label">Bioreactor / equipment setup</span>
                            <select
                                className="select"
                                value={form.equipment_setup_id}
                                onChange={(e) => set({ equipment_setup_id: e.target.value })}
                            >
                                <option value="">Select…</option>
                                {catalog.equipment.map((eq) => (
                                    <option key={eq.equipment_setup_id} value={eq.equipment_setup_id}>
                                        {eq.reactor_type}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="field">
                            <span className="file-label">Working volume (L)</span>
                            <input
                                className="text-input"
                                type="number"
                                value={form.working_volume_l || ''}
                                onChange={(e) => set({ working_volume_l: e.target.value })}
                            />
                        </label>
                    </div>
                )}

                {step === 3 && (
                    <>
                        <p className="muted small">
                            Pick the OPC-UA device and channels that feed this run. The selected Orion
                            channels over the run window become the experiment's measurement records
                            (<code>process_measurement_record</code>) — this is how live SCADA data is
                            framed as a structured experiment.
                        </p>
                        <div className="form-grid">
                            <label className="field">
                                <span className="file-label">OPC-UA device (Orion)</span>
                                <select
                                    className="select"
                                    value={form.device_id}
                                    onChange={(e) => pickDevice(e.target.value)}
                                >
                                    <option value="">Select…</option>
                                    {catalog.devices.map((d) => (
                                        <option key={d.device_id} value={d.device_id}>
                                            {d.name} ({d.status})
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>
                        {device && (
                            <>
                                <div className="detail-label">Channels</div>
                                <div className="check-grid">
                                    {device.channels.map((key) => {
                                        const m = channelMeta(key);
                                        return (
                                            <label key={key} className="check-item">
                                                <input
                                                    type="checkbox"
                                                    checked={form.channels.includes(key)}
                                                    onChange={() => toggleChannel(key)}
                                                />
                                                <span>
                                                    {m ? m.label : key}
                                                    {m && m.unit ? ` (${m.unit})` : ''}
                                                </span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </>
                        )}
                    </>
                )}

                <div className="toolbar" style={{ marginTop: 16 }}>
                    <button
                        className="btn"
                        type="button"
                        disabled={step === 0}
                        onClick={() => setStep((s) => Math.max(0, s - 1))}
                    >
                        Back
                    </button>
                    {step < STEPS.length - 1 ? (
                        <button
                            className="btn btn-primary"
                            type="button"
                            disabled={!canNext}
                            onClick={() => setStep((s) => s + 1)}
                        >
                            Next
                        </button>
                    ) : (
                        <button
                            className="btn btn-primary"
                            type="button"
                            onClick={() => onCreated(form)}
                        >
                            Create experiment
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
