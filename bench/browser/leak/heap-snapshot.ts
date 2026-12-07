import type { CDPSession } from 'playwright-core';

type HeapSnapshot = {
    snapshot: { meta: { node_fields: string[], node_types: [string[]] } },
    nodes: number[],
    strings: string[],
};

type SnapshotChunk = { chunk: string };

async function takeHeapSnapshot(cdp: CDPSession): Promise<HeapSnapshot> {
    const chunks: string[] = [];
    const collect = ({ chunk }: SnapshotChunk): void => {
        chunks.push(chunk);
    };
    cdp.on('HeapProfiler.addHeapSnapshotChunk', collect);
    try {
        await cdp.send('HeapProfiler.takeHeapSnapshot', { reportProgress: false });
    } finally {
        cdp.off('HeapProfiler.addHeapSnapshotChunk', collect);
    }
    return JSON.parse(chunks.join(''));
}

// The snapshot lists its nodes as one flat array of numbers, node_fields.length per node.
export async function objectsByClass(cdp: CDPSession): Promise<Map<string, number>> {
    const { snapshot, nodes, strings }: HeapSnapshot = await takeHeapSnapshot(cdp);
    const fields: string[] = snapshot.meta.node_fields;
    const typeNames: string[] = snapshot.meta.node_types[0];
    const typeField: number = fields.indexOf('type');
    const nameField: number = fields.indexOf('name');
    const counts: Map<string, number> = new Map();
    for (let node = 0; node < nodes.length; node += fields.length) {
        if (typeNames[nodes[node + typeField]] === 'object') {
            const name: string = strings[nodes[node + nameField]];
            counts.set(name, (counts.get(name) ?? 0) + 1);
        }
    }
    return counts;
}
