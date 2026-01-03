import 'matter-js';

declare module 'matter-js' {
    export interface IBodyRenderOptions {
        shadowBlur?: number;
        shadowColor?: string;
    }
}
