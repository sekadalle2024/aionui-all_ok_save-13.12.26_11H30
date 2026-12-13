declare module "paper/dist/paper-core" {
  import type * as paper from "paper";
  export default paper;
}
declare module "paper" {
  const value: any;
  export default value;
}
declare module "recordrtc" {
  class RecordRTC {
    constructor(stream: MediaStream, config?: Record<string, any>);
    startRecording(): void;
    stopRecording(callback?: () => void): void;
    pauseRecording(): void;
    resumeRecording(): void;
    getBlob(): Blob;
    destroy(): void;
    [key: string]: any;
  }
  export default RecordRTC;
}
