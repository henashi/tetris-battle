/**
 * @file models/index.ts
 * @description 模型模块入口，导出所有模型类
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

export { BaseModel } from './baseModel';
export { DataModel, type CellData, type PieceData, type BoardData } from './dataModel';
export { StateModel, type GameStateData } from './stateModel';
export { ConfigModel, type UserConfig } from './configModel';
