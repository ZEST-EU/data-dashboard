// Maps the ZEST status vocabularies (D1.4) to badge style variants.
// Variants are defined in styles.css: badge-good | badge-info | badge-warn |
// badge-bad | badge-muted.

export function suitabilityVariant(status) {
    return (
        {
            promising: 'badge-good',
            'under evaluation': 'badge-info',
            'needs optimisation': 'badge-warn',
            deprioritised: 'badge-muted',
            'not suitable': 'badge-bad'
        }[status] || 'badge-muted'
    );
}

export function curationVariant(status) {
    return (
        {
            Draft: 'badge-muted',
            Submitted: 'badge-info',
            Reviewed: 'badge-info',
            'Approved internal': 'badge-good',
            'Approved public': 'badge-good',
            'Returned for revision': 'badge-warn',
            Archived: 'badge-muted',
            Invalidated: 'badge-bad'
        }[status] || 'badge-muted'
    );
}

export function processVariant(status) {
    return (
        {
            completed: 'badge-good',
            running: 'badge-info',
            planned: 'badge-muted',
            aborted: 'badge-bad',
            failed: 'badge-bad'
        }[status] || 'badge-muted'
    );
}

export function severityVariant(severity) {
    return (
        {
            info: 'badge-info',
            minor: 'badge-muted',
            major: 'badge-warn',
            critical: 'badge-bad'
        }[severity] || 'badge-muted'
    );
}
