// ==============================================
// Copyright (c) 2025 reall3d.com, MIT license
// ==============================================
import { Events } from '../events/Events';
import { HttpPostMetaData } from '../events/EventConstants';
import { MetaData } from '../modeldata/MetaData';
export function setupHttp(events: Events) {
    const on = (key: number, fn?: Function, multiFn?: boolean): Function | Function[] => events.on(key, fn, multiFn);

    on(HttpPostMetaData, (meta: MetaData) => {
        const modelUrl = meta.url;
        const metaClone = JSON.parse(JSON.stringify(meta));
        const metaJson = JSON.stringify(metaClone, null, 2);

        const formData = new FormData();
        formData.append('meta', metaJson);
        formData.append('modelUrl', modelUrl);

        // TODO submit
        console.log(metaJson);
    });
}
