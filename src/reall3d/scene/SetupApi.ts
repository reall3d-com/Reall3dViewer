// ==============================================
// Copyright (c) 2025 reall3d.com, MIT license
// ==============================================
import {
    FlyDisable,
    Flying,
    GetControls,
    GetFlyingParameters,
    GetMarkFromWeakRef,
    GetMeta,
    GetOptions,
    GetOrignMetaString,
    GetSceneCameraInfo,
    GetScreenshotBase64,
    GetSplatMesh,
    MarkUpdateVisible,
    MetaMarkSaveData,
    MetaSaveWatermark,
    OnSetWaterMark,
    PlaytBgAudio,
    SetViewerApi,
    SplatSetPointcloudMode,
    SplatSwitchDisplayMode,
    SplatUpdateShowWaterMark,
    StartAutoRotate,
    StopAutoRotate,
    StopBgAudio,
    UpdateAllMarkByMeterScale,
    ViewerNeedUpdate,
} from '../events/EventConstants';
import { Events } from '../events/Events';
import { globalEv } from '../events/GlobalEV';
import { MarkData } from '../meshs/mark/data/MarkData';
import { MetaData } from '../modeldata/MetaData';
import { Reall3dViewerOptions } from '../viewer/Reall3dViewerOptions';
import { CameraControls } from './SetupCameraControls';
export function setupApi(events: Events) {
    const on = (key: number, fn?: Function, multiFn?: boolean): Function | Function[] => events.on(key, fn, multiFn);
    const fire = (key: number, ...args: any): any => events.fire(key, ...args);

    on(SetViewerApi, () => {
        const $api = {} as any;

        $api.startRotate = () => fire(StartAutoRotate);
        $api.stopRotate = () => fire(StopAutoRotate);
        $api.showMarks = () => fire(MarkUpdateVisible, true);
        $api.hideMarks = () => fire(MarkUpdateVisible, false);
        $api.changePointCloudMode = (pointcloudMode = true) => {
            const opts: Reall3dViewerOptions = fire(GetOptions);
            if (opts.pointcloudMode === pointcloudMode) return;
            opts.bigSceneMode ? fire(SplatSetPointcloudMode, pointcloudMode) : fire(SplatSwitchDisplayMode);
        };
        $api.flying = () => fire(Flying, true);

        $api.switchAutoRotate = () => {
            setTimeout(() => window.focus());
            fire(FlyDisable);
            fire(GetControls).autoRotate = fire(GetOptions).autoRotate = !fire(GetOptions).autoRotate;
        };

        $api.resetPosition = () => {
            const opts: Reall3dViewerOptions = {};
            const meta: MetaData = fire(GetMeta);
            if (meta?.cameraInfo) {
                opts.position = [...meta.cameraInfo.position];
                opts.lookAt = [...meta.cameraInfo.lookAt];
                opts.lookUp = [...meta.cameraInfo.lookUp];
            } else {
                const options: Reall3dViewerOptions = fire(GetOptions);
                opts.position = options.position ? [...options.position] : [0, -5, 15];
                opts.lookAt = options.lookAt ? [...options.lookAt] : [0, 0, 0];
                opts.lookUp = options.lookUp ? [...options.lookUp] : [0, -1, 0];
            }
            fire(StopAutoRotate);
            const controls: CameraControls = fire(GetControls);
            controls.updateByOptions(opts);
        };

        $api.getScreenshotBase64 = () => fire(GetScreenshotBase64);
        $api.getOrignMetaString = () => fire(GetOrignMetaString);
        $api.getFlyingParameters = () => fire(GetFlyingParameters);
        $api.getSceneCameraInfo = () => fire(GetSceneCameraInfo);

        $api.startBgAudio = () => globalEv.fire(PlaytBgAudio, '', true); // 打开默认的背景音乐，循环播放
        $api.stopBgAudio = () => globalEv.fire(StopBgAudio);

        $api.showMark = (visible: boolean = true) => {
            setTimeout(() => window.focus());
            fire(MarkUpdateVisible, !!visible);
        };
        $api.startMark = (markType: number): boolean => {
            setTimeout(() => window.focus());
            const opts: Reall3dViewerOptions = fire(GetOptions);
            if (opts.markMode) return false;
            if (markType === 1) {
                opts.markType = 'point';
            } else if (markType === 2) {
                opts.markType = 'lines';
            } else if (markType === 3) {
                opts.markType = 'plans';
            } else if (markType === 4) {
                opts.markType = 'distance';
            } else {
                return false;
            }
            opts.markMode = true;
            fire(StopAutoRotate);
            return true;
        };
        $api.deleteMark = async (name: string): Promise<boolean> => {
            setTimeout(() => window.focus());
            if (!name) return false;
            fire(GetMarkFromWeakRef, name)?.dispose();
            fire(ViewerNeedUpdate);
            return await fire(MetaMarkSaveData);
        };
        $api.updateMark = async (data: MarkData, saveData: boolean = true): Promise<boolean> => {
            fire(UpdateAllMarkByMeterScale, data, saveData);
            fire(GetMarkFromWeakRef, data?.name)?.drawUpdate?.(data, saveData);
            fire(ViewerNeedUpdate);
            if (saveData) {
                setTimeout(() => window.focus());
                return await fire(MetaMarkSaveData);
            }
            return true;
        };
        $api.showWaterMark = (visible: boolean = true) => {
            setTimeout(() => window.focus());
            fire(GetSplatMesh).fire(SplatUpdateShowWaterMark, !!visible);
        };
        $api.setWaterMark = (text: string, save: boolean = true) => {
            fire(OnSetWaterMark, text);
            save && fire(MetaSaveWatermark, text);
        };

        window['$api'] = $api;
    });
}
