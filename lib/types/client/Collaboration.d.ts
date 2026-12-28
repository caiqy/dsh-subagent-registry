import type { PresetsController, PresetsSnapshot } from './presets-state.ts';
interface Props {
    controller: PresetsController;
    state: PresetsSnapshot;
}
export declare function PolicyEditor({ state, controller }: Props): import("react").JSX.Element;
export declare function RunHistory({ state, controller }: Props): import("react").JSX.Element;
export {};
