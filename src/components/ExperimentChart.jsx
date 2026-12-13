import { useEffect, useMemo, useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { getExperimentSeries } from '../api/experiments.js';
import { channelMeta } from '../mock/catalog.js';
import { useThemeColors } from '../lib/useThemeColors.js';

// One channel of one run, as a line chart over process time (hours).
// Mirrors MeasurementChart's Recharts pattern; data comes from the mock API.
export default function ExperimentChart({ runId, channelKey }) {
    const meta = channelMeta(channelKey) || { label: channelKey, unit: '' };
    const [points, setPoints] = useState([]);
    const c = useThemeColors();

    useEffect(() => {
        let alive = true;
        getExperimentSeries(runId, channelKey).then((p) => alive && setPoints(p));
        return () => {
            alive = false;
        };
    }, [runId, channelKey]);

    const data = useMemo(
        () => points.map((p) => ({ t: p.t_h, label: `${p.t_h}h`, v: p.v })),
        [points]
    );
    const latest = data.length ? data[data.length - 1].v : null;

    const line = c['--series-1'] || '#2a78d6';
    const grid = c['--grid'] || '#e1e0d9';
    const axis = c['--axis'] || '#c3c2b7';
    const muted = c['--muted'] || '#898781';
    const surface = c['--surface-1'] || '#fcfcfb';

    return (
        <section className="card">
            <div className="card-head">
                <div className="card-heading">
                    <h3 className="card-title">{meta.label}</h3>
                    <span className="card-sub">
                        {meta.category}
                        {meta.unit ? ` · ${meta.unit}` : ''}
                    </span>
                </div>
                {latest != null && (
                    <div className="card-latest">
                        <span className="card-latest-value">{latest}</span>
                        <span className="card-latest-label">latest</span>
                    </div>
                )}
            </div>
            <div className="card-body">
                {data.length === 0 ? (
                    <p className="muted center">Loading…</p>
                ) : (
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={data} margin={{ top: 8, right: 18, bottom: 4, left: 4 }}>
                            <CartesianGrid stroke={grid} vertical={false} />
                            <XAxis
                                dataKey="label"
                                tick={{ fill: muted, fontSize: 11 }}
                                stroke={axis}
                                minTickGap={28}
                                tickMargin={6}
                            />
                            <YAxis
                                tick={{ fill: muted, fontSize: 11 }}
                                stroke={axis}
                                width={44}
                                domain={['auto', 'auto']}
                            />
                            <Tooltip
                                contentStyle={{
                                    background: 'var(--surface-1)',
                                    border: '1px solid var(--border)',
                                    borderRadius: 8,
                                    color: 'var(--text-primary)',
                                    fontSize: 12
                                }}
                                formatter={(v) => [v, meta.label]}
                            />
                            <Line
                                type="monotone"
                                dataKey="v"
                                stroke={line}
                                strokeWidth={2}
                                dot={false}
                                activeDot={{ r: 5, stroke: surface, strokeWidth: 2, fill: line }}
                                isAnimationActive={false}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                )}
            </div>
        </section>
    );
}
