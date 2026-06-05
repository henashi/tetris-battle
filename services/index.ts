/**
 * @file services/index.ts
 * @description 业务模块入口，导出所有服务类
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

export { BaseService } from './baseService';
export { DataService, type HighScoreEntry, type ReplayFrame, type ReplayData, type PlayerStats } from './dataService';
export { BusinessService } from './businessService';
export { StateService } from './stateService';
