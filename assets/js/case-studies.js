let renderer;

async function renderDiagram(details) {
    const diagram = details.querySelector('.mermaid');
    if (!details.open || !diagram || diagram.dataset.processed || diagram.dataset.rendering) return;

    diagram.dataset.rendering = 'true';
    try {
        renderer ||= import('https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.esm.min.mjs')
            .then(({ default: mermaid }) => {
                mermaid.initialize({ startOnLoad: false, securityLevel: 'loose', theme: 'neutral' });
                return mermaid;
            });
        const mermaid = await renderer;
        await mermaid.run({ nodes: [diagram] });
    } catch {
        // The architecture notes remain available when the diagram CDN is offline.
        renderer = undefined;
        diagram.closest('.diagram-wrap').hidden = true;
    } finally {
        delete diagram.dataset.rendering;
    }
}

document.querySelectorAll('.case-architecture').forEach(details => {
    details.addEventListener('toggle', () => renderDiagram(details));
});
