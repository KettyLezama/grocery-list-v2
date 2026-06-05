declare module "*.svg" {
  const content: {
    src: string;
    width: number;
    height: number;
    blurWidth?: number;
    blurHeight?: number;
  };
  export default content;
}
